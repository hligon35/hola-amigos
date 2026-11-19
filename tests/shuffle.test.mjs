import assert from "node:assert/strict";
import test from "node:test";
import { shuffle } from "../src/game/shuffle.ts";

test("shuffle keeps every item exactly once and does not change the input", () => {
  const items = ["a", "b", "c", "d", "e"];
  for (let run = 0; run < 200; run++) {
    const order = shuffle(items);
    assert.deepEqual([...order].sort(), items);
  }
  assert.deepEqual(items, ["a", "b", "c", "d", "e"]);
});

test("match columns never line a meaning up beside its own phrase", () => {
  for (let size = 2; size <= 6; size++) {
    const pool = Array.from({ length: size }, (_, i) => i);
    for (let run = 0; run < 300; run++) {
      const right = shuffle(pool, { avoid: (order) => order.some((pair, i) => pair === pool[i]) });
      assert.ok(right.every((pair, i) => pair !== pool[i]), `size ${size}: ${right}`);
    }
  }
});

test("a rejected order is replaced even when chance keeps producing it", () => {
  const identity = () => 0.999;
  const order = shuffle([1, 2, 3], { random: identity, avoid: (o) => o.join() === "1,2,3" });
  assert.notEqual(order.join(), "1,2,3");
});
