import assert from 'node:assert/strict';
import { test } from 'node:test';
import { takesRegistrations, toBackendEvent, toCsv } from '../lib/registration.ts';

test('only open events take registrations', () => {
  assert.equal(takesRegistrations({ registrationStatus: 'Open' }), true);
  assert.equal(takesRegistrations({ registrationStatus: 'Closing Soon' }), true);
  assert.equal(takesRegistrations({ registrationStatus: 'Invite Only' }), false);
  assert.equal(takesRegistrations({}), false);
});

test('an event is sent with its day number and no empty venue', () => {
  const sent = toBackendEvent({ id: 'dance', slug: 'dance', title: 'Dance', category: 'Stage', shortDescription: 'Dance.', day: 'Day 2', venue: '' });
  assert.deepEqual(sent, { slug: 'dance', title: 'Dance', description: 'Dance.', venue: undefined, day: 2 });
});

test('the download quotes text and disarms formulas', () => {
  const csv = toCsv([{ id: '1', slug: 'dance', event: 'Dance', name: '=1+1', email: 'a"b@example.test', at: 'now' }]);
  assert.equal(csv.split('\r\n')[1], `"Dance","'=1+1","a""b@example.test","now"`);
});
