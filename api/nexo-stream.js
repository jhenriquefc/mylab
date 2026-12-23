import { isNexoAccessConfigured, verifyNexoAccessToken } from "../server/nexoAuth.js";

const MAX_MESSAGES = 16;
const MAX_MESSAGE_LENGTH = 700;
const RATE_LIMIT_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 20;

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return request.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const buckets = globalThis.__nexoStreamRateBuckets || new Map();
  globalThis.__nexoStreamRateBuckets = buckets;
  const current = buckets.get(ip);

  if (!current || now - current.startedAt > RATE_LIMIT_WINDOW) {
    buckets.set(ip, { startedAt: now, count: 1 });
    return false;
  }

  current.count += 1;
  return current.count > RATE_LIMIT_REQUESTS;
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return null;
  const sanitized = messages
    .slice(-MAX_MESSAGES)
    .filter((message) => message && ["user", "assistant"].includes(message.role))
    .map((message) => ({
      role: message.role,
      content: typeof message.content === "string"
        ? message.content.trim().slice(0, MAX_MESSAGE_LENGTH)
        : "",
    }))
    .filter((message) => message.content);

  if (!sanitized.length || sanitized.at(-1)?.role !== "user") return null;
  return sanitized;
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Método não permitido." });
  }

  if (isRateLimited(getClientIp(request))) {
    return response.status(429).json({ error: "Muitas mensagens em pouco tempo." });
  }

  if (!isNexoAccessConfigured() || !verifyNexoAccessToken(request.body?.accessToken)) {
    return response.status(403).json({ error: "Desbloqueie o Nexo Core para continuar." });
  }

  const messages = sanitizeMessages(request.body?.messages);
  if (!messages) return response.status(400).json({ error: "Envie uma mensagem válida." });
  if (!process.env.NEXO_CORE_URL || !process.env.NEXO_CORE_API_KEY) {
    return response.status(503).json({ error: "O Nexo Core não está conectado." });
  }

  const controller = new AbortController();
  response.on("close", () => {
    if (!response.writableEnded) controller.abort();
  });

  try {
    const baseUrl = process.env.NEXO_CORE_URL.replace(/\/$/, "");
    const upstream = await fetch(`${baseUrl}/v1/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEXO_CORE_API_KEY}`,
      },
      body: JSON.stringify({ messages, voiceConversation: true }),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(24_000)]),
    });

    if (!upstream.ok || !upstream.body) {
      return response.status(502).json({ error: "O Nexo Core não iniciou a resposta." });
    }

    response.statusCode = 200;
    response.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    response.setHeader("X-Accel-Buffering", "no");
    response.flushHeaders?.();

    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      response.write(Buffer.from(value));
    }
    response.end();
  } catch (error) {
    if (controller.signal.aborted) return;
    if (!response.headersSent) {
      return response.status(502).json({ error: "O fluxo do Nexo Core foi interrompido." });
    }
    response.write(`${JSON.stringify({ event: "error", message: "O fluxo de voz foi interrompido." })}\n`);
    response.end();
  }
}
