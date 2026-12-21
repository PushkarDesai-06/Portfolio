import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { injectSiteUrl } from './site-url.mjs';
import { POST as handleProblem } from '../api/problem.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8' };

async function runProblemFunction(request, response) {
  const result = await handleProblem(new Request('http://localhost/api/problem', {
    method: 'POST',
    headers: request.headers,
    body: Readable.toWeb(request),
    duplex: 'half'
  }));
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(await result.text());
}

const server = createServer(async (request, response) => {
  try {
    if (request.method === 'POST' && request.url === '/api/problem') {
      await runProblemFunction(request, response);
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname.split('/').some(segment => segment.startsWith('.'))) {
      response.writeHead(404).end('Not found');
      return;
    }
    const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!file.startsWith(root.endsWith(sep) ? root : `${root}${sep}`) || !(await stat(file)).isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    const contents = await readFile(file);
    const body = ['.html', '.txt', '.xml'].includes(extname(file)) ? injectSiteUrl(contents.toString('utf8')) : contents;
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});
server.listen(port, host, () => process.stdout.write(`Workbench: http://${host}:${server.address().port}\n`));
