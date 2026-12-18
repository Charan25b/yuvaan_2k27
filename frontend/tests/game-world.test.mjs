import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gameWorldHome } from '../lib/gameWorld.ts';

test('local development and the production preview gateway open the game home on this Mac', () => {
  for (const host of ['localhost:3000', '127.0.0.1:3001', '[::1]:3000', 'localhost']) {
    assert.equal(gameWorldHome(host, ' '), 'http://127.0.0.1:5173/');
  }
});

test('festival hosts use the hosted game without reflecting arbitrary hostnames', () => {
  for (const host of ['yuvaan2k27.netlify.app', 'localhost.example.org', null]) {
    assert.equal(gameWorldHome(host), 'https://yuvaan-27-game-world.dev-tanmaysinha.chatgpt.site/');
  }
});

test('an explicit game deployment overrides both defaults and must use HTTP(S)', () => {
  for (const host of ['localhost:3000', 'festival.example.org']) {
    assert.equal(gameWorldHome(host, ' https://game.example.org '), 'https://game.example.org/');
  }
  assert.throws(() => gameWorldHome('localhost', 'file:///tmp/game'));
});
