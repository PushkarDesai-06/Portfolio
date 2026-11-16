import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../tactile-button.js', import.meta.url), 'utf8');

function setup({ suspended = false, supported = true } = {}) {
  function target() {
    const listeners = new Map();
    return {
      addEventListener(type, listener) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(listener);
      },
      emit(type, properties = {}) {
        const event = { detail: 0, preventDefault() { this.defaultPrevented = true; }, ...properties };
        for (const listener of listeners.get(type) || []) listener(event);
        return event;
      }
    };
  }
  const button = target();
  const classes = new Set();
  button.classList = { add: name => classes.add(name), remove: name => classes.delete(name) };
  button.setPointerCapture = () => {};
  const feedback = { textContent: '' };
  const document = { ...target(), hidden: false, querySelector: selector => selector === '.spring-button' ? button : feedback };
  const window = target();
  const timers = new Map();
  const contexts = [];
  let timerId = 0;
  let finishResume;

  class AudioContext {
    constructor() {
      this.state = suspended ? 'suspended' : 'running';
      this.currentTime = 0;
      this.sampleRate = 48000;
      this.destination = {};
      this.sources = [];
      contexts.push(this);
    }
    createBuffer(channels, length, sampleRate) {
      const data = new Float32Array(length);
      return { duration: length / sampleRate, getChannelData: () => data };
    }
    createBufferSource() {
      const node = {
        connect() {}, disconnect() {},
        start(time) { this.startTime = time; },
        stop(time) { this.stopTime = time; }
      };
      this.sources.push(node);
      return node;
    }
    resume() {
      return new Promise(resolve => {
        finishResume = () => { this.state = 'running'; resolve(); };
      });
    }
  }
  if (supported) window.AudioContext = AudioContext;
  runInNewContext(source, {
    window, document,
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id)
  });
  const pointer = { button: 0, isPrimary: true, pointerId: 1 };
  return {
    button, window, document, feedback, classes, contexts,
    get audio() { return contexts[0]; },
    resume: async () => { finishResume(); await new Promise(resolve => setImmediate(resolve)); },
    flushTimers: () => { const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach(callback => callback()); },
    down: (properties = {}) => button.emit('pointerdown', { ...pointer, ...properties }),
    up: (properties = {}) => window.emit('pointerup', { ...pointer, ...properties }),
    tap() { this.down(); this.up(); button.emit('click', { detail: 1 }); }
  };
}

function assertSerial(sources) {
  for (let i = 0; i < sources.length; i += 1) {
    const current = sources[i];
    assert.ok(current.stopTime > current.startTime);
    assert.ok(Math.abs(current.stopTime - current.startTime - current.buffer.duration) < 1e-9);
    if (i) assert.ok(current.startTime >= sources[i - 1].stopTime + 0.0039, `Sound ${i} overlaps its predecessor`);
  }
}

test('a held press sounds on down and waits for release', () => {
  const ui = setup();
  ui.down();
  assert.equal(ui.audio.sources.length, 1);
  assert.ok(ui.classes.has('pressed'));
  ui.audio.currentTime = 0.8;
  ui.up();
  ui.button.emit('click', { detail: 1 });
  assert.equal(ui.audio.sources.length, 2);
  assert.equal(ui.audio.sources[1].startTime, 0.8);
  assert.ok(!ui.classes.has('pressed'));
  assert.equal(ui.feedback.textContent, 'A nice little click.');
  assertSerial(ui.audio.sources);
});

test('a quick tap plays two different short sounds in rapid succession', () => {
  const ui = setup();
  ui.tap();
  const [down, up] = ui.audio.sources;
  assert.equal(ui.audio.sources.length, 2);
  assert.notEqual(down.buffer, up.buffer);
  assert.ok(down.buffer.duration > up.buffer.duration);
  assert.ok(up.stopTime - down.startTime < 0.06);
  assertSerial(ui.audio.sources);
  for (const sound of [down, up]) {
    const samples = sound.buffer.getChannelData(0);
    assert.ok(samples[0] === 0);
    assert.ok(samples.at(-1) === 0);
    assert.ok(samples.some(value => Math.abs(value) > 0.001));
    assert.ok(samples.every(value => Number.isFinite(value) && Math.abs(value) < 0.3));
  }
});

test('fifty rapid taps remain fully serialized', () => {
  const ui = setup();
  for (let i = 0; i < 50; i += 1) ui.tap();
  assert.equal(ui.audio.sources.length, 100);
  assertSerial(ui.audio.sources);
  assert.equal(ui.feedback.textContent, '50 satisfying clicks.');
});

test('audio unlocking preserves down/up order across rapid taps', async () => {
  const ui = setup({ suspended: true });
  ui.tap();
  ui.tap();
  assert.equal(ui.contexts.length, 1);
  assert.equal(ui.audio.sources.length, 0);
  await ui.resume();
  assert.equal(ui.audio.sources.length, 4);
  assert.equal(ui.audio.sources[0].buffer, ui.audio.sources[2].buffer);
  assert.equal(ui.audio.sources[1].buffer, ui.audio.sources[3].buffer);
  assertSerial(ui.audio.sources);
});

test('Space and Enter each produce one pair without repeated-key or native-click duplicates', () => {
  const ui = setup();
  ui.button.emit('keydown', { key: ' ' });
  ui.window.emit('keyup', { key: ' ' });
  ui.button.emit('click');
  ui.button.emit('keydown', { key: 'Enter' });
  ui.button.emit('click');
  const repeat = ui.button.emit('keydown', { key: 'Enter', repeat: true });
  assert.ok(repeat.defaultPrevented);
  ui.window.emit('keyup', { key: 'Enter' });
  assert.equal(ui.audio.sources.length, 4);
  assert.equal(ui.feedback.textContent, '2 satisfying clicks.');
  assertSerial(ui.audio.sources);
});

test('cancellation, lost capture and focus loss release a press only once', () => {
  const ui = setup();
  ui.down();
  ui.window.emit('pointercancel', { pointerId: 1 });
  ui.button.emit('lostpointercapture', { pointerId: 1 });
  ui.up();
  ui.button.emit('click', { detail: 1 });
  assert.equal(ui.audio.sources.length, 2);
  ui.down();
  ui.window.emit('blur');
  ui.button.emit('blur');
  ui.document.hidden = true;
  ui.document.emit('visibilitychange');
  assert.equal(ui.audio.sources.length, 4);
  assert.ok(!ui.classes.has('pressed'));
  assertSerial(ui.audio.sources);
});

test('a secondary pointer cannot add sounds or release the primary press', () => {
  const ui = setup();
  ui.down({ button: 2 });
  assert.equal(ui.contexts.length, 0);
  ui.down();
  ui.down({ pointerId: 2, isPrimary: false });
  ui.up({ pointerId: 2 });
  assert.equal(ui.audio.sources.length, 1);
  ui.up();
  assert.equal(ui.audio.sources.length, 2);
  assertSerial(ui.audio.sources);
});

test('assistive or programmatic activation plays a full non-overlapping pair', () => {
  const ui = setup();
  ui.button.emit('click');
  ui.button.emit('click');
  assert.equal(ui.audio.sources.length, 4);
  assert.ok(ui.classes.has('pressed'));
  ui.flushTimers();
  assert.ok(!ui.classes.has('pressed'));
  assertSerial(ui.audio.sources);
});

test('the button remains usable without audio support', () => {
  const ui = setup({ supported: false });
  ui.tap();
  assert.equal(ui.feedback.textContent, 'A nice little click.');
  assert.ok(!ui.classes.has('pressed'));
});
