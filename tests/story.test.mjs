import assert from "node:assert/strict";
import test from "node:test";
import { missions, personalize } from "../src/game/content.ts";
import { lines } from "../src/game/dialogue.ts";
import { chapterBeat, exerciseBeat, speciesFor } from "../src/game/story.ts";

const base = { name: "Aubrey", correct: false, attempt: 0, transcript: false, guided: false, companionVoice: "moon" };

test("every challenge in all 20 chapters teaches with its own curriculum recording", () => {
  assert.equal(missions.length, 20);
  for (const m of missions) for (const q of m.challenges) {
    const beat = exerciseBeat({ ...base, q, mission: m.id, phase: "learn", difficulty: m.difficulty });
    assert.equal(beat.moment, "teach");
    assert.equal(beat.speaker, "pet");
    assert.equal(beat.line, personalize(q.spanish, "Aubrey"));
    assert.equal(beat.speech.id, `curriculum/${m.id}/${q.id}`);
    assert.equal(beat.speech.language, "es-MX");
    assert.equal(beat.autoplay, true);
  }
});

test("listening prompts hide the Spanish until the transcript clue is used", () => {
  for (const m of missions) for (const q of m.challenges.filter((q) => q.kind === "listen")) {
    const hidden = exerciseBeat({ ...base, q, mission: m.id, phase: "try" });
    assert.equal(hidden.detail, undefined, `${m.id}/${q.id}`);
    assert.notEqual(hidden.line, personalize(q.spanish, "Aubrey"));
    assert.equal(hidden.speech.id, `curriculum/${m.id}/${q.id}`, "the phrase is still playable");
    const shown = exerciseBeat({ ...base, q, mission: m.id, phase: "try", transcript: true });
    assert.equal(shown.detail, personalize(q.spanish, "Aubrey"));
    assert.equal(shown.key, hidden.key, "revealing words never restarts audio");
  }
});

test("answers move the story to a companion reaction without replaying on resume", () => {
  const q = missions[0].challenges[0];
  const retry = exerciseBeat({ ...base, q, mission: "dock", phase: "try", attempt: 1 });
  assert.equal(retry.moment, "retry");
  assert.equal(retry.speaker, "companion");
  assert.equal(retry.petPose, "encouraging");
  assert.ok(lines.retry.includes(retry.line));
  assert.equal(retry.speech.voice, "moon");
  assert.equal(retry.detail, q.prompt, "the question stays visible during a retry");
  const success = exerciseBeat({ ...base, q, mission: "dock", phase: "try", correct: true, attempt: 2 });
  assert.equal(success.moment, "success");
  assert.equal(success.petPose, "celebrate");
  assert.ok(lines.correct.includes(success.line));
  assert.equal(success.autoplay, true);
  assert.notEqual(success.key, retry.key);
  const resumed = exerciseBeat({ ...base, q, mission: "dock", phase: "try", correct: true });
  assert.equal(resumed.autoplay, false, "a saved solved step is quiet until the player acts");
});

test("chapter openings and homecomings are voiced by the chapter pet's species", () => {
  assert.equal(speciesFor("dock"), "puppy");
  assert.equal(speciesFor("park"), "kitten");
  assert.equal(speciesFor("festival"), "axolotl");
  for (const moment of ["intro", "rescue"]) {
    const beat = chapterBeat(moment, { mission: "market", pet: "puppy", petVoice: "pet-market" });
    assert.equal(beat.speaker, "pet");
    assert.equal(beat.speech.voice, "pet-market");
    assert.equal(beat.autoplay, true);
    assert.equal(beat.petPose, moment === "intro" ? "happy" : "celebrate");
  }
});
