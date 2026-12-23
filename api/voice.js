const RATE_LIMIT_WINDOW = 10 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 24;
const MAX_TEXT_LENGTH = 700;

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return request.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const buckets = globalThis.__nexoVoiceRateBuckets || new Map();
  globalThis.__nexoVoiceRateBuckets = buckets;

  const current = buckets.get(ip);
  if (!current || now - current.startedAt > RATE_LIMIT_WINDOW) {
    buckets.set(ip, { startedAt: now, count: 1 });
    return false;
  }

  current.count += 1;
  return current.count > RATE_LIMIT_REQUESTS;
}

function getProvider() {
  if (process.env.NEXO_ENABLE_ELEVENLABS === "true"
    && Boolean(process.env.ELEVENLABS_API_KEY)
    && Boolean(process.env.ELEVENLABS_VOICE_ID)) return "elevenlabs";
  if (process.env.NEXO_CORE_URL && process.env.NEXO_CORE_API_KEY) return "openjarvis";
  return "browser";
}

async function requestOpenJarvisVoice(text, signal) {
  if (!process.env.NEXO_CORE_URL || !process.env.NEXO_CORE_API_KEY) return null;
  const baseUrl = process.env.NEXO_CORE_URL.replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/v1/speech/synthesize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.NEXO_CORE_API_KEY}`,
    },
    body: JSON.stringify({ text }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(6_000)]),
  });
  return response.ok ? response : null;
}

async function sendAudio(apiResponse, response, provider) {
  response.setHeader("Content-Type", apiResponse.headers.get("content-type") || "audio/mpeg");
  response.setHeader("Cache-Control", "private, no-store");
  response.setHeader("X-Nexo-Voice-Provider", provider);
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.status(200);

  if (!apiResponse.body) {
    return response.status(502).json({ error: "O provedor de voz não retornou áudio." });
  }

  const audioStream = Readable.fromWeb(apiResponse.body);
  return new Promise((resolve, reject) => {
    audioStream.once("error", reject);
    response.once("finish", resolve);
    response.once("close", resolve);
    audioStream.pipe(response);
  });
}

export default async function handler(request, response) {
  if (request.method === "GET") {
    const provider = getProvider();
    response.setHeader("Cache-Control", "no-store");
    return response.status(200).json({
      enabled: provider !== "browser",
      provider,
    });
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Método não permitido." });
  }

  const provider = getProvider();
  if (provider === "browser") {
    return response.status(503).json({ error: "Voz externa não configurada." });
  }

  if (isRateLimited(getClientIp(request))) {
    return response.status(429).json({ error: "Limite temporário de voz atingido." });
  }

  const text = typeof request.body?.text === "string"
    ? request.body.text.trim().slice(0, MAX_TEXT_LENGTH)
    : "";

  if (!text) return response.status(400).json({ error: "Texto inválido." });
  const deadline = AbortSignal.timeout(22_000);

  try {
    if (provider === "openjarvis") {
      const apiResponse = await requestOpenJarvisVoice(text, deadline);
      if (!apiResponse) {
        console.warn("OpenJarvis voice unavailable.");
        return response.status(502).json({ error: "Não foi possível gerar a voz local agora." });
      }
      return sendAudio(apiResponse, response, "openjarvis");
    }

    const voiceId = encodeURIComponent(process.env.ELEVENLABS_VOICE_ID);
    const apiResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?output_format=mp3_44100_128&enable_logging=false`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": process.env.ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text,
          model_id: process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5",
          voice_settings: {
            stability: 0.56,
            similarity_boost: 0.72,
            style: 0.12,
            use_speaker_boost: true,
          },
        }),
        signal: AbortSignal.any([deadline, AbortSignal.timeout(12_000)]),
      }
    );

    if (!apiResponse.ok) {
      console.warn("ElevenLabs unavailable:", apiResponse.status);
      const fallbackResponse = await requestOpenJarvisVoice(text, deadline);
      if (fallbackResponse) return sendAudio(fallbackResponse, response, "openjarvis-fallback");
      return response.status(502).json({ error: "Não foi possível gerar a voz agora." });
    }
    return sendAudio(apiResponse, response, "elevenlabs");
  } catch (error) {
    console.warn("Nexo voice unavailable:", error?.message);
    if (response.headersSent) return response.end();
    try {
      const fallbackResponse = await requestOpenJarvisVoice(text, deadline);
      if (fallbackResponse) return sendAudio(fallbackResponse, response, "openjarvis-fallback");
    } catch (fallbackError) {
      console.warn("Nexo voice fallback unavailable:", fallbackError?.message);
    }
    return response.status(502).json({ error: "Não foi possível gerar a voz agora." });
  }
}
import { Readable } from "node:stream";

