import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const githubUser = 'PushkarDesai-06';
export const snapshotPath = fileURLToPath(new URL('../public/assets/github-contributions.json', import.meta.url));

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

export function parseContributionCalendar(html) {
  const dateByCell = new Map();
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    dateByCell.set(attribute(tag, 'id'), attribute(tag, 'data-date'));
  }
  const countByDate = new Map();
  for (const [, cell, label] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = dateByCell.get(cell);
    if (!date) continue;
    countByDate.set(date, label.startsWith('No contributions') ? 0 : Number.parseInt(label.replace(/,/g, ''), 10));
  }
  const dates = [...countByDate.keys()].sort();
  const DAY = 86400000;
  const consecutive = dates.every((date, index) => index === 0 || Date.parse(date) - Date.parse(dates[index - 1]) === DAY);
  if (dates.length < 300 || !consecutive || dates.some(date => !Number.isInteger(countByDate.get(date)))) {
    throw new Error(`Unexpected contribution calendar markup (${dates.length} days parsed)`);
  }
  return { start: dates[0], counts: dates.map(date => countByDate.get(date)) };
}

export async function fetchContributions(user = githubUser) {
  const response = await fetch(`https://github.com/users/${user}/contributions`, {
    headers: { Accept: 'text/html', 'User-Agent': 'static-portfolio-build' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return { user, fetchedAt: new Date().toISOString(), ...parseContributionCalendar(await response.text()) };
}

export async function writeContributions(path = snapshotPath) {
  const snapshot = await fetchContributions();
  await writeFile(path, `${JSON.stringify(snapshot)}\n`);
  return snapshot;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--deploy') && !process.env.VERCEL) process.exit(0);
  const snapshot = await writeContributions().catch(error => {
    if (!process.argv.includes('--deploy')) throw error;
    console.warn('Keeping the saved GitHub contributions snapshot.', error.message);
  });
  if (!snapshot) process.exit(0);
  const { counts, start } = snapshot;
  process.stdout.write(`Saved ${counts.length} days from ${start}, ${counts.reduce((a, b) => a + b, 0)} contributions\n`);
}
