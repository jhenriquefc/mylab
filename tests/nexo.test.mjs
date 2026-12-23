import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import handler from "../api/chat.js";
import { friendlyNexoError, readNexoJson, requestNexoReply } from "../src/components/ProjectAssistant/nexoClient.js";

const envKeys = ["GEMINI_API_KEY", "NEXO_ENABLE_GEMINI", "NEXO_CORE_URL", "NEXO_ENABLE_OLLAMA", "NEXO_DEFAULT_PROVIDER"];
let savedEnv;

beforeEach(() => {
  savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) delete process.env[key];
  delete globalThis.__nexoChatRateBuckets;
});

afterEach(() => {
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function responseMock() {
  return {
    statusCode: 200, headers: {}, body: null,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
  };
}

async function callApi(body, method = "POST") {
  const response = responseMock();
  await handler({ method, body, headers: {}, socket: { remoteAddress: "test" } }, response);
  return response;
}

const messages = [{ role: "user", content: "Olá Nexo, tudo bem?" }];
const reply = { reply: "Olá! Tudo bem. Que ideia vamos explorar?", options: [], ready: false, brief: null };

test("missing AI credentials produce an honest error, never a scripted answer", async () => {
  const response = await callApi({ messages });
  assert.equal(response.statusCode, 503);
  assert.equal(response.body.reply, undefined);
  assert.equal(response.body.code, "AI_UNAVAILABLE");
});

test("capabilities never advertise guided mode", async () => {
  const response = await callApi({}, "GET");
  assert.equal(response.body.defaultProvider, "gemini");
  assert.equal(response.body.providers.guided, undefined);
});

test("invalid messages and unsupported methods are rejected", async () => {
  assert.equal((await callApi({ messages: [] })).statusCode, 400);
  assert.equal((await callApi({}, "DELETE")).statusCode, 405);
});

test("Core cannot be used without a valid session", async () => {
  const response = await callApi({ provider: "local", messages });
  assert.equal(response.statusCode, 403);
});

test("a real provider response is preserved without static question replacement", async (t) => {
  process.env.GEMINI_API_KEY = "test-placeholder";
  const output = { ...reply, reply: "Olá!" };
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    calls += 1;
    const payload = JSON.parse(init.body);
    assert.equal(payload.generationConfig.maxOutputTokens, 520);
    return Response.json({
      candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(output) }] }, finishReason: "STOP" }],
      usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 12, totalTokenCount: 32 },
    });
  });
  const response = await callApi({ messages });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "gemini");
  assert.equal(response.body.reply, "Olá!");
  assert.equal(calls, 1);
});

test("provider rate errors do not trigger retries or guided responses", async (t) => {
  process.env.GEMINI_API_KEY = "test-placeholder";
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls += 1;
    return Response.json({ error: { code: 429, message: "Test quota error", status: "RESOURCE_EXHAUSTED" } }, { status: 429 });
  });
  const response = await callApi({ messages });
  assert.equal(response.statusCode, 503);
  assert.equal(response.body.reply, undefined);
  assert.equal(calls, 1);
});

test("slow provider is aborted before Vercel's 30-second limit", async (t) => {
  process.env.GEMINI_API_KEY = "test-placeholder";
  const keepAlive = setInterval(() => {}, 1000);
  t.after(() => clearInterval(keepAlive));
  t.mock.method(globalThis, "fetch", async (_url, { signal }) => new Promise((_resolve, reject) => {
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  }));
  const started = Date.now();
  const response = await callApi({ messages });
  assert.equal(response.statusCode, 503);
  assert.equal(response.body.reply, undefined);
  assert.ok(Date.now() - started < 24_000);
});

test("HTML or plain-text platform errors never leak JSON parser details", async () => {
  for (const response of [new Response('An error occurred', { status: 504 }), new Response('<html>Error</html>', { status: 200 })]) {
    await assert.rejects(readNexoJson(response), (error) => {
      assert.doesNotMatch(error.message, /JSON|Unexpected|<html>|An error/);
      return true;
    });
  }
});

test("client does not silently substitute another provider after failure", async () => {
  const requests = [];
  await assert.rejects(requestNexoReply("/api/chat", { provider: "gemini", messages }, {
    fetcher: async (_url, init) => { requests.push(JSON.parse(init.body)); return new Response("An error occurred", { status: 504 }); },
  }));
  assert.deepEqual(requests.map((request) => request.provider), ["gemini"]);
});

test("client rejects empty successful responses and handles network errors safely", async () => {
  await assert.rejects(requestNexoReply("/api/chat", { messages }, { fetcher: async () => Response.json({}) }));
  assert.doesNotMatch(friendlyNexoError(new SyntaxError("Unexpected token in JSON")), /JSON|Unexpected/);
});

test("client preserves history and validates a successful AI response", async () => {
  const output = await requestNexoReply("/api/chat", { provider: "gemini", messages }, {
    fetcher: async (_url, init) => {
      assert.deepEqual(JSON.parse(init.body).messages, messages);
      return Response.json({ ...reply, mode: "gemini" });
    },
  });
  assert.equal(output.mode, "gemini");
  assert.equal(output.reply, reply.reply);
});
