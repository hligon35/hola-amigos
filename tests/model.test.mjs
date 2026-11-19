import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createPlayer,
  answer,
  advance,
  decode,
  runFor,
  unlocked,
  buy,
  claimDaily,
  claimSibling,
  emptySave,
  dueQuestions,
  reviewAnswer,
  skillKey,
  help,
  dayKey,
  careFor,
  advancePetCare,
  careBonus,
  careWindowMs,
  pendingPetCare,
  answerPetCare,
} from "../src/game/model.ts";
import { missions, normalize } from "../src/game/content.ts";
const finish = (p, id) => {
  for (const _ of missions.find((m) => m.id === id).challenges)
    p = advance(answer(p, true, id, 100000), id);
  return p;
};
test("all chapters unlock sequentially; rewards and pets are idempotent", () => {
  let p = createPlayer("Explorer", "one");
  assert.equal(unlocked(p, "cafe"), false);
  assert.equal(answer(p, true, "cafe"), p);
  assert.equal(advance(p), p);
  let expected = 0;
  for (const m of missions.filter((m) => m.difficulty === "beginner")) {
    assert.equal(unlocked(p, m.id), true);
    p = finish(p, m.id);
    expected += m.reward + m.challenges.length * 5;
    assert.equal(p.coins, expected);
    p = finish(p, m.id);
    assert.equal(p.coins, expected);
  }
  assert.equal(
    p.pets.length,
    missions.filter((m) => m.difficulty === "beginner").length,
  );
  assert.equal(
    decode(JSON.stringify({ ...emptySave(), players: [p] })).players[0].pets
      .length,
    missions.filter((m) => m.difficulty === "beginner").length,
  );
});
test("wrong answers and hints keep progress isolated and prevent mastery inflation", () => {
  const a = createPlayer("One", "a"),
    b = createPlayer("Two", "b");
  let p = answer(a, false, "dock", 1000);
  assert.equal(runFor(p, "dock").step, 0);
  assert.equal(p.skills["dock/hello"].level, 0);
  p = answer(p, true, "dock", 2000);
  assert.equal(p.skills["dock/hello"].level, 0);
  assert.deepEqual(b.skills, {});
  assert.deepEqual(a.skills, {});
  const hinted = answer(help(a, "dock"), true, "dock", 1000);
  assert.equal(hinted.skills["dock/hello"].level, 0);
  assert.deepEqual(answer(p, true), p);
  assert.equal(advance(p).runs.dock.step, 1);
});
test("review schedule spaces successful recall and returns mistakes sooner", () => {
  let p = answer(createPlayer("One", "a"), true, "dock", 1000);
  assert.equal(p.skills["dock/hello"].level, 1);
  assert.equal(dueQuestions(p, 1001).length, 0);
  assert.equal(dueQuestions(p, 86401000).length, 1);
  p = reviewAnswer(p, "dock/hello", true, false, 86401000);
  assert.equal(p.skills["dock/hello"].level, 2);
  assert.equal(p.skills["dock/hello"].due, 86401000 + 3 * 86400000);
  p = reviewAnswer(p, "dock/hello", false, false, 90000000);
  assert.equal(p.skills["dock/hello"].level, 0);
  assert.equal(p.skills["dock/hello"].due, 90060000);
});
test("shell shop cannot double-charge or overspend; daily activities cannot be farmed", () => {
  let p = createPlayer("One", "a");
  assert.equal(buy(p, "castle"), p);
  p = { ...p, coins: 40 };
  p = buy(p, "castle");
  assert.equal(p.coins, 5);
  assert.equal(buy(p, "castle"), p);
  p = createPlayer("One", "a");
  for (let i = 0; i < 5; i++)
    p = reviewAnswer(
      answer(p, true, "dock", 1000),
      "dock/hello",
      true,
      false,
      1000,
    );
  assert.equal(p.activity[dayKey(1000)].length, 1);
  assert.equal(claimDaily(p, 3, 1000), p);
  p = finish(p, "dock");
  p = claimDaily(p, 3, 100000);
  const balance = p.coins;
  assert.equal(claimDaily(p, 3, 100000).coins, balance);
});
test("sibling quest requires two completions and pays once", () => {
  let save = {
    ...emptySave(),
    players: [finish(createPlayer("A", "a"), "dock"), createPlayer("B", "b")],
  };
  assert.equal(claimSibling(save), save);
  save = { ...save, players: save.players.map((p) => finish(p, "dock")) };
  save = claimSibling(save);
  assert.equal(save.players[0].coins, 75);
  assert.equal(save.players[1].coins, 75);
  assert.equal(claimSibling(save), save);
});
test("v1 migration preserves explorers, mission position, reward balance, pet and attempt totals", () => {
  const legacy = {
    version: 1,
    players: [
      {
        id: "a",
        name: "A",
        guided: true,
        companion: "Coral axolotl",
        step: 0,
        completed: true,
        coins: 30,
        petName: "Spot",
        bed: "Ocean bed",
        skills: { Greetings: { attempts: 5, correct: 3 } },
      },
    ],
  };
  const save = decode(JSON.stringify(legacy));
  assert.equal(save.version, 3);
  assert.equal(save.players[0].pets[0].name, "Spot");
  assert.equal(save.players[0].coins, 30);
  assert.equal(save.players[0].skills["dock/hello"].attempts, 5);
  assert.equal(save.players[0].runs.dock.completed, true);
});
test("save validator rejects corruption, duplicate ids, forged inventory, invalid mastery", () => {
  const p = createPlayer("A", "a");
  const save = { ...emptySave(), players: [p] };
  assert.deepEqual(decode(JSON.stringify(save)), save);
  for (const invalid of [
    "{oops",
    JSON.stringify({ ...save, version: 9 }),
    JSON.stringify({ ...save, players: [p, p] }),
    JSON.stringify({ ...save, players: [{ ...p, inventory: ["fake"] }] }),
    JSON.stringify({
      ...save,
      players: [{ ...p, runs: { dock: { step: 99 } } }],
    }),
    JSON.stringify({
      ...save,
      players: [
        {
          ...p,
          skills: {
            "dock/hello": { attempts: 1, correct: 9, level: 7, due: 0 },
          },
        },
      ],
    }),
  ])
    assert.throws(() => decode(invalid));
});
test("accent-tolerant input accepts beginners while canonical spelling stays in content", () => {
  assert.equal(normalize("  ¿Dónde está? "), normalize("donde esta"));
  assert.equal(normalize(" Buenos   días "), "buenos dias");
});
test("pet care is repeat-safe and unavailable before rescue", () => {
  const p = createPlayer("A", "a");
  assert.equal(careFor(p, "dock", "food"), p);
  const rescued = finish(p, "dock");
  const cared = careFor(rescued, "dock", "food", 1000);
  assert.equal(careFor(cared, "dock", "food", 1000), cared);
  assert.equal(cared.coins, rescued.coins);
});

