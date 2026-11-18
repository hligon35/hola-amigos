import assert from "node:assert/strict";
import { test } from "node:test";
import { activeTab, nextAdventure, parentRoute, tabs } from "../src/game/navigation.ts";
import { createPlayer, emptyRun, runFor, unlocked } from "../src/game/model.ts";
import { missions } from "../src/game/content.ts";

test("every activity belongs to a tab and deep links have a predictable parent", () => {
  for (const tab of tabs) assert.equal(activeTab(tab.path), tab.key);
  for (const path of ["/mission", "/adventure"]) {
    assert.equal(activeTab(path), "explore");
    assert.equal(parentRoute(path), "/explore");
  }
  for (const path of ["/games", "/practice", "/listening", "/speaking"]) {
    assert.equal(activeTab(path), "play");
    assert.equal(parentRoute(path), "/play");
  }
  assert.equal(activeTab("/settings"), "family");
  assert.equal(parentRoute("/settings"), "/family");
  assert.equal(activeTab("/"), undefined);
  assert.equal(parentRoute("/journey"), undefined);
  assert.equal(parentRoute("/explorers"), "/");
  assert.equal(parentRoute("/characters"), "/explorers");
});

test("Continue resumes an unfinished unlocked chapter without changing saved progress", () => {
  const p = createPlayer("Explorer", "a");
  assert.equal(nextAdventure(p).id, "dock");
  p.runs.dock = { ...emptyRun(), completed: true };
  p.runs.cafe = { ...emptyRun(), step: 2, solved: true };
  const before = JSON.stringify(p);
  assert.equal(nextAdventure(p).id, "cafe");
  assert.equal(runFor(p, "cafe").step, 2);
  assert.equal(JSON.stringify(p), before);
});

test("finishing chapters cannot bypass mastery gates and unlock another difficulty", () => {
  const p = createPlayer("Explorer", "a");
  for (const m of missions.filter((m) => m.difficulty === "beginner")) p.runs[m.id] = { ...emptyRun(), completed: true };
  assert.equal(nextAdventure(p), undefined);
  p.unlockedDifficulties.push("intermediate");
  const next = nextAdventure(p);
  assert.equal(next.difficulty, "intermediate");
  assert.equal(unlocked(p, next.id), true);
  p.unlockedDifficulties.push("advanced");
  for (const m of missions) p.runs[m.id] = { ...emptyRun(), completed: true };
  assert.equal(nextAdventure(p), undefined);
});

