import {
  createNexoAccessToken,
  isNexoAccessConfigured,
  verifyNexoPassword,
} from "../server/nexoAuth.js";

const RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const RATE_LIMIT_ATTEMPTS = 6;

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return request.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const buckets = globalThis.__nexoAccessRateBuckets || new Map();
  globalThis.__nexoAccessRateBuckets = buckets;

  const current = buckets.get(ip);
  if (!current || now - current.startedAt > RATE_LIMIT_WINDOW) {
    buckets.set(ip, { startedAt: now, count: 1 });
    return false;
  }

  current.count += 1;
  return current.count > RATE_LIMIT_ATTEMPTS;
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method === "GET") {
    return response.status(200).json({ configured: isNexoAccessConfigured() });
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Método não permitido." });
  }

  if (!isNexoAccessConfigured()) {
    return response.status(503).json({ error: "O acesso privado ainda não foi configurado." });
  }

  if (isRateLimited(getClientIp(request))) {
    return response.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos." });
  }

  const password = typeof request.body?.password === "string"
    ? request.body.password.slice(0, 128)
    : "";

  if (!verifyNexoPassword(password)) {
    return response.status(401).json({ error: "Chave de acesso inválida." });
  }

  const access = createNexoAccessToken();
  return response.status(200).json({
    ...access,
    intro: "Olá, eu sou o Nexo, a inteligência do Núcleo Digital. Posso conversar sobre ideias, apresentar nossos projetos e ajudar você a pensar em uma solução digital. Estou pronto. O que você quer explorar primeiro?",
  });
}
