import { test } from 'node:test';
import assert from 'node:assert/strict';
import { body, simulate, suspension } from '../components/events/physics.ts';

const quad = (x, y) => [{ x, y }, { x: x + 250, y }, { x, y: y + 330 }, { x: x + 250, y: y + 330 }];
const bounds = { left: -160, right: 1030, top: 61, bottom: 950 };

test('drag pushes two neighbors, tugs the row below and returns to rest', () => {
  const links = suspension([245, 245, 245, 655], 3);
  const books = [quad(0, 80), quad(310, 80), quad(620, 80), quad(0, 490)];
  const states = books.map(body);
  const grab = { index: 0, target: { x: 180, y: 0 } };
  for (let i = 0; i < 50; i++) {
    simulate(states, books, links, grab, 1 / 60, bounds);
    assert.ok(books[1][0].x >= books[0][1].x);
    assert.ok(books[2][0].x >= books[1][1].x);
  }
  assert.ok(states[2].position.x > 50);
  assert.ok(states[3].position.x > 5);
  for (let i = 0; i < 700; i++) simulate(states, books, links, null, 1 / 60, bounds);
  for (const { position, velocity } of states) {
    assert.ok(Math.hypot(position.x, position.y, velocity.x, velocity.y) < .01);
  }
});

test('a vertical pull displaces the next issue and stays within the scene', () => {
  const links = suspension([245, 655], 1);
  const books = [quad(0, 80), quad(0, 490)];
  const states = books.map(body);
  for (let i = 0; i < 40; i++) {
    simulate(states, books, links, { index: 0, target: { x: 0, y: 180 } }, .03, bounds);
    assert.ok(books[1][0].y >= books[0][2].y);
    assert.ok(books[1][3].y <= bounds.bottom);
  }
  assert.ok(states[1].position.y > 95);
});

test('only vertical strands transmit motion until two columns collide', () => {
  const books = [quad(0, 80), quad(310, 80), quad(0, 490), quad(310, 490)];
  const links = suspension([245, 245, 655, 655], 2);
  const states = books.map(body);
  const pull = { index: 0, target: { x: -65, y: 0 } };
  for (let i = 0; i < 45; i++) simulate(states, books, links, pull, 1 / 60, bounds);
  assert.ok(states[2].position.x < -15);
  assert.equal(states[1].position.x, 0);
  assert.equal(states[3].position.x, 0);
});

test('slack silk allows free fall before the books catch and rebound', () => {
  const links = suspension([245, 655], 1);
  const books = [quad(0, -70), quad(0, 310)];
  const states = books.map(body);
  states[0].position.y = -150;
  states[1].position.y = -180;
  let caught = false, rebounded = false;
  for (let frame = 0; frame < 90; frame++) {
    simulate(states, books, links, null, 1 / 60, { ...bounds, top: -100 });
    if (frame === 5) assert.ok(states.every(s => s.velocity.y > 200));
    if (states[0].velocity.y < 100 && states[1].velocity.y > 500) caught = true;
    if (caught && states.every(s => s.velocity.y < -30)) rebounded = true;
  }
  assert.ok(caught && rebounded);
  assert.ok(states.every(s => Math.abs(s.position.y) < 4));
});

test('mobile books hang in one chain and a middle pull moves both neighbors', () => {
  const books = Array.from({ length: 8 }, (_, i) => quad(0, 80 + i * 410));
  const links = suspension(books.map(book => book[0].y + 165), 1);
  assert.deepEqual(links.map(link => link.parent), [-1, 0, 1, 2, 3, 4, 5, 6]);
  const states = books.map(body);
  const pull = { index: 3, target: { x: 70, y: 0 } };
  for (let i = 0; i < 45; i++) {
    simulate(states, books, links, pull, 1 / 60, { ...bounds, bottom: 3500 });
  }
  assert.ok(states[2].position.x > 5 && states[4].position.x > 5);
});

test('the highest tilted corner stays below the shooters on entry, drag and rebound', () => {
  const books = [quad(0, 80)];
  books[0][1].y -= 12;
  const states = books.map(body);
  const links = suspension([245], 1);
  states[0].position.y = -30;
  for (const p of books[0]) p.y -= 30;
  const pull = { index: 0, target: { x: 90, y: -180 } };
  for (let frame = 0; frame < 150; frame++) {
    simulate(states, books, links, frame < 40 ? pull : null, frame ? 1 / 60 : 0, bounds);
    assert.ok(books[0].every(p => p.y >= bounds.top - .001));
  }
});

test('a lower book cannot squeeze through the one pinned under the beam', () => {
  const books = [quad(0, 80), quad(0, 490)];
  const states = books.map(body);
  const links = suspension([245, 655], 1);
  const pull = { index: 1, target: { x: 0, y: -170 } };
  for (let frame = 0; frame < 100; frame++) {
    simulate(states, books, links, frame < 50 ? pull : null, 1 / 60, bounds);
    assert.ok(books[0][0].y >= bounds.top - .001);
    assert.ok(books[1][0].y - books[0][2].y >= 14);
  }
});
