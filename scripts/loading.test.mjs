import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../loading.js', import.meta.url), 'utf8');

const webgl = new Proxy(() => {}, { get: () => webgl, apply: () => webgl });

async function startOpening(start = 5900, getContext, width = 16) {
  const document = new EventTarget();
  const classes = new Set();
  let viewportReads = 0;
  const element = Object.assign(new EventTarget(), {
    classList: { add: name => classes.add(name), remove: (...names) => names.forEach(name => classes.delete(name)) },
    setAttribute() {}, removeAttribute() {},
    querySelector: () => element,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 8, height: 8 }),
  });
  Object.defineProperty(element, 'clientWidth', { get() { viewportReads++; return width; } });
  let overlay;
  let fade;
  let readyCount = 0;
  document.addEventListener('portfolio-ready', () => readyCount++);
  const openings = [];
  document.addEventListener('portfolio-opened', () => {
    openings.push({ readyCount, overlay, opening: classes.has('is-opening') });
  });
  Object.assign(document, {
    documentElement: element,
    querySelector: () => element,
    querySelectorAll: () => [],
    body: { append(canvas) { overlay = canvas; } },
    createElement: () => ({
      setAttribute() {},
      animate() {
        fade = { cancel() { this.oncancel?.(); } };
        return fade;
      },
      getContext: getContext ?? (() => webgl),
      remove() { overlay = undefined; },
    }),
  });

  let timeout;
  let pendingFrame;
  let frameId = 0;
  runInNewContext(source, {
    document, Event, innerWidth: width, get innerHeight() { viewportReads++; return 16; }, devicePixelRatio: 1,
    getComputedStyle: () => ({ getPropertyValue: () => '#eee' }),
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
    performance: { now: () => start },
    setTimeout(callback, delay) { assert.equal(delay, 6000 - start); timeout = callback; },
    clearTimeout() { timeout = undefined; },
    requestAnimationFrame(callback) { pendingFrame = callback; return ++frameId; },
    cancelAnimationFrame(id) { assert.equal(id, frameId); pendingFrame = undefined; },
  });
  await new Promise(resolve => setImmediate(resolve));
  let clock = start;
  const advance = (duration, step = 16) => {
    for (const end = clock + duration; clock < end && pendingFrame;) {
      const frame = pendingFrame;
      pendingFrame = undefined;
      frame(clock += step);
    }
  };
  if (!getContext) {
    assert.ok(overlay);
    advance(50);
  }

  return {
    viewportReads,
    expire: () => timeout(),
    advance,
    isRevealed: () => readyCount === 1,
    isPlaying: () => Boolean(pendingFrame),
    reachReveal() {
      advance(640);
      this.assertClearing();
    },
    assertClearing() {
      assert.equal(readyCount, 1);
      assert.ok(overlay);
      assert.equal(classes.has('is-opening'), true);
      assert.equal(openings.length, 0);
      assert.equal(timeout, undefined);
    },
    hide() {
      document.hidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    finishFade() {
      this.assertClearing();
      assert.equal(pendingFrame, undefined);
      assert.equal(classes.has('is-clearing'), true, 'the introduction starts as the dots fade');
      fade.onfinish();
    },
    cancelFade() {
      fade.cancel();
    },
    assertFinished() {
      assert.equal(overlay, undefined);
      assert.equal(pendingFrame, undefined);
      assert.equal(timeout, undefined);
      assert.equal(getEventListeners(document, 'visibilitychange').length, 0);
      assert.equal(classes.has('is-clearing'), false);
      assert.equal(readyCount, 1);
      assert.deepEqual(openings, [{ readyCount: 1, overlay: undefined, opening: false }]);
      assert.equal(element.inert, false);
    },
  };
}

test('laying out more opening dots does not require extra viewport measurements', async () => {
  const narrow = await startOpening(100, undefined, 320);
  const wide = await startOpening(100, undefined, 1440);
  assert.equal(wide.viewportReads, narrow.viewportReads);
  narrow.hide();
  wide.hide();
});

test('the loading deadline stops a partially drawn dot transition', async () => {
  const opening = await startOpening();
  opening.expire();
  opening.assertFinished();
});

test('hiding the tab finishes the opening without another animation frame', async () => {
  const opening = await startOpening();
  opening.hide();
  opening.assertFinished();
});

test('hiding the tab during the reveal removes the remaining dots without firing ready twice', async () => {
  const opening = await startOpening(100);
  opening.reachReveal();
  opening.hide();
  opening.assertFinished();
});

test('the page opens immediately when canvas access throws', async () => {
  const opening = await startOpening(100, () => { throw new Error('Canvas unavailable'); });
  opening.assertFinished();
});

test('a browser without WebGL opens the page immediately', async () => {
  const opening = await startOpening(100, () => null);
  opening.assertFinished();
});

test('a stalled frame does not skip the dots ahead', async () => {
  const opening = await startOpening(100);
  opening.advance(700, 700);
  assert.equal(opening.isRevealed(), false);
  assert.equal(opening.isPlaying(), true);
});

test('the card starts as soon as the dot fade finishes without waiting another frame', async () => {
  const opening = await startOpening(100);
  while (opening.isPlaying()) opening.advance(16);
  opening.finishFade();
  opening.assertFinished();
});

test('hiding the tab mid-fade clears the dots before releasing the card', async () => {
  const opening = await startOpening(100);
  opening.reachReveal();
  opening.advance(1000, 200);
  opening.assertClearing();
  while (opening.isPlaying()) opening.advance(16);
  opening.assertClearing();
  opening.hide();
  opening.assertFinished();
});

test('cancelling the dot fade releases the card exactly once', async () => {
  const opening = await startOpening(100);
  while (opening.isPlaying()) opening.advance(16);
  opening.cancelFade();
  opening.assertFinished();
});
