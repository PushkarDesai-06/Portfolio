import assert from 'node:assert/strict';
import test from 'node:test';
import { nextHeader } from '../header-reveal.js';

const HEIGHT = 72;
const scrollThrough = (positions, start = { tucked: false, turnedAt: 0 }, rearranging = false) =>
  positions.reduce((header, y) => nextHeader(header, { y, height: HEIGHT, rearranging }), start).tucked;

test('the top bar stays while the page is still at the top', () => {
  assert.equal(scrollThrough([10, 40, HEIGHT]), false);
});

test('scrolling down hides the top bar and scrolling up brings it back', () => {
  assert.equal(scrollThrough([40, 120, 400]), true);
  assert.equal(scrollThrough([40, 120, 400, 380]), false);
  assert.equal(scrollThrough([40, 120, 400, 380, 420]), true);
});

test('slow scrolling adds up, and a tiny wobble changes nothing', () => {
  assert.equal(scrollThrough([400, 398, 396, 394, 392, 390]), false);
  assert.equal(scrollThrough([400, 397, 400, 397, 400]), true);
});

test('reaching the top always shows the top bar', () => {
  assert.equal(scrollThrough([400, 0]), false);
  assert.equal(scrollThrough([74, 71], { tucked: true, turnedAt: 74 }), false);
});

test('the page moving itself to an opened project keeps the top bar out of the way', () => {
  assert.equal(scrollThrough([900, 700, 500], { tucked: false, turnedAt: 1000 }, true), true);
  assert.equal(scrollThrough([1000], { tucked: false, turnedAt: 1000 }, true), false);
});
