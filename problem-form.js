export default function bindProblemForm() {
  const form = document.querySelector('#problem-form');
  const status = document.querySelector('#problem-status');
  const submit = form.querySelector('[type=submit]');
  const label = submit.querySelector('.send-label');
  const restingLabel = label.textContent;
  const TIMEOUT_MS = 20000;
  const complaints = {
    name: 'That name is a bit long. Could you shorten it?',
    contact: 'I need somewhere to write back to.',
    problem: 'Tell me a little about the problem first.'
  };
  let sending = false;

  function setSending(value) {
    sending = value;
    submit.setAttribute('aria-disabled', String(value));
    label.textContent = value ? 'Sending…' : restingLabel;
  }

  function show(tone, ...message) {
    status.dataset.tone = tone;
    status.replaceChildren(...message);
  }

  function clearInvalid() {
    form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
  }

  function showInvalid(names) {
    names.forEach(name => form.elements[name].setAttribute('aria-invalid', 'true'));
    form.elements[names[0]].focus();
    show('error', complaints[names[0]]);
  }

  function showNotSent() {
    const email = document.createElement('a');
    email.href = document.querySelector(".footer-poster-hello").href;
    email.textContent = 'email me';
    show('error', 'That didn’t go through. Your answers are still here, so try again or ', email, '.');
  }

  async function submitProblem(event) {
    event.preventDefault();
    if (sending) return;
    clearInvalid();
    show('');
    setSending(true);
    try {
      const answers = Object.fromEntries(['name', 'contact', 'problem', 'website'].map(name => [name, form.elements[name].value]));
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      const result = await response.json();
      if (response.ok && result.ok) {
        form.reset();
        show('sent', 'Got it, thank you. I’ll see what I can do.');
      } else if (result.fields?.length) {
        showInvalid(result.fields);
      } else {
        showNotSent();
      }
    } catch {
      showNotSent();
    } finally {
      setSending(false);
    }
  }

  form.addEventListener('submit', submitProblem);
  return () => form.removeEventListener('submit', submitProblem);
}
