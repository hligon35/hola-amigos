import { test } from "node:test";
import assert from "node:assert/strict";
import { missions } from "../src/game/content.ts";
import {
  createPlayer,
  answer,
  advance,
  emptySave,
  decode,
  difficultyProgress,
} from "../src/game/model.ts";
import {
  storyChapters,
  storyReady,
  chooseStory,
  trainPet,
  bond,
  claimFamily,
} from "../src/game/adventure.ts";
function rescued(id = "a") {
  let p = createPlayer("Explorer", id);
  for (const q of missions[0].challenges)
    p = advance(answer(p, true, "dock", 1000), "dock");
  return p;
}
function story(p) {
  for (let step = 0; step < 3; step++)
    p = chooseStory(p, "dock", step, storyChapters[0].steps[step].answer);
  return p;
}
test("story follows chapter prerequisites, Spanish choices, saved steps and once-only rewards", () => {
  let p = createPlayer("A", "a");
  assert.equal(storyReady(p, "dock"), false);
  assert.equal(chooseStory(p, "dock", 0, "Hola"), p);
  p = rescued();
  const before = p.coins;
  const skills = structuredClone(p.skills);
  assert.equal(storyReady(p, "dock"), true);
  assert.equal(chooseStory(p, "dock", 0, "wrong"), p);
  p = chooseStory(p, "dock", 0, storyChapters[0].steps[0].answer);
  assert.equal(p.story.dock, 1);
  assert.equal(chooseStory(p, "dock", 0, storyChapters[0].steps[0].answer), p);
  p = decode(JSON.stringify({ ...emptySave(), players: [p] })).players[0];
  for (let step = 1; step < 3; step++)
    p = chooseStory(p, "dock", step, storyChapters[0].steps[step].answer);
  assert.equal(p.coins, before + 15);
  assert.deepEqual(p.skills, skills);
  assert.equal(chooseStory(p, "dock", 2, storyChapters[0].steps[2].answer), p);
  assert.equal(storyReady(p, "travel"), false);
});
test("pet command training requires a rescued pet and correct Spanish; bond and rewards cannot be farmed", () => {
  const empty = createPlayer("A", "a");
  assert.equal(trainPet(empty, "dock", "come", "Ven aquí"), empty);
  let p = rescued();
  const before = p.coins;
  const shells = difficultyProgress(p, "beginner").shells;
  assert.equal(trainPet(p, "dock", "come", "wrong"), p);
  for (const [id, response] of [
    ["come", "ven aqui"],
    ["search", "Busca la pelota"],
    ["rest", "Descansa"],
  ])
    p = trainPet(p, "dock", id, response);
  assert.equal(bond(p, "dock").points, 3);
  assert.equal(trainPet(p, "dock", "rest", "Descansa"), p);
  p = story(p);
  assert.equal(bond(p, "dock").label, "Adventure partner");
  assert.equal(p.coins, before + 15);
  assert.equal(difficultyProgress(p, "beginner").shells, shells);
  assert.deepEqual(
    decode(JSON.stringify({ ...emptySave(), players: [p] })).players[0],
    p,
  );
});
test("family discovery needs two explorers, pays once and leaves each learner’s mastery alone", () => {
  let save = { ...emptySave(), players: [story(rescued("a")), rescued("b")] };
  assert.equal(claimFamily(save, "beginner"), save);
  save = { ...save, players: save.players.map(story) };
  const balances = save.players.map((p) => p.coins);
  const skills = save.players.map((p) => structuredClone(p.skills));
  save = claimFamily(save, "beginner");
  assert.deepEqual(
    save.players.map((p) => p.coins),
    balances.map((n) => n + 20),
  );
  assert.deepEqual(
    save.players.map((p) => p.skills),
    skills,
  );
  assert.equal(claimFamily(save, "beginner"), save);
  assert.deepEqual(decode(JSON.stringify(save)), save);
});
test("new optional save fields preserve old adventures and reject invalid story or training state", () => {
  const old = { ...emptySave(), players: [rescued()] };
  assert.deepEqual(decode(JSON.stringify(old)), old);
  for (const patch of [
    { story: { dock: 4 } },
    { story: { fake: 1 } },
    { training: { dock: ["fake"] } },
    { training: { dock: ["come", "come"] } },
  ])
    assert.throws(() =>
      decode(
        JSON.stringify({ ...old, players: [{ ...old.players[0], ...patch }] }),
      ),
    );
  assert.throws(() =>
    decode(JSON.stringify({ ...old, familyQuests: ["fake"] })),
  );
  assert.equal(storyChapters.length, missions.length);
});