test("five random pet care requests expire, pay once, survive reload and reset the next day", () => {
  let now = new Date(2025, 6, 1, 9).getTime();
  let save = emptySave();
  save.players = [finish(finish(createPlayer("A", "a"), "dock"), "cafe"), createPlayer("B", "b")];
  const coins = save.players[0].coins;
  let draw = { pet: 0, delay: 0, need: 0 };
  const tick = (at) => advancePetCare(save, at, () => draw);
  save = tick(now);
  assert.equal(save.players[0].pets[0].careRequest.at, now + 120_000);
  assert.equal(tick(now + 60_000), save);

  for (let chance = 1; chance <= 5; chance++) {
    const waiting = save.players[0].pets.find((pet) => pet.careRequest);
    now = waiting.careRequest.at;
    save = decode(JSON.stringify(tick(now)));
    const player = save.players[0];
    const request = player.pets.find((pet) => pet.careRequest);
    assert.equal(player.careChances.offered, chance);
    assert.equal(pendingPetCare(player, now), 1);
    assert.equal(pendingPetCare(save.players[1], now), 0);
    assert.equal(request.careRequest.need, chance === 3 ? "rest" : "food");
    assert.equal(answerPetCare(player, request.mission, request.careRequest.need, "Jugar", now, now), player);
    assert.equal(answerPetCare(player, request.mission, "play", "Jugar", now, now), player);
    assert.equal(answerPetCare(player, request.mission, request.careRequest.need, "Comida", now, now - 1), player);
    if (chance === 3) {
      assert.equal(answerPetCare(player, "cafe", "rest", "Descansar", now + careWindowMs, now), player);
      assert.equal(pendingPetCare(player, now + careWindowMs), 0);
      now += careWindowMs;
    } else {
      const fed = answerPetCare(player, waiting.mission, "food", "comida", now + careWindowMs - 1, now);
      assert.equal(fed.coins, player.coins + careBonus);
      assert.equal(answerPetCare(fed, waiting.mission, "food", "Comida", now + careWindowMs - 1, now), fed);
      save = { ...save, players: [fed, save.players[1]] };
      now += careWindowMs - 1;
    }
    draw = { pet: chance === 2 ? 0.75 : 0, delay: chance / 10, need: chance === 2 ? 0.9 : 0 };
    save = tick(now);
  }

  assert.equal(save.players[0].coins, coins + 4 * careBonus);
  assert.equal(pendingPetCare(save.players[0], now), 0);
  assert.equal(tick(now + 180 * 60_000), save);
  const tomorrow = tick(new Date(2025, 6, 2, 9).getTime());
  assert.equal(tomorrow.players[0].careChances.offered, 0);
  assert.ok(tomorrow.players[0].pets.some((pet) => pet.careRequest));
  tomorrow.players[0].careChances.offered = 6;
  assert.throws(() => decode(JSON.stringify(tomorrow)), /Invalid save/);
});
test("content ids, sentence solutions, and answer choices are internally consistent", () => {
  for (const m of missions) {
    const keys = new Set();
    for (const q of m.challenges) {
      assert.equal(keys.has(q.id), false);
      keys.add(q.id);
      assert.ok(skillKey(m.id, q.id));
      if (q.kind === "sentence")
        assert.deepEqual(q.options.slice().sort(), q.answer.split(" ").sort());
      else if (q.kind !== "cloze") assert.ok(q.options.includes(q.answer));
    }
  }
});

test("older v2 saves gain independent sound/haptic defaults and reject invalid flags", () => {
  const save = emptySave();
  delete save.settings.sfx;
  delete save.settings.haptics;
  const restored = decode(JSON.stringify(save));
  assert.equal(restored.settings.sfx, true);
  assert.equal(restored.settings.haptics, false);
  assert.throws(() =>
    decode(
      JSON.stringify({
        ...restored,
        settings: { ...restored.settings, sfx: "yes" },
      }),
    ),
  );
  const muted = {
    ...restored,
    settings: {
      ...restored.settings,
      sfx: false,
      audio: true,
      haptics: true,
      reducedMotion: true,
    },
  };
  assert.deepEqual(decode(JSON.stringify(muted)).settings, muted.settings);
});


test("selected character survives backup round trips without changing progress or legacy saves", () => {
  const save = emptySave();
  const p = createPlayer("Custom nickname", "avatar-test");
  p.avatar = "lakelynn";
  save.players = [p];
  assert.deepEqual(decode(JSON.stringify(save)).players[0], p);
  delete p.avatar;
  assert.deepEqual(decode(JSON.stringify(save)).players[0], p);
  p.avatar = "unknown";
  assert.throws(() => decode(JSON.stringify(save)));
});
