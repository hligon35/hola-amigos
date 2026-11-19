import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";
import { missions } from "../src/game/content.ts";
import { conversations } from "../src/game/listening.ts";
import { approvedLines, events } from "../src/game/dialogue.ts";

const exports = {};
vm.runInNewContext(ts.transpileModule(readFileSync("src/game/speech.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText, { exports, require: (path) => resolve("src/game", path) });
const { recordings, speechRecording, characterVoice } = exports;
const manifest = JSON.parse(readFileSync("assets/speech/manifest.json", "utf8"));

test("all 399 entries are separate real bundled MP3 recordings, with the approved 16 reused", () => {
  assert.equal(manifest.length, 399);
  assert.equal(Object.keys(recordings).length, 399);
  assert.equal(new Set(manifest.map((row) => row.id)).size, 399);
  assert.equal(manifest.filter((row) => row.reused).length, 16);
  let bytes = 0;
  for (const row of manifest) {
    const file = recordings[row.id].source;
    assert.ok(existsSync(file), row.id);
    const audio = readFileSync(file); bytes += audio.length;
    assert.ok(audio.length > 1000, row.id);
    assert.ok(audio.subarray(0, 3).toString() === "ID3" || (audio[0] === 255 && (audio[1] & 224) === 224), row.id);
    assert.ok(!row.text.includes("{name}"), "No player-name placeholder is spoken");
    assert.equal(row.model, "eleven_v4");
  }
  assert.ok(bytes < 35_000_000, `Audio payload: ${bytes}`);
  const mp3s = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? mp3s(resolve(dir, entry.name)) : entry.name.endsWith(".mp3") ? [entry.name] : []);
  assert.equal(mp3s("assets/speech").length, 399);
});

test("each curriculum phrase and alternating conversation turn resolves its intended recording", () => {
  for (const mission of missions) for (const q of mission.challenges) {
    const id = `curriculum/${mission.id}/${q.id}`;
    const recording = speechRecording({ id, text: q.spanish });
    assert.ok(recording, id);
    assert.equal(recording.voice, "lesson-a");
    if (!q.spanish.includes("{name}")) assert.equal(recording.text, q.spanish);
    else assert.equal(recording.text, "Hola. Me llamo… ¿Y tú?");
  }
  conversations.forEach((conversation, index) => conversation.turns.forEach(([text], turn) => {
    const recording = speechRecording({ id: `conversations/${index + 1}/turn-${turn + 1}`, text });
    assert.equal(recording.text, text);
    assert.equal(recording.voice, turn % 2 ? "lesson-b" : "lesson-a");
  }));
});

test("all approved character lines retain their own cast voice, including selected companions", () => {
  const cast = { coral: "axolotl", moon: "axolotl", sunny: "axolotl", "pet-dock": "puppy", "pet-market": "puppy", "pet-cafe": "kitten", "pet-park": "kitten", "pet-lagoon": "axolotl", "pet-festival": "axolotl", keeper: "keeper" };
  for (const [voice, character] of Object.entries(cast)) for (const event of events) {
    for (const text of approvedLines(event, character)) assert.equal(speechRecording({ text, voice })?.voice, voice);
  }
  assert.equal(characterVoice({ companion: "Moon axolotl" }), "moon");
  assert.equal(characterVoice({ companion: "Sunny axolotl" }), "sunny");
  assert.equal(characterVoice({ mission: "market", character: "puppy", pet: true }), "pet-market");
  assert.equal(characterVoice({ mission: "park", character: "kitten", pet: true }), "pet-park");
  assert.equal(characterVoice({ character: "keeper" }), "keeper");
  assert.equal(speechRecording({ text: "A new unscripted phrase" }), undefined);
});
