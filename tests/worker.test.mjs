import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { directDialogue } from "../worker/index.ts";
import { lines } from "../src/game/dialogue.ts";
const cue = {
  event: "correct",
  character: "axolotl",
  mission: "dock",
  streakBand: "learning",
};
const env = {
  ASSETS: { fetch: async () => new Response("<html>app</html>") },
  DIALOGUE_LIMITER: { limit: async () => ({ success: true }) },
  APP_ORIGIN: "https://hola.alphazonelabs.com",
};
const request = (body = cue, headers = {}) =>
  new Request("https://hola.alphazonelabs.com/api/dialogue", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://hola.alphazonelabs.com",
      ...headers,
    },
    body: JSON.stringify(body),
  });
test("AI unavailable, disabled, or malformed always falls back to approved text", async () => {
  for (const e of [
    env,
    {
      ...env,
      AI_ENABLED: "true",
      AI: { run: async () => ({ response: "untrusted text" }) },
    },
    {
      ...env,
      AI_ENABLED: "true",
      AI: {
        run: async () => {
          throw new Error("offline");
        },
      },
    },
  ]) {
    const result = await directDialogue(cue, e);
    assert.ok(lines.correct.includes(result.line));
    assert.equal(result.source, "local");
  }
});
test("model selects approved text and bounded timing; generated text is never displayed", async () => {
  const result = await directDialogue(cue, {
    ...env,
    AI_ENABLED: "true",
    AI: { run: async () => ({ response: '{"index":1,"delayMs":900}' }) },
  });
  assert.equal(result.line, lines.correct[1]);
  assert.equal(result.delayMs, 900);
  assert.equal(result.source, "ai");
  const fallback = await directDialogue(cue, {
    ...env,
    AI_ENABLED: "true",
    AI: { run: async () => ({ response: '{"index":99,"delayMs":999999}' }) },
  });
  assert.equal(fallback.source, "local");
});
test("dialogue rejects extra personal data, foreign origins, bad methods and oversized input", async () => {
  assert.equal(
    (await worker.fetch(request({ ...cue, name: "child" }), env)).status,
    400,
  );
  assert.equal(
    (await worker.fetch(request(cue, { Origin: "https://evil.example" }), env))
      .status,
    403,
  );
  assert.equal(
    (
      await worker.fetch(
        new Request("https://hola.alphazonelabs.com/api/dialogue"),
        env,
      )
    ).status,
    405,
  );
  assert.equal(
    (await worker.fetch(request({ ...cue, extra: "x".repeat(600) }), env))
      .status,
    400,
  );
});
test("rate limits block AI; missing limiter fails closed to local dialogue", async () => {
  const response = await worker.fetch(request(), {
    ...env,
    DIALOGUE_LIMITER: { limit: async () => ({ success: false }) },
  });
  assert.equal(response.status, 429);
  const noLimiter = await worker.fetch(request(), {
    ...env,
    DIALOGUE_LIMITER: undefined,
    AI_ENABLED: "true",
    AI: {
      run: async () => {
        throw new Error("Should not run");
      },
    },
  });
  assert.equal((await noLimiter.json()).source, "local");
});
test("Worker serves app with security headers and real API 404s", async () => {
  const app = await worker.fetch(
    new Request("https://hola.alphazonelabs.com/journey"),
    env,
  );
  assert.equal(await app.text(), "<html>app</html>");
  assert.equal(app.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(
    (
      await worker.fetch(
        new Request("https://hola.alphazonelabs.com/api/missing"),
        env,
      )
    ).status,
    404,
  );
});
