import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { basename, dirname, extname, join } from 'node:path';
import { transform } from 'esbuild';
import { injectSiteUrl, siteUrl } from './site-url.mjs';
import { writeContributions } from './contributions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  if (/\.(html|txt|xml)$/.test(entry.name)) {
    const text = await readFile(join(root, entry.name), 'utf8');
    await writeFile(join(output, entry.name), injectSiteUrl(text));
  } else if (entry.name.endsWith('.js')) {
    const source = await readFile(join(root, entry.name), 'utf8');
    const { code } = await transform(source, { minify: true, target: 'es2020', legalComments: 'none' });
    await writeFile(join(output, entry.name), code);
  } else if (entry.name.endsWith('.css')) {
    await cp(join(root, entry.name), join(output, entry.name));
  }
}
const archivedStickers = new Set(['tablet.webp', 'keyboard.webp', 'controller.webp', 'coffee.webp', ...['tablet', 'controller', 'coffee'].flatMap(name => [`${name}-purple.webp`, `${name}-purple-small.webp`])]);
await cp(join(root, 'assets'), join(output, 'assets'), {
  recursive: true,
  filter(path) {
    if (basename(dirname(path)) !== 'stickers') return true;
    return extname(path) === '.webp' && !archivedStickers.has(basename(path));
  }
});
try {
  await writeContributions(join(output, 'assets', 'github-contributions.json'));
} catch (error) {
  process.stderr.write(`Kept the saved GitHub contributions snapshot: ${error.message}\n`);
}
process.stdout.write(`Static portfolio built in dist/ for ${siteUrl()}\n`);
