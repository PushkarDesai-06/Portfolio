export default function initStickerMotion() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const controllers = [];
  const star = document.querySelector('.desk-star');
  let starAnimation;

  const cat = document.querySelector('.cat-sleep');
  const clickThreshold = 4;
  const clickWindowMs = 1000;
  const sleepClicks = [];
  const peekClicks = [];
  const peek = document.querySelector('.cat-peek');

  function trackSignatureCat(face) {
    const columns = 7;
    const rows = 5;
    const views = new Image();
    let pointer;
    let pending;
    let current = -1;

    function look() {
      pending = null;
      if (!pointer || !views.naturalWidth) return;
      const rect = face.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const dx = pointer.clientX - (rect.left + rect.width / 2);
      const dy = pointer.clientY - (rect.top + rect.height / 2);
      const range = Math.max(140, Math.hypot(dx, dy));
      const column = Math.round((1 + dx / range) * (columns - 1) / 2);
      const row = Math.round((1 + dy / range) * (rows - 1) / 2);
      const frame = row * columns + column;
      if (frame === current) return;
      current = frame;
      face.style.objectPosition = `${100 * frame / (columns * rows - 1)}% center`;
      if (face.src !== views.src) face.src = views.src;
    }

    function scheduleLook() {
      if (pointer && pending == null) pending = requestAnimationFrame(look);
    }

    function reset() {
      pointer = null;
      if (current === -1) return;
      current = -1;
      face.src = still;
      face.style.removeProperty('object-position');
    }

    const still = face.src;
    views.onload = scheduleLook;
    window.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return reset();
      if (preference.matches) return;
      pointer = event;
      if (!views.src) views.src = face.dataset.views;
      scheduleLook();
    });
    window.addEventListener('scroll', scheduleLook, { passive: true });
    window.addEventListener('resize', scheduleLook);
    window.addEventListener('blur', reset);
    document.documentElement.addEventListener('pointerleave', reset);
    controllers.push(reset);
  }

  trackSignatureCat(document.querySelector('.cat-signature'));

  for (const [button, shakeTarget] of [[cat, cat], [peek, peek.querySelector('.peek-face')]]) {
    let shake;
    button.addEventListener('click', () => {
      if (preference.matches) return;
      shake?.cancel();
      shake = shakeTarget.animate([
        { transform: 'translateX(-2px) rotate(-2deg)' },
        { transform: 'translateX(2px) rotate(2deg)' },
        { transform: 'translateX(-1px) rotate(-1deg)' },
        { transform: 'none' }
      ], { duration: 180, easing: 'ease-out' });
    });
    controllers.push(() => shake?.cancel());
  }

  function reachedClickThreshold(recentClicks) {
    const now = performance.now();
    while (recentClicks.length && now - recentClicks[0] > clickWindowMs) recentClicks.shift();
    recentClicks.push(now);
    if (recentClicks.length < clickThreshold) return false;

    recentClicks.length = 0;
    return true;
  }

  peek.addEventListener('click', () => {
    if (peek.classList.contains('is-raised') || !reachedClickThreshold(peekClicks)) return;
    peek.classList.add('is-raised');
    document.dispatchEvent(new CustomEvent('cat-achievement', { detail: 'peek' }));
    setTimeout(() => peek.classList.remove('is-raised'), 2000);
  });

  cat.addEventListener('click', () => {
    if (cat.classList.contains('is-awake')) return;
    if (!reachedClickThreshold(sleepClicks)) return;
    cat.classList.add('is-awake');
    document.dispatchEvent(new CustomEvent('cat-achievement', { detail: 'wake' }));
    cat.setAttribute('aria-label', 'Pet the awake cat');
    setTimeout(() => {
      cat.classList.remove('is-awake');
      cat.setAttribute('aria-label', 'Pet the sleeping cat');
    }, 2000);
  });

  function playGlitch() {
    if (preference.matches || starAnimation?.playState === 'running') return;
    starAnimation = star.animate([
      { transform: 'translate(0, 0)', opacity: 0.85 },
      { transform: 'translate(1px, 0)', opacity: 0.5, offset: 0.35 },
      { transform: 'translate(-1px, 0)', opacity: 0.75, offset: 0.65 },
      { transform: 'translate(0, 0)', opacity: 0.85 }
    ], { duration: 140, easing: 'steps(2, end)' });
  }

  document.querySelectorAll('[data-sticker]').forEach(button => {
    const image = button.querySelector('img');
    const state = { y: 0, velocity: 0, angle: 0, angularVelocity: 0, target: 0 };
    let frame = null;
    let previousTime = 0;
    let hovered = false;

    function render() {
      image.style.transform = `translate3d(0, ${state.y.toFixed(3)}px, 0) rotate(${state.angle.toFixed(3)}deg)`;
    }

    function reset() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      Object.assign(state, { y: 0, velocity: 0, angle: 0, angularVelocity: 0, target: 0 });
      image.style.removeProperty('transform');
    }

    function step(time) {
      if (preference.matches) { reset(); return; }
      const elapsed = Math.min(Math.max((time - previousTime) / 1000, 0), 1 / 30);
      previousTime = time;
      state.velocity += (-200 * (state.y - state.target) - 23 * state.velocity) * elapsed;
      state.angularVelocity += (-160 * state.angle - 22 * state.angularVelocity) * elapsed;
      state.y += state.velocity * elapsed;
      state.angle += state.angularVelocity * elapsed;
      render();

      const settled = Math.abs(state.y - state.target) < 0.015 && Math.abs(state.velocity) < 0.02
        && Math.abs(state.angle) < 0.01 && Math.abs(state.angularVelocity) < 0.02;
      if (settled) {
        state.y = state.target;
        state.angle = 0;
        state.velocity = 0;
        state.angularVelocity = 0;
        if (state.target === 0) image.style.removeProperty('transform');
        else render();
        frame = null;
        return;
      }
      frame = requestAnimationFrame(step);
    }

    function start() {
      if (preference.matches || frame !== null) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(step);
    }

    function updateTarget() {
      if (preference.matches) { reset(); return; }
      state.target = hovered || button.matches(':focus-visible') ? -2.5 : 0;
      start();
    }

    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      updateTarget();
    });
    button.addEventListener('pointerleave', () => { hovered = false; updateTarget(); });
    button.addEventListener('focus', updateTarget);
    button.addEventListener('blur', updateTarget);
    button.addEventListener('click', () => {
      if (preference.matches) return;
      state.velocity = Math.max(-140, state.velocity - 80);
      state.angularVelocity = Math.max(-45, Math.min(45, state.angularVelocity + 26));
      start();
      playGlitch();
    });
    controllers.push(reset);
  });

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    controllers.forEach(reset => reset());
    starAnimation?.cancel();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) controllers.forEach(reset => reset());
  });
}
