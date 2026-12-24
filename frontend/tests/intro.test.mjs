import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { hidesSiteChrome, introGate } from '../lib/intro.ts';

function visit({ pathname = '/', search = '', hash = '', userAgent = 'Mozilla/5.0', seen = null, blocked = false } = {}) {
  let target = null;
  vm.runInNewContext(introGate, {
    URLSearchParams,
    location: { pathname, search, hash, replace: url => { target = url; } },
    navigator: { userAgent },
    document: { documentElement: { style: {} } },
    sessionStorage: { getItem: () => { if (blocked) throw new Error('blocked'); return seen; } },
  });
  return target;
}

test('the first homepage visit opens the intro', () => {
  assert.equal(visit(), '/intro');
  assert.equal(visit({ search: '?utm_source=poster' }), '/intro');
});

test('the intro stays out of the way of every other visit', () => {
  assert.equal(visit({ seen: 'true' }), null);
  assert.equal(visit({ pathname: '/events' }), null);
  assert.equal(visit({ search: '?event=battle-of-bands' }), null);
  assert.equal(visit({ userAgent: 'Googlebot/2.1' }), null);
  assert.equal(visit({ blocked: true }), null);
});

test('only the intro and admin panel hide the site header', () => {
  assert.equal(hidesSiteChrome('/intro'), true);
  assert.equal(hidesSiteChrome('/admin'), true);
  assert.equal(hidesSiteChrome('/'), false);
});
