import { test } from "node:test";
import assert from "node:assert/strict";
import { conversations } from "../src/game/listening.ts";
import worker from "../worker/index.ts";
test("every difficulty provides two complete bilingual conversations", () => {
  for (const difficulty of ["beginner", "intermediate", "advanced"]) {
    const pool = conversations.filter((c) => c.difficulty === difficulty);
    assert.equal(pool.length, 2);
    for (const c of pool) {
      assert.ok(c.turns.length >= 4);
      assert.ok(
        c.turns.every(([es, en]) => es.trim() && en.trim() && es !== en),
      );
    }
  }
});
test("recording origin and blob playback are permitted without enabling external media or microphone origins", async () => {
  const response = await worker.fetch(
    new Request("https://hola.alphazonelabs.com/speaking"),
    { ASSETS: { fetch: async () => new Response("app") } },
  );
  assert.equal(
    response.headers.get("Permissions-Policy"),
    "camera=(), microphone=(self), geolocation=()",
  );
  const csp = response.headers.get("Content-Security-Policy");
  assert.ok(csp.includes("media-src 'self' blob:"));
  assert.ok(!csp.includes("https:"));
  assert.ok(!csp.includes("microphone=*"));
});
