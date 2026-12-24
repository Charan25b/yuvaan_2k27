import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clientAddress } from '../lib/clientAddress.ts';

const headers = (values) => (name) => values[name] ?? null;

test('visitor limits ignore headers that belong to another host', () => {
  const sent = headers({ 'x-nf-client-connection-ip': 'fake', 'x-real-ip': '1.1.1.1', 'cf-connecting-ip': '2.2.2.2', 'x-forwarded-for': '3.3.3.3, 10.0.0.1' });
  assert.equal(clientAddress(sent, { VERCEL: '1' }), '1.1.1.1');
  assert.equal(clientAddress(sent, { RENDER: 'true' }), '2.2.2.2');
  assert.equal(clientAddress(headers({ 'x-forwarded-for': '3.3.3.3, 10.0.0.1' }), {}), '3.3.3.3');
  assert.equal(clientAddress(headers({}), {}), 'local');
});
