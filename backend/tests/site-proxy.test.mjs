import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromSite } from '../dist/modules/site/site.middleware.js';

test('site routes need the shared secret', t => {
  const before = { ...process.env };
  t.after(() => {
    for (const key of ['SITE_PROXY_SECRET', 'NODE_ENV']) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  });
  process.env.SITE_PROXY_SECRET = 'shared';
  assert.equal(fromSite('shared'), true);
  assert.equal(fromSite('guess'), false);
  assert.equal(fromSite(undefined), false);
  delete process.env.SITE_PROXY_SECRET;
  process.env.NODE_ENV = 'production';
  assert.equal(fromSite(undefined), false);
  process.env.NODE_ENV = 'development';
  assert.equal(fromSite(undefined), true);
});
