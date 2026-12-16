// Run with node tests/parser-smoke.mjs immediately after building the API.
import assert from "node:assert/strict";
import { Server } from "node:http";
import { once } from "node:events";
import { gzipSync } from "node:zlib";

const canonical = true;
const localFetch = globalThis.fetch;
let calls = 0;
globalThis.fetch = async () => {
  calls++;
  return Response.json({ output_text: "mock reply" });
};
Object.assign(process.env, {
  NODE_ENV: "production", LOG_LEVEL: "silent", PORT: "5000",
  OPENAI_API_KEY: "synthetic", AI_TUTOR_RATE_MAX: "1",
  AI_TUTOR_INSTALL_DAILY_MAX: "10", AI_TUTOR_GLOBAL_DAILY_MAX: "20",
});

// Restrict the built entrypoint to an ephemeral loopback socket in this process.
const listen = Server.prototype.listen;
let server;
Server.prototype.listen = function () {
  server = this;
  return listen.call(this, 0, "127.0.0.1");
};
try {
  await import("../dist/index.mjs");
  if (!server.listening) await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const request = (path, init) => localFetch(base + path, { ...init, redirect: "error" });
  const post = (body, type = "application/json", encoding = "identity") =>
    request("/api/ai-tutor", {
      method: "POST", body,
      headers: {
        "content-type": type, "content-encoding": encoding,
        "x-ai-installation-id": "install-test-1234567890",
      },
    });
  const body = JSON.stringify({
    level: "A1", scenarioId: "coffee", scenarioTitle: "Coffee",
    messages: [{ role: "user", text: "Hello" }],
  });
  const form = "level=A1&messages=example";
  for (const [response, status] of [
    [await post(gzipSync(body), "application/json", "gzip"), 415],
    [await post(gzipSync(form), "application/x-www-form-urlencoded", "gzip"), 415],
    [await post('{"privateMarker":'), 400],
    [await post(JSON.stringify({ text: "x".repeat(canonical ? 17000 : 110000) })), 413],
  ]) {
    assert.equal(response.status, status);
    const error = await response.json();
    assert.ok(error.error);
    assert.doesNotMatch(JSON.stringify(error), /privateMarker|stack|node_modules|SyntaxError|body-parser/i);
  }
  assert.equal(calls, 0);
  const reply = await post(body);
  assert.equal(reply.status, 200);
  assert.equal((await reply.json()).reply, "mock reply");
  if (canonical) {
    assert.equal((await post(body)).status, 429);
    assert.equal((await request("/privacy-policy")).status, 200);
  }
  assert.equal(calls, 1);
  const health = await request("/api/healthz");
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, "ok");
  console.log("Parser, mock tutor and health checks passed");
} finally {
  Server.prototype.listen = listen;
  globalThis.fetch = localFetch;
  if (server) await new Promise(resolve => server.close(resolve));
}
