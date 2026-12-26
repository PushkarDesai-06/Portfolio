import test from 'node:test';
import assert from 'node:assert/strict';
import bindProblemForm from '../problem-form.js';

test('the form sends JSON without decorative scripts and cleans up on remount', async t => {
  const answers = { name: '', contact: '@asha', problem: 'Help', website: '' };
  const label = { textContent: 'Send' };
  const submit = { setAttribute() {}, querySelector: () => label };
  const status = { dataset: {}, replaceChildren() {} };
  const form = Object.assign(new EventTarget(), {
    action: '/api/problem',
    elements: Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, { value }])),
    querySelector: () => submit,
    querySelectorAll: () => [],
    reset() {},
  });
  globalThis.document = { querySelector: selector => selector === '#problem-form' ? form : status };
  t.after(() => { delete globalThis.document; });
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }));
  const unbind = bindProblemForm();
  unbind();
  const cleanup = bindProblemForm();
  t.after(cleanup);

  const event = new Event('submit', { cancelable: true });
  form.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  assert.equal(send.mock.callCount(), 1);
  const [url, request] = send.mock.calls[0].arguments;
  assert.equal(url, form.action);
  assert.equal(request.method, 'POST');
  assert.equal(request.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(request.body), answers);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(status.dataset.tone, 'sent');
});
