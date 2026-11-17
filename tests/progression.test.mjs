import { test } from "node:test";
import assert from "node:assert/strict";
import { missions } from "../src/game/content.ts";
import { difficulties } from "../src/game/difficulties.ts";
import { reviewChallenge } from "../src/game/review.ts";
import {
  answer,
  advance,
  buy,
  claimDaily,
  createPlayer,
  decode,
  difficultyProgress,
  emptySave,
  help,
  isMastered,
  masteryLabel,
  reviewAnswer,
  skillKey,
} from "../src/game/model.ts";

const start = Date.UTC(2026, 0, 1, 12);
const day = 86400000;
function finishAll() {
  let p = createPlayer("A", "a");
  for (const m of missions.filter((m) => m.difficulty === "beginner"))
    for (const q of m.challenges)
      p = advance(answer(p, true, m.id, start), m.id);
  return p;
}
function review(p, key, evidence = "recall") {
  return reviewAnswer(
    p,
    key,
    true,
    false,
    Math.max(p.skills[key].due, start + day),
    evidence,
  );
}

test("first answers pay once, assisted answers pay less, and early repeats cannot farm shells", () => {
  let p = answer(createPlayer("A", "a"), true, "dock", start);
  assert.equal(p.coins, 5);
  assert.equal(difficultyProgress(p, "beginner").shells, 5);
  for (let i = 0; i < 20; i++)
    p = reviewAnswer(p, "dock/hello", true, false, start + 1000, "recall");
  assert.equal(p.coins, 5);
  assert.equal(isMastered(p.skills["dock/hello"]), false);
  const assisted = answer(
    help(createPlayer("B", "b"), "dock"),
    true,
    "dock",
    start,
  );
  assert.equal(assisted.coins, 2);
  const retry = answer(
    answer(createPlayer("C", "c"), false, "dock", start),
    true,
    "dock",
    start + 1,
  );
  assert.equal(retry.coins, 2);
});

test("mastery needs three scheduled review days plus recognition and recall", () => {
  let p = answer(createPlayer("A", "a"), true, "dock", start);
  const key = "dock/hello";
  p = review(p, key);
  p = review(p, key);
  assert.equal(isMastered(p.skills[key]), false);
  p = review(p, key);
  assert.equal(isMastered(p.skills[key]), true);
  assert.equal(masteryLabel(p.skills[key]), "Mastered");
  assert.equal(difficultyProgress(p, "beginner").shells, 24); // 5 + 9 + 10
  for (let i = 0; i < 10; i++) p = review(p, key);
  assert.equal(difficultyProgress(p, "beginner").shells, 30); // bounded at 5 + 15 + 10
  const earned = p.coins;
  p = reviewAnswer(p, key, false, false, p.skills[key].due);
  assert.equal(isMastered(p.skills[key]), false);
  assert.equal(p.coins, earned);
  for (let i = 0; i < 3; i++) p = review(p, key);
  assert.equal(p.coins, earned); // mastery is never paid twice
});

test("a single exercise format, hints, and multiple sessions on one day cannot establish mastery", () => {
  let p = answer(createPlayer("A", "a"), true, "dock", start);
  for (let i = 0; i < 4; i++) p = review(p, "dock/hello", "recognition");
  assert.equal(isMastered(p.skills["dock/hello"]), false);
  p = review(p, "dock/hello", "recall");
  assert.equal(isMastered(p.skills["dock/hello"]), true);
  let helped = answer(createPlayer("B", "b"), true, "dock", start);
  for (let i = 1; i <= 4; i++)
    helped = reviewAnswer(
      helped,
      "dock/hello",
      true,
      true,
      start + i * day,
      "recall",
    );
  assert.equal(helped.skills["dock/hello"].recallDays.length, 0);
  assert.equal(helped.coins, 5);
});

