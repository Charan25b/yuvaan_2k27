import assert from 'node:assert/strict';
import { test } from 'node:test';
import { visitorEmailKey, visitorKey } from '../dist/lib/visitor.js';

const request = (headers, email) => ({ ip: '10.0.0.1', body: { email }, get: name => headers[name] });

test('only the website may name the visitor, and limits are per account', t => {
  process.env.SITE_PROXY_SECRET = 'shared';
  t.after(() => { delete process.env.SITE_PROXY_SECRET; });
  assert.equal(visitorKey(request({ 'X-Yuvaan-Proxy': 'shared', 'X-Yuvaan-Visitor': '1.2.3.4' })), '1.2.3.4');
  assert.equal(visitorKey(request({ 'X-Yuvaan-Proxy': 'guess', 'X-Yuvaan-Visitor': '1.2.3.4' })), '10.0.0.1');
  assert.equal(visitorKey(request({ 'X-Yuvaan-Visitor': '1.2.3.4' })), '10.0.0.1');
  assert.notEqual(visitorEmailKey(request({}, 'a@example.test')), visitorEmailKey(request({}, 'b@example.test')));
  assert.equal(visitorEmailKey(request({}, ' A@example.test ')), visitorEmailKey(request({}, 'a@example.test')));
});
