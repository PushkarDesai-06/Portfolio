(() => {
  const button = document.querySelector('.spring-button');
  const feedback = document.querySelector('.press-feedback');
  const pendingSounds = [];
  const soundGap = 0.004;
  let audio;
  let sounds;
  let flushing = false;
  let nextSoundTime = 0;
  let activePress;
  let releaseClickPending = false;
  let releaseClickTimer;
  let visualTimer;
  let pressCount = 0;

  function createSound(phase) {
    const down = phase === 'down';
    const duration = down ? 0.026 : 0.018;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
    const samples = buffer.getChannelData(0);
    let filteredNoise = 0;
    let angle = 0;
    for (let i = 0; i < samples.length; i += 1) {
      const time = i / audio.sampleRate;
      const attack = Math.min(1, time / 0.0005);
      const release = Math.min(1, (samples.length - 1 - i) / (audio.sampleRate * 0.003));
      filteredNoise += ((Math.random() * 2 - 1) - filteredNoise) * (down ? 0.35 : 0.55);
      const frequency = down ? 80 + 110 * Math.exp(-time * 90) : 140 + 180 * Math.exp(-time * 120);
      angle += 2 * Math.PI * frequency / audio.sampleRate;
      const noise = filteredNoise * (down ? 0.14 : 0.1) * Math.exp(-time * 240);
      const body = Math.sin(angle) * (down ? 0.09 : 0.06) * Math.exp(-time * 180);
      samples[i] = (noise + body) * attack * release;
    }
    return buffer;
  }

  async function flushSounds() {
    if (flushing) return;
    flushing = true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) { pendingSounds.length = 0; return; }
      if (!audio || audio.state === 'closed') {
        audio = new AudioContext();
        sounds = { down: createSound('down'), up: createSound('up') };
        nextSoundTime = 0;
      }
      if (audio.state === 'suspended') await audio.resume();
      if (audio.state !== 'running') { pendingSounds.length = 0; return; }
      while (pendingSounds.length) {
        const phase = pendingSounds.shift();
        const source = audio.createBufferSource();
        source.buffer = sounds[phase];
        source.connect(audio.destination);
        const start = Math.max(audio.currentTime, nextSoundTime);
        const end = start + source.buffer.duration;
        source.start(start);
        source.stop(end);
        source.onended = () => source.disconnect();
        nextSoundTime = end + soundGap;
      }
    } catch {
      pendingSounds.length = 0;
    } finally {
      flushing = false;
    }
  }

  function queueSound(phase) {
    pendingSounds.push(phase);
    void flushSounds();
  }

  function beginPress(press) {
    if (activePress) return;
    clearTimeout(visualTimer);
    clearTimeout(releaseClickTimer);
    releaseClickPending = false;
    activePress = press;
    button.classList.add('pressed');
    queueSound('down');
  }

  function endPress(expectClick = false) {
    if (!activePress) return;
    activePress = null;
    button.classList.remove('pressed');
    queueSound('up');
    releaseClickPending = expectClick;
    clearTimeout(releaseClickTimer);
    if (expectClick) releaseClickTimer = setTimeout(() => { releaseClickPending = false; }, 0);
  }

  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.isPrimary === false || activePress) return;
    beginPress({ type: 'pointer', id: event.pointerId });
    try { button.setPointerCapture(event.pointerId); } catch {}
  });
  window.addEventListener('pointerup', event => {
    if (activePress?.type === 'pointer' && activePress.id === event.pointerId) endPress(true);
  });
  window.addEventListener('pointercancel', event => {
    if (activePress?.type === 'pointer' && activePress.id === event.pointerId) endPress();
  });
  button.addEventListener('lostpointercapture', event => {
    if (activePress?.type === 'pointer' && activePress.id === event.pointerId) endPress();
  });

  const pressKey = event => event.key === 'Spacebar' ? ' ' : event.key;
  button.addEventListener('keydown', event => {
    const key = pressKey(event);
    if (event.isComposing || (key !== ' ' && key !== 'Enter')) return;
    if (event.repeat) { event.preventDefault(); return; }
    beginPress({ type: 'key', key });
  });
  window.addEventListener('keyup', event => {
    if (activePress?.type === 'key' && activePress.key === pressKey(event)) endPress(activePress.key === ' ');
  });
  window.addEventListener('blur', () => endPress());
  button.addEventListener('blur', () => endPress());
  document.addEventListener('visibilitychange', () => { if (document.hidden) endPress(); });

  button.addEventListener('click', event => {
    if (!activePress && !releaseClickPending && event.detail === 0) {
      queueSound('down');
      queueSound('up');
      button.classList.add('pressed');
      clearTimeout(visualTimer);
      visualTimer = setTimeout(() => button.classList.remove('pressed'), 90);
    }
    releaseClickPending = false;
    clearTimeout(releaseClickTimer);
    pressCount += 1;
    feedback.textContent = pressCount === 1 ? 'A nice little click.' : `${pressCount} satisfying clicks.`;
  });
})();
