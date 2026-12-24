import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveSiteUrl } from '../lib/siteUrl.ts';

test('the public address follows the host, and SITE_URL wins', () => {
  assert.equal(resolveSiteUrl({}), 'https://yuvaan2k27.netlify.app');
  assert.equal(resolveSiteUrl({ URL: 'https://a.netlify.app' }), 'https://a.netlify.app');
  assert.equal(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'yuvaan.vercel.app' }), 'https://yuvaan.vercel.app');
  assert.equal(resolveSiteUrl({ RENDER_EXTERNAL_URL: 'https://yuvaan.onrender.com' }), 'https://yuvaan.onrender.com');
  assert.equal(resolveSiteUrl({ SITE_URL: 'https://yuvaan.example/', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }), 'https://yuvaan.example');
  assert.equal(resolveSiteUrl({ URL: '/local' }), 'https://yuvaan2k27.netlify.app');
});
