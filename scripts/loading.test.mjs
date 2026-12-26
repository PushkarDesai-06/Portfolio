import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../loading.js', import.meta.url), 'utf8');

async function startOpening(start = 5900, getContext) {
  const document = new EventTarget();
  const element = Object.assign(new EventTarget(), {
    classList: { add() {}, remove() {} },
    setAttribute() {}, removeAttribute() {},
    querySelector: () => element,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 8, height: 8 }),
  });
  let overlay;
  let readyCount = 0;
  document.addEventListener('portfolio-ready', () => readyCount++);
  Object.assign(document, {
    documentElement: element,
    querySelector: () => element,
    querySelectorAll: () => [],
    body: { append(canvas) { overlay = canvas; } },
    createElement: () => ({
      setAttribute() {},
      getContext: getContext ?? (() => ({ fillRect() {}, beginPath() {}, arc() {}, fill() {}, clearRect() {} })),
      remove() { overlay = undefined; },
    }),
  });

  let timeout;
  let pendingFrame;
  let frameId = 0;
  runInNewContext(source, {
    document, Event, innerWidth: 16, innerHeight: 16, devicePixelRatio: 1,
    getComputedStyle: () => ({ getPropertyValue: () => '#eee' }),
    matchMedia: () => ({ matches: false }),
    performance: { now: () => start },
    setTimeout(callback, delay) { assert.equal(delay, 6000 - start); timeout = callback; },
    clearTimeout() { timeout = undefined; },
    requestAnimationFrame(callback) { pendingFrame = callback; return ++frameId; },
    cancelAnimationFrame(id) { assert.equal(id, frameId); pendingFrame = undefined; },
  });
  await new Promise(resolve => setImmediate(resolve));
  if (!getContext) {
    assert.ok(overlay);
    pendingFrame(start + 50);
  }

  return {
    expire: () => timeout(),
    reachReveal() {
      pendingFrame(start + 550);
      assert.equal(readyCount, 1);
      assert.ok(overlay);
      assert.equal(timeout, undefined);
    },
    hide() {
      document.hidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    assertFinished() {
      assert.equal(overlay, undefined);
      assert.equal(pendingFrame, undefined);
      assert.equal(timeout, undefined);
      assert.equal(getEventListeners(document, 'visibilitychange').length, 0);
      assert.equal(readyCount, 1);
      assert.equal(element.inert, false);
    },
  };
}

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
