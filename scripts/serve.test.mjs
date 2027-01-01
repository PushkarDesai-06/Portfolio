import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { LIMITS } from '../server/problem.js';
import content from '../content.js';
import { startServer } from './start-server.mjs';

let server;
let origin;
let html;
let css;

before(async () => {
  server = await startServer();
  origin = server.origin;
  const response = await fetch(origin);
  assert.equal(response.status, 200);
  html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const styles = [...html.matchAll(/href="([^"]+\.css(?:\?[^"]*)?)"/g)];
  css = (await Promise.all(styles.map(async ([, href]) => (await fetch(new URL(href, origin))).text()))).join(' ');
}, { timeout: 15000 });

after(() => server?.stop());

test('the initial HTML includes portfolio content and responds to the stats query', async () => {
  for (const item of [...content.projects, ...content.openSource]) {
    assert.ok(html.includes(item.name || item.repoTitle));
  }
  assert.ok(html.includes(content.email));
  assert.match(html, /data-stats-placement="art"/);
  const other = await fetch(origin + '/?stats=eyebrow');
  assert.match(await other.text(), /data-stats-placement="eyebrow"/);
});

const plainText = markup => markup.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&')
  .replaceAll('&#x27;', "'").replaceAll('&quot;', '"').replace(/\s+/g, ' ').trim();

test('the header names Pushkar once, keeps navigation and leaves the flip card in Contact', () => {
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const opening = html.match(/<div class="site-loader".*?<section class="hero".*?<\/section>/s)?.[0];
  assert.ok(opening);
  assert.equal(plainText(opening).split('Pushkar').length - 1, 1);
  const heading = opening.match(/<h1\b([^>]*)>(.*?)<\/h1>/s);
  assert.equal(plainText(heading[2]), content.name);
  assert.ok(heading[1].includes('aria-label="' + content.name + '"'), 'split letters keep one readable name');
  assert.match(opening, /class="[^"]*\btype-flourish\b/);
  assert.doesNotMatch(opening, /opal-|<img/);
  const contact = html.match(/<section [^>]*id="contact"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(contact);
  assert.match(contact, /id="opal-contact"/);
  assert.equal(html.match(/aria-controls="opal-contact"/g)?.length, 1);
  assert.equal(html.match(/id="opal-contact"/g)?.length, 1);
  const toggle = contact.match(/<button [^>]*aria-controls="opal-contact"[^>]*>/)?.[0];
  const id = toggle?.match(/\bid="([^"]+)"/)?.[1];
  assert.ok(id);
  const hint = contact.match(new RegExp('<label [^>]*for="' + id + '"[^>]*>(.*?)</label>', 's'));
  assert.ok(hint && plainText(hint[1]), 'flip hint labels the card button');
  const nav = html.match(/<nav class="main-nav".*?<\/nav>/s)?.[0];
  for (const section of ['work', 'open-source', 'activity', 'about', 'contact']) {
    assert.ok(nav.includes('href="#' + section + '"') && html.includes('id="' + section + '"'), section);
  }
});

test('the retired header designs are gone', async () => {
  assert.doesNotMatch(html + css, /desk-scene|hero-question|data-header/);
  const response = await fetch(origin + '/?header=modern');
  assert.doesNotMatch(await response.text(), /desk-scene/);
});

test('content waits for its entrance only after the script asks it to', () => {
  assert.doesNotMatch(html, /awaits-(?:view|arrival)/);
});

test('closed open source rows describe the work and count the listed pull requests', () => {
  const rows = [...html.matchAll(/<button [^>]*aria-controls="oss-details-\d+"[^>]*>(.*?)<\/button>/gs)];
  assert.equal(rows.length, content.openSource.length);
  for (const [i, project] of content.openSource.entries()) {
    const row = rows[i][0];
    const description = row.match(/aria-describedby="([^"]+)"/)?.[1];
    assert.ok(description);
    const preview = row.match(new RegExp('<span [^>]*id="' + description + '"[^>]*>(.*?)</span>', 's'));
    assert.ok(preview && project.preview);
    assert.equal(plainText(preview[1]), project.preview);
    const counts = ['merged', 'open'].flatMap(state => {
      const count = project.pulls.filter(pull => pull.state === state).length;
      return count ? [count + ' ' + state] : [];
    });
    assert.deepEqual(plainText(row).match(/\d+ (?:merged|open)/g), counts, project.repoTitle);
  }
});

