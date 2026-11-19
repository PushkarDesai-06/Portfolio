import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { basename, dirname, extname, join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.isFile() && /\.(html|css|js)$/.test(entry.name)) {
    await cp(join(root, entry.name), join(output, entry.name));
  }
}
const archivedStickers = new Set(['tablet.webp', 'keyboard.webp', 'controller.webp', 'coffee.webp']);
await cp(join(root, 'assets'), join(output, 'assets'), {
  recursive: true,
  filter(path) {
    if (basename(dirname(path)) !== 'stickers') return true;
    return extname(path) === '.webp' && !archivedStickers.has(basename(path));
  }
});
process.stdout.write('Static portfolio built in dist/\n');
