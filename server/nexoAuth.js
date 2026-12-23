import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_TTL_SECONDS = 8 * 60 * 60;

function getSecret() {
  return process.env.NEXO_ACCESS_SECRET || process.env.NEXO_ACCESS_PASSWORD || "";
}

function digest(value) {
  return createHash("sha256").update(value).digest();
}

function sign(payload) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function isNexoAccessConfigured() {
  return Boolean(process.env.NEXO_ACCESS_PASSWORD && getSecret());
}

export function verifyNexoPassword(candidate) {
  if (!isNexoAccessConfigured() || typeof candidate !== "string") return false;
  return timingSafeEqual(digest(candidate), digest(process.env.NEXO_ACCESS_PASSWORD));
}

export function createNexoAccessToken() {
  if (!isNexoAccessConfigured()) throw new Error("Nexo access is not configured.");

  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({
    scope: "nexo-core",
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  })).toString("base64url");

  return {
    token: `${payload}.${sign(payload)}`,
    expiresAt: (now + TOKEN_TTL_SECONDS) * 1000,
  };
}

export function verifyNexoAccessToken(token) {
  if (!isNexoAccessConfigured() || typeof token !== "string") return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload);
  if (!timingSafeEqual(digest(signature), digest(expected))) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.scope === "nexo-core" && Number(data.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