test('the project index leads with three featured case studies and starts fully collapsed', () => {
  const rows = [...html.matchAll(/<button ([^>]*aria-controls="project-details-([^"]+)"[^>]*)>(.*?)<\/button>/gs)];
  assert.deepEqual(rows.map(([, , id]) => id), content.projects.map(project => project.id));
  assert.deepEqual(rows.slice(0, 3).map(([, , id]) => id), ['kreo-linux', 'typeahead', 'learnpath']);
  for (const [index, [, attrs, id, heading]] of rows.entries()) {
    assert.equal(attrs.includes('project-featured'), index < 3, id);
    assert.match(attrs, /aria-expanded="false"/);
    assert.ok(html.match(new RegExp('<div [^>]*id="project-details-' + id + '"[^>]*>'))?.[0].includes(' inert'), id);
    if (attrs.includes('project-featured')) assert.match(heading, /Read the case study/);
  }
  assert.match(rows[0][3], /Linux/);
  assert.match(rows[0][3], /lighting|RGB/);
  assert.equal(html.match(/class="case-study"/g)?.length, 6);
  assert.match(html, /class="letter-signature">~Pushkar :\)/);
  assert.ok(html.includes('href="#site-footer"'));
  assert.ok(html.includes('id="oss-list"'));
});

test('TypeaheadHLD shows local results up front and keeps the method in the panel', () => {
  const heading = html.match(/id="project-name-typeahead"(.*?)<\/button>/s)?.[1];
  const panel = html.match(/id="project-details-typeahead"(.*?)<\/button>/s)?.[1];
  for (const text of ['Local benchmark', '10,000 requests/s', 'p95 0.74 ms', 'p99 1.85 ms']) {
    assert.ok(heading.includes(text), text);
  }
  for (const text of ['i7-13620H', 'load balancer', 'open-loop', '70/20/10', 'median of three runs', '2 Nov 2026']) {
    assert.ok(!heading.includes(text) && panel.includes(text), text);
  }
});

test('Kreo repository counts appear only once', () => {
  const kreo = content.projects.find(project => project.id === 'kreo-linux');
  assert.equal(html.split('data-repo="' + kreo.repo.slug + '"').length - 1, 1);
});

test('Behind the pixels pairs the taking-things-apart heading with the keyboard', () => {
  const about = html.match(/id="about-title"(.*?)<div class="profile-index"/s)?.[1];
  assert.match(about, /<h3>I learn by taking things apart\.<\/h3>/);
  assert.match(about, /id="keyboard-parts"/);
});

test('the introduction renders the name and contact links before hydration', () => {
  const hero = html.match(/<section class="hero"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(hero);
  assert.match(hero, /<h1 [^>]*id="hero-title"/);
  assert.ok(plainText(hero).includes(content.name));
  assert.ok(plainText(hero).includes(content.intro));
  assert.ok(hero.includes('<a href="#work">' + content.introLink + '</a>'));
  assert.ok(hero.includes('mailto:' + content.email));
  for (const profile of content.socials.filter(item => item.icon !== 'x')) {
    assert.ok(hero.includes(profile.url));
  }
  assert.doesNotMatch(hero, /aria-controls="opal-contact"/);
  assert.doesNotMatch(hero, /keyboard-purple|desk-shortcuts/);
});

test('Get in touch shows only the card, with every contact as plain text one click below', () => {
  const contact = html.match(/<section class="contact-section"[^>]*>(.*?)<\/section>/s)?.[1];
  const [details] = contact.match(/<details class="contact-text">.*?<\/details>/s) ?? [];
  assert.ok(details, 'the text version starts closed');
  assert.ok(contact.indexOf(details) > contact.indexOf('class="opal-hint"'), 'it sits below the card');
  const text = plainText(details);
  assert.ok(details.includes('href="mailto:' + content.email + '"') && text.includes(content.email));
  for (const { label, url } of content.socials) {
    assert.ok(details.includes('href="' + url + '"') && text.includes(label), label);
    assert.ok(text.includes(url.replace(/^https:\/\/|\/$/g, '')), url);
  }
  const card = contact.match(/<div class="opal-back".*?<\/div>/s)[0];
  assert.doesNotMatch(contact.replace(details, '').replace(card, ''), /<a /);
  const cardLinks = [...card.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(cardLinks.sort(), ['mailto:' + content.email, ...content.socials.map(({ url }) => url)].sort());
  assert.doesNotMatch(card, /Say hello/i);
  const rows = [...card.matchAll(/<a [^>]*>.*?<\/a>/gs)].map(match => match[0]);
  assert.ok(rows.every(row => /<svg|<img/.test(row)), 'every row has an icon');
  assert.match(plainText(rows[0]), /^Email/, 'the address stays off the card');
  for (const { label, handle, url } of content.socials) {
    const row = rows.find(row => row.includes(url));
    assert.ok(plainText(row).startsWith(handle), handle);
    assert.ok(row.includes('aria-label="' + label + ': ' + handle + '"'), 'the platform is still announced');
  }
});

test('Opal keeps the foil on the card without external edge effects', () => {
  const contact = html.match(/<section class="contact-section"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.match(contact, /class="opal-sheet"/);
  assert.equal(contact.match(/<canvas/g)?.length, 1);
  assert.doesNotMatch(contact, /opal-options|opal-laser|opal-edge|data-edge=/);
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
