import assert from 'node:assert/strict';
import test from 'node:test';
import initOpalCard from '../opal-card.js';

function setupCard(t, { mobile = true, reduced = false, webAnimations = true } = {}) {
  const draws = t.mock.fn();
  const gl = new Proxy({ drawArrays: draws }, { get: (target, key) => target[key] ?? (() => true) });
  const canvas = Object.assign(new EventTarget(), { width: 1260, height: 700, getContext: () => gl });
  const animations = new Map();
  const elements = new Map();
  const classes = new Set();
  const element = selector => Object.assign(new EventTarget(), {
    clientWidth: 310,
    style: {},
    classList: {
      toggle(name) {
        if (classes.delete(name)) return false;
        classes.add(name);
        return true;
      },
    },
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; },
    getBoundingClientRect: () => ({ bottom: 300 }),
    querySelector(name) {
      if (!elements.has(name)) elements.set(name, name === '.opal-foil' ? canvas : element(name));
      return elements.get(name);
    },
    querySelectorAll(name) { return [this.querySelector(name)]; },
    animate(keyframes, options) {
      const animation = { keyframes, options, finish() {} };
      animations.set(selector, animation);
      return animation;
    },
  });
  const stage = element('.opal');
  const browser = {
    document: Object.assign(new EventTarget(), {
      documentElement: { dataset: {}, classList: { contains: () => false } },
      querySelector: () => stage,
    }),
    matchMedia: () => Object.assign(new EventTarget(), { matches: reduced }),
    MutationObserver: class { observe() {} },
    devicePixelRatio: 3,
    requestAnimationFrame: t.mock.fn(),
  };
  Object.assign(globalThis, browser);
  t.after(() => { for (const key of Object.keys(browser)) delete globalThis[key]; });

  const tilt = stage.querySelector('.opal-tilt');
  if (!webAnimations) tilt.animate = undefined;
  const startEntry = initOpalCard(mobile);
  assert.equal(animations.size, 0);
  assert.equal(draws.mock.callCount(), 1);
  assert.notEqual(tilt.style.visibility, 'visible');
  assert.equal(tilt.style.transform, undefined);
  const entry = startEntry();
  const card = elements.get('.opal-card');
  const touch = (type, clientX, clientY = 100) => card.dispatchEvent(Object.assign(new Event(type), {
    pointerType: 'touch', pointerId: 1, isPrimary: true, clientX, clientY,
  }));
  return { entry, animations, canvas, draws, browser, card, touch,
    button: elements.get('.opal-toggle'), contact: elements.get('.opal-back') };
}

test('the phone card stays hidden during the dots and enters from the left without a delay', t => {
  const { entry, animations } = setupCard(t);
  const startX = entry.keyframes[0].transform.match(/^translate3d\((-?[\d.]+)%/);
  assert.ok(Number(startX[1]) < -100);
  assert.deepEqual(animations.get('.opal-metal').keyframes.map(frame => frame.opacity), [0, 1]);
  assert.equal(animations.get('.opal-front svg').options.delay ?? 0, 0);
  assert.equal(animations.get('.opal-glint').options.delay ?? 0, 0);
  assert.equal(entry.options.delay ?? 0, 0);
});

test('desktop layers the entrance on top of pointer tilt and animates individual lines', t => {
  const { entry, animations, canvas, browser } = setupCard(t, { mobile: false });
  assert.equal(entry.options.composite, 'add');
  assert.ok(animations.has('.opal-front text'));
  assert.equal(animations.has('.opal-glint'), false);
  assert.equal(canvas.width, 1260);
  assert.equal(browser.requestAnimationFrame.mock.callCount(), 1);
  entry.onfinish();
});

test('without Web Animations the card still flips on tap', t => {
  const { animations, button } = setupCard(t, { webAnimations: false });
  assert.equal(animations.size, 0);
  button.dispatchEvent(new Event('click'));
  assert.equal(button['aria-expanded'], 'true');
});

test('cancelling the desktop entrance restores the slot cutouts', t => {
  const { entry, card } = setupCard(t, { mobile: false });
  const slot = card.querySelector('#opal-slots rect');
  assert.ok(slot.transform);
  entry.playState = 'idle';
  entry.finish = t.mock.fn();
  entry.oncancel();
  assert.equal(slot.transform, undefined);
  assert.equal(entry.finish.mock.callCount(), 0);
});

test('phone entry paints the foil once and lets the browser animate the card', t => {
  const { entry, animations, canvas, draws, browser } = setupCard(t);
  const tilt = animations.get('.opal-tilt');
  assert.equal(tilt.options.composite ?? 'replace', 'replace');
  assert.equal(entry, tilt);
  assert.ok(tilt.keyframes.every(frame => frame.transform));
  assert.ok(animations.has('.opal-glint'));
  tilt.onfinish();
  assert.equal(canvas.width, 620);
  assert.equal(draws.mock.callCount(), 1);
  assert.equal(browser.requestAnimationFrame.mock.callCount(), 0);
});

test('swiping turns either face in the finger direction, including repeated swipes', t => {
  const { card, button, contact, touch, entry } = setupCard(t);
  entry.onfinish();
  for (const [distance, angle] of [[-100, -180], [-100, -360], [100, -180], [100, 0]]) {
    touch('pointerdown', 150);
    touch('pointermove', 150 + distance);
    touch('pointerup', 150 + distance);
    assert.equal(card.style.transform, `rotateY(${angle}deg)`);
    assert.equal(button['aria-expanded'], String(angle === -180));
    assert.equal(contact.inert, angle !== -180);
  }
  const click = Object.assign(new Event('click', { cancelable: true }), { detail: 1 });
  card.dispatchEvent(click);
  assert.ok(click.defaultPrevented);
});

test('short drags, scrolling and cancelled swipes leave the front available to tap', t => {
  const { card, touch, button, entry } = setupCard(t);
  entry.onfinish();
  for (const [x, y, end] of [[166, 100, 'pointerup'], [200, 190, 'pointerup'], [240, 100, 'pointercancel']]) {
    touch('pointerdown', 150);
    touch('pointermove', x, y);
    touch(end, x, y);
    assert.equal(card.style.transform, 'rotateY(0deg)');
  }
  touch('pointerdown', 150);
  touch('pointerup', 150);
  button.dispatchEvent(new Event('click'));
  assert.equal(button['aria-expanded'], 'true');
});

test('reduced motion skips the fade and turn but still accepts a swipe', t => {
  const { card, touch, button, animations } = setupCard(t, { reduced: true });
  assert.equal(animations.size, 0);
  touch('pointerdown', 80);
  touch('pointermove', 210);
  assert.equal(card.style.transform, undefined);
  touch('pointerup', 210);
  assert.equal(button['aria-expanded'], 'true');
});
