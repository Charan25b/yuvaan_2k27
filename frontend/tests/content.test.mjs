import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { applyEdits, applyValues, swapText, toEdits } from '../lib/content/edits.ts';
import { cleanFields, isSitePath, isWebLink } from '../lib/content/fields.ts';

const defaults = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }];

test('no edits returns the built-in list itself', () => {
  assert.equal(applyEdits(defaults), defaults);
  assert.equal(applyValues(defaults[0]), defaults[0]);
});

test('edits change, hide, add and reorder without touching the built-in list', () => {
  const edits = { order: ['new', 'c', 'a'], items: { a: { title: 'Changed' }, b: null, new: { title: 'New' } } };
  assert.deepEqual(applyEdits(defaults, edits), [{ id: 'new', title: 'New' }, { id: 'c', title: 'C' }, { id: 'a', title: 'Changed' }]);
  assert.equal(defaults[0].title, 'A');
});

test('items missing from a saved order keep their place at the end', () => {
  assert.deepEqual(applyEdits(defaults, { order: ['c'], items: {} }).map((item) => item.id), ['c', 'a', 'b']);
});

test('database rows become edits, and hidden rows never carry their values', () => {
  const row = (collection, id, data, hidden = false) => ({ collection, id, data, hidden, stamp: '' });
  assert.deepEqual(toEdits([row('events', 'x', { title: 'Secret' }, true), row('$order', 'events', ['x'])]), { events: { items: { x: null }, order: ['x'] } });
});

test('text is swapped only on an exact match', () => {
  assert.deepEqual(swapText([{ text: 'Live', id: 1 }, 'Live music'], { Live: 'On stage' }), [{ text: 'On stage', id: 1 }, 'Live music']);
  assert.equal(swapText('constructor', {}), 'constructor');
});

test('field cleaning rejects unsafe links, unknown options and long text', () => {
  const fields = [
    { key: 'name', label: 'Name', kind: 'text', required: true, max: 5 },
    { key: 'link', label: 'Link', kind: 'link' },
    { key: 'day', label: 'Day', kind: 'select', options: [{ value: '1', label: 'One' }] },
    { key: 'emails', label: 'Emails', kind: 'list', each: 'email' },
  ];
  const clean = (values) => cleanFields(fields, { name: 'Ok', ...values });
  assert.deepEqual(clean({ extra: 'x', emails: ['a@b.co', ''] }), { ok: true, values: { name: 'Ok', link: '', day: '', emails: ['a@b.co'] } });
  for (const [values, field] of [[{ name: ' ' }, 'name'], [{ name: 'Too long' }, 'name'], [{ link: 'javascript:alert(1)' }, 'link'], [{ day: '3' }, 'day'], [{ emails: ['nope'] }, 'emails']]) {
    const result = clean(values);
    assert.equal(result.ok, false);
    assert.equal(result.field, field);
  }
});

test('only web links and local picture paths are accepted', () => {
  assert.ok(isWebLink('https://example.org'));
  assert.ok(!isWebLink('data:text/html,x'));
  assert.ok(isSitePath('/media/abc.webp'));
  for (const bad of ['//evil.example/x.png', 'https://evil.example/x.png', '/../secret', '/a"onerror=']) assert.ok(!isSitePath(bad));
});

test('the About text list matches the pages', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/about-copy.mjs', import.meta.url)), '--check']);
});
