import { test } from "node:test";
import assert from "node:assert/strict";
import { missions, normalize } from "../src/game/content.ts";
import { difficulties } from "../src/game/difficulties.ts";
import { adaptiveReview } from "../src/game/adaptive.ts";
import { reviewChallenge } from "../src/game/review.ts";
import { teachingNote } from "../src/game/teaching.ts";
import {
  createPlayer,
  answer,
  advance,
  runFor,
  help,
  unlocked,
  skillKey,
  reviewAnswer,
  difficultyProgress,
  decode,
  emptySave,
  skillGroups,
} from "../src/game/model.ts";
const start = Date.UTC(2026, 0, 1, 12);

function finish(p, mission, assisted = false) {
  const m = missions.find((m) => m.id === mission);
  // Bounded simulation includes the independent retry required after clues.
  for (
    let n = 0;
    n < m.challenges.length * 3 && !runFor(p, mission).completed;
    n++
  ) {
    if (
      assisted &&
      !p.skills[skillKey(mission, m.challenges[runFor(p, mission).step].id)]
        ?.correct
    )
      p = help(p, mission);
    p = advance(answer(p, true, mission, start), mission);
  }
  assert.equal(runFor(p, mission).completed, true);
  return p;
}

test("all difficulties have distinct curriculum, teaching, finales and reachable assisted shell budgets", () => {
  const ids = new Set();
  for (const d of difficulties) {
    const chapters = missions.filter((m) => m.difficulty === d.id);
    assert.ok(chapters.length >= 6);
    const count = chapters.flatMap((m) => m.challenges).length;
    assert.ok(
      count * 27 >= d.target,
      `${d.id} must be reachable even with assisted first answers`,
    );
    for (const m of chapters) {
      assert.ok(!ids.has(m.id));
      ids.add(m.id);
      assert.ok(m.challenges.slice(-2).every((q) => q.finale));
      for (const q of m.challenges) {
        assert.ok(teachingNote(q).length > 20);
        assert.ok(q.context);
        assert.ok(q.spanish && q.meaning);
        for (const alternative of q.acceptedAnswers ?? [])
          assert.ok(normalize(alternative));
      }
    }
  }
});

test("complete learning journey reaches every tier without bypassing mastery and saves correctly", () => {
  let p = createPlayer("Explorer", "a");
  assert.equal(unlocked(p, "travel"), false);
  assert.equal(unlocked(p, "stories"), false);
  assert.equal(answer(p, true, "travel"), p);
  for (const [index, d] of difficulties.entries()) {
    const chapters = missions.filter((m) => m.difficulty === d.id);
    for (const m of chapters) p = finish(p, m.id, true);
    assert.equal(difficultyProgress(p, d.id).complete, false);
    if (difficulties[index + 1])
      assert.ok(!p.unlockedDifficulties.includes(difficulties[index + 1].id));
    for (const m of chapters)
      for (const q of m.challenges) {
        const key = skillKey(m.id, q.id);
        for (let n = 0; n < 5; n++)
          p = reviewAnswer(
            p,
            key,
            true,
            false,
            Math.max(p.skills[key].due, start + 86400000),
            n % 2 ? "recognition" : "recall",
          );
      }
    assert.equal(difficultyProgress(p, d.id).complete, true);
    assert.ok(skillGroups(p, d.id).every((g) => g.masteredGroup));
    p = decode(JSON.stringify({ ...emptySave(), players: [p] })).players[0];
    if (difficulties[index + 1])
      assert.ok(p.unlockedDifficulties.includes(difficulties[index + 1].id));
  }
});

test("finale clues and errors require an independent retry without duplicate rewards", () => {
  let p = createPlayer("A", "a");
  const m = missions[0];
  while (!m.challenges[runFor(p, m.id).step].finale)
    p = advance(answer(p, true, m.id, start), m.id);
  const step = runFor(p, m.id).step;
  p = advance(answer(help(p, m.id), true, m.id, start), m.id);
  assert.equal(runFor(p, m.id).step, step);
  assert.equal(runFor(p, m.id).solved, false);
  const coins = p.coins;
  p = advance(answer(p, true, m.id, start + 1), m.id);
  assert.equal(runFor(p, m.id).step, step + 1);
  assert.equal(p.coins, coins);
  p = advance(
    answer(answer(p, false, m.id, start + 2), true, m.id, start + 3),
    m.id,
  );
  assert.equal(runFor(p, m.id).completed, false);
  p = advance(answer(p, true, m.id, start + 4), m.id);
  assert.equal(runFor(p, m.id).completed, true);
});

test("adaptive practice fills missing evidence, alternates formats, and prioritizes weak due objectives", () => {
  let p = finish(createPlayer("A", "a"), "dock");
  const key = "dock/hello";
  p = reviewAnswer(p, key, false, false, start + 1000);
  const queue = adaptiveReview(p, start + 2 * 86400000);
  assert.equal(queue[0].id, "hello");
  assert.equal(queue[0].evidence, "recall");
  p.skills[key].forms = ["recall"];
  assert.equal(
    adaptiveReview(p, start + 2 * 86400000)[0].evidence,
    "recognition",
  );
  p.skills[key].forms = ["recall", "recognition"];
  p.skills[key].correct = 3;
  assert.equal(adaptiveReview(p, start + 2 * 86400000)[0].evidence, "recall");
  p.skills[key].correct = 4;
  assert.equal(
    adaptiveReview(p, start + 2 * 86400000)[0].evidence,
    "recognition",
  );
  assert.deepEqual(adaptiveReview(createPlayer("B", "b")), []);
  const q = missions[0].challenges[0];
  assert.equal(reviewChallenge(q, "recall", true).prompt, q.context);
});

test("older v3 adventures keep earned difficulty unlocks when the beginner curriculum expands", () => {
  let p = createPlayer("A", "a");
  for (const m of missions.slice(0, 6)) p = finish(p, m.id);
  p.unlockedDifficulties.push("intermediate");
  const restored = decode(JSON.stringify({ ...emptySave(), players: [p] }))
    .players[0];
  assert.equal(difficultyProgress(restored, "beginner").complete, false);
  assert.equal(unlocked(restored, "travel"), true);
  assert.equal(restored.pets.length, 6);
  assert.equal(restored.coins, p.coins);
  assert.equal(runFor(restored, "home").completed, false);
});
