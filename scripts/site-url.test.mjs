import test from 'node:test';
import assert from 'node:assert/strict';
import { siteUrl } from './site-url.mjs';

test('SITE_URL overrides the canonical domain', () => {
  assert.equal(siteUrl({ SITE_URL: 'https://example.dev/' }), 'https://example.dev');
});

test('Vercel deployment domains never replace the canonical domain', () => {
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'pushkars-portfolio.vercel.app', VERCEL_URL: 'preview-abc.vercel.app' }), 'https://pushkardesai.com');
});

test('falls back to the canonical domain without any environment', () => {
  assert.equal(siteUrl({}), 'https://pushkardesai.com');
});
