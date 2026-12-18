import test from "node:test";
import assert from "node:assert/strict";
import {
  newGame,
  step,
  verify,
  LIMIT,
  HZ,
  ballDuration,
} from "../lib/engine.ts";
import { allowance, DAILY } from "../lib/rules.ts";

test("credit carry-forward counts India calendar days from launch for all players", () => {
  const start = Date.parse("2027-02-01T00:00:00+05:30");
  assert.equal(allowance(start - 1, start), 0);
  assert.equal(allowance(start, start), DAILY);
  assert.equal(allowance(start + 86400000 * 5 - 1, start), 25);
  assert.equal(allowance(start + 86400000 * 9, start), 50);
});

for (const game of [0, 1, 2])
  test("server verifies game " + game + " only on the final tick", () => {
    const s = newGame(game, 791);
    const inputs = [];
    while (!s.over) {
      const tap =
        game === 2
          ? s.timer === Math.floor(ballDuration(s.seed, s.ball) * 0.79)
          : game === 1
            ? s.tick % 40 === 39
            : s.tick % 29 === 0;
      if (tap) inputs.push(s.tick + 1);
      step(s, tap);
      assert.ok(s.tick <= LIMIT);
    }
    if (game === 2) assert.equal(s.raw, 36);
    const elapsed = (s.tick * 1000) / HZ;
    assert.equal(verify(game, s.seed, s.tick, inputs, elapsed), s.raw);
    assert.equal(verify(game, s.seed, s.tick + 1, inputs, elapsed), null);
    assert.equal(verify(game, s.seed, s.tick - 1, inputs, elapsed), null);
    assert.equal(verify(game, s.seed, s.tick, [1, 1], elapsed), null);
    assert.equal(verify(game, s.seed, s.tick, [-1], elapsed), null);
    assert.equal(verify(game, s.seed, LIMIT + 1, [], elapsed), null);
    assert.equal(verify(game, s.seed, s.tick, inputs, 0), null);
  });
