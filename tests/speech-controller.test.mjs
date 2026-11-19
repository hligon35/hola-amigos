import assert from "node:assert/strict";
import test from "node:test";
import { createSpeechController } from "../src/game/speech-controller.ts";

function harness() {
  const players = [], spoken = [];
  let stops = 0;
  const controller = createSpeechController({
    stopDevice: async () => { stops++; },
    speakDevice: (text, options) => spoken.push({ text, options }),
    createPlayer: (source) => {
      const player = { source, played: false, removed: false, listener: undefined,
        play() { this.played = true; }, pause() {}, remove() { this.removed = true; },
        addListener(event, listener) { assert.equal(event, "playbackStatusUpdate"); this.listener = listener; return { remove() {} }; },
      };
      players.push(player); return player;
    },
  });
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  return { controller, players, spoken, flush, stops: () => stops };
}

test("bundled playback completes and releases its native player without using device speech", async () => {
  const h = harness(); const owner = Symbol(); const events = [];
  const result = h.controller.play(owner, { text: "Hola", source: 1, onStart: () => events.push("start"), onDone: () => events.push("done") });
  await h.flush();
  assert.equal(h.players[0].played, true);
  h.players[0].listener({ playing: true, didJustFinish: false, duration: 1 });
  h.players[0].listener({ playing: false, didJustFinish: true, duration: 1 });
  assert.equal(await result, "done");
  assert.deepEqual(events, ["start", "done"]);
  assert.equal(h.players[0].removed, true);
  assert.equal(h.spoken.length, 0);
});

test("new utterances cancel old ones; stale callbacks cannot advance a conversation", async () => {
  const h = harness(); const owner = Symbol(); let oldDone = 0;
  const first = h.controller.play(owner, { text: "First", source: 1, onDone: () => oldDone++ });
  await h.flush();
  const stale = h.players[0].listener;
  const second = h.controller.play(owner, { text: "Second", source: 2 });
  await h.flush();
  stale({ playing: false, didJustFinish: true, duration: 1 });
  assert.equal(await first, "stopped"); assert.equal(oldDone, 0);
  assert.equal(h.players[1].removed, false);
  h.controller.stop(owner);
  assert.equal(await second, "stopped"); assert.equal(h.players[1].removed, true);
});

test("an unrelated component cleanup cannot cancel the active speaker", async () => {
  const h = harness(); const owner = Symbol();
  const result = h.controller.play(owner, { text: "Hola", source: 1 });
  await h.flush(); h.controller.stop(Symbol());
  assert.equal(h.players[0].removed, false);
  h.players[0].listener({ playing: false, didJustFinish: true, duration: 1 });
  assert.equal(await result, "done");
});

test("failed recordings fall back once, while stale native events are ignored", async () => {
  const h = harness(); const owner = Symbol();
  const result = h.controller.play(owner, { text: "Buenos días", source: 1, language: "es-MX" });
  await h.flush(); const stale = h.players[0].listener;
  stale({ playing: false, didJustFinish: false, duration: 0, error: "Missing asset" });
  stale({ playing: false, didJustFinish: true, duration: 0 });
  stale({ playing: false, didJustFinish: false, duration: 0, error: "Late error" });
  assert.equal(h.spoken.length, 1); assert.equal(h.players[0].removed, true);
  assert.equal(h.spoken[0].options.language, "es-MX");
  h.spoken[0].options.onDone(); assert.equal(await result, "done");
});

test("device fallback errors resolve cleanly and a stop before loading creates no player", async () => {
  const h = harness(); const owner = Symbol();
  const stopped = h.controller.play(owner, { text: "Hola", source: 1 });
  h.controller.stop(owner); await h.flush();
  assert.equal(await stopped, "stopped"); assert.equal(h.players.length, 0);
  const failed = h.controller.play(owner, { text: "Hola" });
  await h.flush(); h.spoken[0].options.onError();
  assert.equal(await failed, "error");
});
