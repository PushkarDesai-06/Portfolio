import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export async function startServer(env = {}) {
  const cli = fileURLToPath(import.meta.resolve('next/dist/bin/next'));
  const server = spawn(process.execPath, [cli, 'start', '--hostname', '127.0.0.1', '--port', '0'], {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', BLOG_DRAFTS: '', GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '', SHEET_ID: '', ...env },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  let origin;
  for await (const line of createInterface({ input: server.stdout })) {
    const address = line.match(/http:\/\/127\.0\.0\.1:\d+/);
    if (address) origin = address[0];
    if (origin && line.includes('Ready')) break;
  }
  assert.ok(origin, 'Next.js production server started');
  return { origin, stop: () => server.kill() };
}
