import test from 'node:test';
import assert from 'node:assert/strict';
import { injectSiteUrl, siteUrl } from './site-url.mjs';

test('SITE_URL wins over the Vercel production domain', () => {
  assert.equal(siteUrl({ SITE_URL: 'https://example.dev/', VERCEL_PROJECT_PRODUCTION_URL: 'other.vercel.app' }), 'https://example.dev');
});

test('Vercel production domain is used when SITE_URL is unset', () => {
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'pushkars-portfolio.vercel.app' }), 'https://pushkars-portfolio.vercel.app');
});

test('falls back to the deployed site without any environment', () => {
  assert.equal(siteUrl({}), 'https://pushkars-portfolio.vercel.app');
});

test('every placeholder in the page is replaced', () => {
  const html = '<link href="%SITE_URL%/"><meta content="%SITE_URL%/assets/og-image.jpg">';
  assert.equal(injectSiteUrl(html, 'https://example.dev'), '<link href="https://example.dev/"><meta content="https://example.dev/assets/og-image.jpg">');
});
