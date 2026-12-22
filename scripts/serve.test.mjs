import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

async function startServer(context) {
  const { GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, SHEET_ID, ...env } = process.env;
  const script = fileURLToPath(new URL('./serve.mjs', import.meta.url));
  const server = spawn(process.execPath, [script], { env: { ...env, PORT: '0', HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'ignore'] });
  context.after(() => server.kill());
  for await (const line of createInterface({ input: server.stdout })) {
    const origin = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (origin) return origin;
  }
  throw new Error('The dev server stopped before printing its address');
}

test('the dev server runs the problem function and stays read-only elsewhere', { timeout: 10_000 }, async context => {
  const origin = await startServer(context);
  const send = (path, body) => fetch(`${origin}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  const invalid = await send('/api/problem', { contact: '@asha' });
  assert.equal(invalid.status, 422);
  assert.deepEqual(await invalid.json(), { error: 'invalid', fields: ['problem'] });

  const unsaved = await send('/api/problem', { contact: '@asha', problem: 'Help' });
  assert.equal(unsaved.status, 502, 'without credentials a real submission reports failure');
  assert.deepEqual(await unsaved.json(), { error: 'not_saved' });

  assert.equal((await send('/index.html', {})).status, 405);
  assert.equal((await fetch(`${origin}/`)).status, 200);
});