test("unlock requires chapters, shell target, and 80 percent mastery; remains unlocked after errors and spending", () => {
  let p = finishAll();
  assert.equal(difficultyProgress(p, "beginner").complete, false);
  assert.deepEqual(p.unlockedDifficulties, ["beginner"]);
  const required = difficultyProgress(p, "beginner").requiredMastered;
  const keys = missions
    .filter((m) => m.difficulty === "beginner")
    .flatMap((m) => m.challenges.map((q) => skillKey(m.id, q.id)));
  for (const key of keys.slice(0, required - 1))
    for (let i = 0; i < 3; i++) {
      const evidence = p.skills[key].forms.includes("recall")
        ? "recognition"
        : "recall";
      p = review(p, key, evidence);
    }
  assert.ok(difficultyProgress(p, "beginner").shells >= 300);
  assert.equal(p.unlockedDifficulties.includes("intermediate"), false);
  for (let i = 0; i < 3; i++)
    p = review(p, keys[required - 1], i % 2 ? "recognition" : "recall");
  assert.equal(difficultyProgress(p, "beginner").mastered, required);
  assert.deepEqual(p.unlockedDifficulties, ["beginner", "intermediate"]);
  const unfinished = {
    ...p,
    runs: { ...p.runs, festival: { ...p.runs.festival, completed: false } },
  };
  assert.equal(difficultyProgress(unfinished, "beginner").complete, false);
  assert.equal(difficultyProgress(p, "intermediate").available, true);
  assert.equal(difficultyProgress(p, "intermediate").complete, false);
  const learning = difficultyProgress(p, "beginner").shells;
  p = buy(p, "castle");
  p = reviewAnswer(p, keys[0], false);
  assert.equal(difficultyProgress(p, "beginner").shells, learning);
  assert.ok(p.unlockedDifficulties.includes("intermediate"));
  assert.deepEqual(
    decode(JSON.stringify({ ...emptySave(), players: [p] })).players[0],
    p,
  );
});

test("migration preserves purchased items, pets, rewards and chapters without inventing mastery", () => {
  const original = buy(finishAll(), "castle");
  const legacy = structuredClone({
    ...emptySave(),
    version: 2,
    players: [original],
  });
  delete legacy.players[0].unlockedDifficulties;
  for (const key of Object.keys(legacy.players[0].skills)) {
    const { attempts, correct, level, due } = legacy.players[0].skills[key];
    legacy.players[0].skills[key] = { attempts, correct, level, due };
  }
  const migrated = decode(JSON.stringify(legacy));
  const p = migrated.players[0];
  assert.equal(migrated.version, 3);
  assert.equal(p.coins, original.coins);
  assert.deepEqual(p.inventory, original.inventory);
  assert.deepEqual(p.runs, original.runs);
  assert.deepEqual(p.pets, original.pets);
  assert.equal(
    difficultyProgress(p, "beginner").shells,
    Object.keys(original.skills).length * 2,
  );
  assert.equal(difficultyProgress(p, "beginner").mastered, 0);
  assert.deepEqual(decode(JSON.stringify(migrated)), migrated);
  const before = difficultyProgress(p, "beginner").shells;
  assert.equal(
    difficultyProgress(claimDaily(p, 3, start), "beginner").shells,
    before,
  );
});

test("review formats support every phrase and beginner shell target is attainable even with assisted first answers", () => {
  assert.deepEqual(
    difficulties.map((d) => d.target),
    [300, 750, 1500],
  );
  for (const m of missions)
    for (const q of m.challenges) {
      const recall = reviewChallenge(q, "recall");
      assert.equal(recall.answer, q.spanish);
      assert.equal(recall.options.length, 0);
      const recognition = reviewChallenge(q, "recognition");
      assert.ok(recognition.options.includes(q.meaning));
      assert.equal(new Set(recognition.options).size, 3);
    }
  const count = missions.flatMap((m) => m.challenges).length;
  assert.ok(count * (2 + 15 + 10) >= 300);
});

test("new backup fields reject malformed rewards and mastery evidence", () => {
  const p = answer(createPlayer("A", "a"), true, "dock", start);
  for (const patch of [
    { firstShells: 500 },
    { reviewShells: 18 },
    { forms: ["fake"] },
    { recallDays: ["2026-01-01", "2026-01-01"] },
    { masteryPaid: true },
    { rewardDay: 20 },
  ]) {
    const save = {
      ...emptySave(),
      players: [
        {
          ...p,
          skills: {
            ...p.skills,
            "dock/hello": { ...p.skills["dock/hello"], ...patch },
          },
        },
      ],
    };
    assert.throws(() => decode(JSON.stringify(save)));
  }
  assert.throws(() =>
    decode(
      JSON.stringify({
        ...emptySave(),
        players: [{ ...p, unlockedDifficulties: ["beginner", "advanced"] }],
      }),
    ),
  );
});
