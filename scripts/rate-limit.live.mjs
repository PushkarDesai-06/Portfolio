// Runs against the deployed site, because the limit is a Vercel Firewall rule and not code in this repo.
// Every request is an empty form, which is rejected before anything is saved.
// Uses up this connection's allowance, so the form refuses real answers from here for up to five minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siteUrl } from './site-url.mjs';

const LIMIT = 10;
const REACHED_THE_FORM = 422;
const REFUSED = 429;
const site = siteUrl();

const sendEmptyForm = (path = '/api/problem', headers = {}) => fetch(`${site}${path}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...headers },
  body: '{}',
  signal: AbortSignal.timeout(10_000)
});

test(`refuses a connection after at most ${LIMIT} requests`, async context => {
  const statuses = [];
  while (statuses.length <= LIMIT && statuses.at(-1) !== REFUSED) statuses.push((await sendEmptyForm()).status);
  context.diagnostic(`answers from ${site}: ${statuses.join(' ')}`);

  if (statuses[0] === REFUSED) context.diagnostic('The allowance was already used up. Wait five minutes to see requests get through first.');
  assert.equal(statuses.pop(), REFUSED, `request ${LIMIT + 1} should be refused`);
  assert.ok(statuses.every(status => status === REACHED_THE_FORM), 'requests under the limit should reach the form');
});

for (const path of ['/api/problem/', '/api/problem.js', '/api/problem?again=1', '/api/%70roblem', '/%61pi/problem']) {
  test(`still refuses at ${path}`, async () => {
    assert.equal((await sendEmptyForm(path)).status, REFUSED);
  });
}

test('still refuses when the request claims another IP address', async () => {
  const claimed = '203.0.113.7';
  const response = await sendEmptyForm('/api/problem', { 'X-Forwarded-For': claimed, 'X-Real-IP': claimed, 'X-Vercel-Forwarded-For': claimed, Forwarded: `for=${claimed}` });
  assert.equal(response.status, REFUSED);
});

test('a refusal gives the form nothing it could mistake for success', async () => {
  const response = await sendEmptyForm();
  const body = await response.json();
  assert.equal(response.ok, false);
  assert.equal(body.ok, undefined);
  assert.equal(body.fields, undefined);
});

test('the rest of the site stays open', async () => {
  for (const path of ['/', '/assets/favicon.svg', '/assets/stickers/voxel-cat/face.webp']) {
    assert.equal((await fetch(`${site}${path}`, { signal: AbortSignal.timeout(10_000) })).status, 200, path);
  }
});
