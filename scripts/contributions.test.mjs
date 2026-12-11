import test from 'node:test';
import assert from 'node:assert/strict';
import { parseContributionCalendar } from './contributions.mjs';

function calendarMarkup(counts, start = '2025-12-07') {
  const first = new Date(`${start}T00:00:00Z`);
  return counts.map((count, index) => {
    const date = new Date(first);
    date.setUTCDate(first.getUTCDate() + index);
    const id = `contribution-day-component-${index % 7}-${Math.floor(index / 7)}`;
    const label = count ? `${count.toLocaleString('en-US')} contribution${count === 1 ? '' : 's'} on a day.` : 'No contributions on a day.';
    return `<td tabindex="0" data-date="${date.toISOString().slice(0, 10)}" id="${id}" data-level="1" class="ContributionCalendar-day"></td>`
      + `<tool-tip id="tooltip-${index}" for="${id}" popover="manual" class="sr-only">${label}</tool-tip>`;
  }).reverse().join('\n');
}

test('reads daily counts in date order from the public calendar', () => {
  const counts = Array.from({ length: 371 }, (_, index) => index % 5 === 0 ? 0 : index % 13);
  counts[200] = 1204;
  assert.deepEqual(parseContributionCalendar(calendarMarkup(counts)), { start: '2025-12-07', counts });
});

test('rejects markup it cannot recognise instead of saving an empty year', () => {
  assert.throws(() => parseContributionCalendar('<html><body>Rate limited</body></html>'), /Unexpected contribution calendar markup/);
});

test('rejects a calendar with a missing day so later counts never shift', () => {
  const counts = Array.from({ length: 371 }, (_, index) => index % 4);
  const markup = calendarMarkup(counts).split('\n').filter((_, index) => index !== 100).join('\n');
  assert.throws(() => parseContributionCalendar(markup), /Unexpected contribution calendar markup/);
});
