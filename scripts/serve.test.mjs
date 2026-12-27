import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { LIMITS } from '../server/problem.js';
import content from '../content.js';

let server;
let origin;
let html;
let css;

before(async () => {
  const cli = fileURLToPath(import.meta.resolve('next/dist/bin/next'));
  server = spawn(process.execPath, [cli, 'start', '--hostname', '127.0.0.1', '--port', '0'], {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '', SHEET_ID: '' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  for await (const line of createInterface({ input: server.stdout })) {
    const address = line.match(/http:\/\/127\.0\.0\.1:\d+/);
    if (address) origin = address[0];
    if (origin && line.includes('Ready')) break;
  }
  assert.ok(origin, 'Next.js production server started');
  const response = await fetch(origin);
  assert.equal(response.status, 200);
  html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const styles = [...html.matchAll(/href="([^"]+\.css(?:\?[^"]*)?)"/g)];
  css = (await Promise.all(styles.map(async ([, href]) => (await fetch(new URL(href, origin))).text()))).join(' ');
}, { timeout: 15000 });

after(() => server?.kill());

test('the initial HTML includes portfolio content and responds to the stats query', async () => {
  for (const item of [...content.projects, ...content.openSource]) {
    assert.ok(html.includes(item.name || item.repoTitle));
  }
  assert.ok(html.includes(content.email));
  assert.match(html, /data-stats-placement="art"/);
  const other = await fetch(origin + '/?stats=eyebrow');
  assert.match(await other.text(), /data-stats-placement="eyebrow"/);
});

test('the Opal hero renders the name and contact links before hydration', () => {
  const hero = html.match(/<section class="hero"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(hero);
  assert.match(hero, /<h1 [^>]*id="hero-title"/);
  assert.ok(hero.includes(content.name));
  assert.ok(hero.includes('mailto:' + content.email));
  for (const profile of content.socials.filter(item => item.icon !== 'x')) {
    assert.ok(hero.includes(profile.url));
  }
  assert.match(hero, /aria-controls="opal-contact"/);
  assert.doesNotMatch(hero, /keyboard-purple|desk-shortcuts/);
});

test('Opal keeps the foil on the card without external edge effects', () => {
  const hero = html.match(/<section class="hero"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.match(hero, /class="opal-sheet"/);
  assert.equal(hero.match(/<canvas/g)?.length, 1);
  assert.doesNotMatch(hero, /opal-options|opal-laser|opal-edge|data-edge=/);
});

test('production serves all sticker images referenced by the HTML and CSS', async () => {
  const assets = new Set((html + css).match(/\/assets\/stickers\/[\w./-]+\.webp/g));
  assert.ok(assets.has('/assets/stickers/voxel-cat/bust.webp'));
  assert.ok(assets.has('/assets/stickers/voxel-cat/peek.webp'));
  for (const path of assets) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('content-type'), 'image/webp', path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
});

test('the production route validates input and rejects unsupported methods', async () => {
  const send = (path, body) => fetch(`${origin}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  const invalid = await send('/api/problem', { contact: '@asha' });
  assert.equal(invalid.status, 422);
  assert.deepEqual(await invalid.json(), { error: 'invalid', fields: ['problem'] });

  assert.equal((await fetch(origin + '/api/problem')).status, 405);
});

test('the form on the page asks for exactly what the function accepts', async () => {
  const form = html.match(/<form[^>]*id="problem-form"[\s\S]*?<\/form>/)?.[0];
  assert.ok(form, 'the page has a problem form');
  const disclosure = html.match(/<details([^>]*id="problem"[^>]*)>(.*?)<\/details>/s);
  assert.ok(disclosure, 'the form is collapsible');
  assert.doesNotMatch(disclosure[1], /\bopen\b/);
  assert.match(disclosure[2], /<summary[^>]*>.*Have a problem\?.*<\/summary>/s);
  assert.ok(disclosure[2].includes(form));
  const fields = [...form.matchAll(/<(?:input|textarea)\b[^>]*>/g)].map(([tag]) => ({
    name: tag.match(/\bname="([^"]+)"/)?.[1],
    limit: Number(tag.match(/\bmaxlength="(\d+)"/i)?.[1]),
    required: /\srequired\b/.test(tag)
  }));
  const visible = fields.filter(field => field.name !== 'website');
  assert.deepEqual(Object.fromEntries(visible.map(field => [field.name, field.limit])), { ...LIMITS });
  assert.deepEqual(visible.filter(field => field.required).map(field => field.name).sort(), ['contact', 'problem']);
  assert.ok(fields.some(field => field.name === 'website'), 'the honeypot is present');
});

test('production CSS keeps the standard backdrop filter on all eight blur layers', () => {
  const layers = css.match(/\.bottom-blur\s*>\s*span:(?:first-child|nth-child\(\d+\))\s*\{[^}]*\}/g) ?? [];
  assert.equal(layers.length, 8);
  for (const layer of layers) {
    assert.match(layer, /[{;]\s*backdrop-filter:\s*blur\(/);
  }
});
