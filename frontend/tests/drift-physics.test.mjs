import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contact, drift, openLane } from '../lib/driftPhysics.ts';

const card = { left: 0, right: 4, bottom: 0, top: 2 };
const body = (over) => ({ x: -2, y: 1, vx: 1, vy: 0, spin: 0, ...over });

test('a card turns the drifter back without letting it inside', () => {
  const r2 = body();
  let hits = 0;
  for (let i = 0; i < 240; i++) {
    hits += drift(r2, [card], 0.6, 1 / 60, 0.8).length;
    assert.ok(r2.x <= -0.6 + 1e-6);
  }
  assert.equal(hits, 1);
  assert.ok(Math.abs(r2.vx + 0.8) < 1e-9);
});

test('a hard throw cannot pass through a thin card', () => {
  const r2 = body({ vx: 60 });
  drift(r2, [{ ...card, right: 0.1 }], 0.6, 0.05, 0.8);
  assert.ok(r2.x < 0);
});

test('a round obstacle deflects along the line between centres', () => {
  const r2 = body({ x: -1.5, y: 0.8, vx: 3 });
  for (let i = 0; i < 30; i++) drift(r2, [{ x: 0, y: 0, radius: 1 }], 0.6, 1 / 60, 0.8);
  assert.ok(r2.vy > 0.5);
  assert.ok(Math.hypot(r2.x, r2.y) >= 1.6 - 1e-6);
});

test('a glancing hit adds spin and never adds energy', () => {
  const r2 = body({ y: 0.1, vx: 2, vy: 2 });
  const energy = () => r2.vx ** 2 + r2.vy ** 2 + 0.5 * 0.36 * r2.spin ** 2;
  const before = energy();
  for (let i = 0; i < 60; i++) drift(r2, [card], 0.6, 1 / 60, 0.8);
  assert.ok(r2.spin < 0);
  assert.ok(energy() <= before + 1e-9);
});

test('starting inside a card is resolved to the nearest side', () => {
  assert.deepEqual(contact(card, 0.2, 1, 0.6), { nx: -1, ny: 0, depth: 0.8 });
});

test('the entry lane avoids blocked rows and reports when there is none', () => {
  const wall = { left: -5, right: 5, bottom: 0, top: 6 };
  const y = openLane([wall], -1, 5, 0.6, 9.4, 0.6, () => 0);
  assert.ok(y >= 6.6 - 1e-6);
  assert.equal(openLane([{ ...wall, top: 10 }], -1, 5, 0.6, 9.4, 0.6), null);
});
