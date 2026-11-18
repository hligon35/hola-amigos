import test from "node:test";
import assert from "node:assert/strict";
import { chooseSpeechVoice, conversationVoice, speechProfiles } from "../src/game/voices.ts";

const devices = [
  { identifier: "es-mx-a", language: "es-MX" },
  { identifier: "en-b", language: "en-US" },
  { identifier: "es-mx-b", language: "es-MX" },
  { identifier: "en-a", language: "en-US" },
];

test("all named speaking roles have safe, independent local speech profiles", () => {
  for (const role of ["companion-coral", "companion-moon", "companion-sunny", "puppy", "kitten", "keeper"]) {
    const profile = speechProfiles[role];
    assert.ok(profile);
    assert.match(profile.language, /^en-/);
    assert.ok(profile.rate >= 0.5 && profile.rate <= 1.2);
    assert.ok(profile.pitch >= 0.5 && profile.pitch <= 1.5);
  }
  assert.notEqual(speechProfiles["companion-coral"].rate, speechProfiles["companion-sunny"].rate);
});

test("voice selection is deterministic, prefers requested locale, and uses fallback safely", () => {
  assert.equal(chooseSpeechVoice(devices, "en-US", 0), "en-a");
  assert.equal(chooseSpeechVoice(devices, "en-US", 1), "en-b");
  assert.equal(conversationVoice(devices, 0), "es-mx-a");
  assert.equal(conversationVoice(devices, 1), "es-mx-b");
  assert.equal(conversationVoice(devices, 2), "es-mx-a");
  assert.equal(chooseSpeechVoice([{ identifier: "es-es", language: "es-ES" }], "es-MX", 2), "es-es");
  assert.equal(chooseSpeechVoice([], "es-MX", 0), undefined);
  assert.equal(chooseSpeechVoice(devices, "fr-FR", 0), undefined);
});
