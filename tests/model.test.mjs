import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer, answer, advance, decode } from '../src/game/model.ts';
import { challenges } from '../src/game/content.ts';
test('players stay isolated and wrong answers do not advance', () => {
 const first = createPlayer('One', 'one'); const second = createPlayer('Two', 'two');
 const result = answer(first, false);
 assert.equal(result.step, 0); assert.equal(result.skills.Greetings.attempts, 1); assert.equal(result.skills.Greetings.correct, 0);
 assert.deepEqual(second.skills, {}); assert.deepEqual(first.skills, {});
});
test('completion grants a puppy reward exactly once and replays are free', () => {
 let p = createPlayer('One', 'one');
 for (let i = 0; i < challenges.length; i++) p = advance(answer(p, true));
 assert.equal(p.completed, true); assert.equal(p.coins, 30); assert.equal(p.step, 0);
 for (let i = 0; i < challenges.length; i++) p = advance(answer(p, true));
 assert.equal(p.coins, 30);
});
test('save restores a mid-mission player and rejects corrupted data', () => {
 const p = advance(createPlayer('One', 'one'));
 assert.deepEqual(decode(JSON.stringify({ version: 1, players: [p] })).players[0], p);
 assert.throws(() => decode('{broken'));
 assert.throws(() => decode(JSON.stringify({ version: 2, players: [] })));
 assert.throws(() => decode(JSON.stringify({ version: 1, players: [{ ...p, step: 100 }] })));
 assert.throws(() => decode(JSON.stringify({ version: 1, players: [p, p] })));
});
