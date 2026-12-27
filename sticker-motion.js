export default function initStickerMotion() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const controllers = [];
  const cat = document.querySelector('.cat-sleep');
  const clickThreshold = 4;
  const clickWindowMs = 1000;
  const sleepClicks = [];
  const peekClicks = [];
  const peek = document.querySelector('.cat-peek');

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

  preference.addEventListener('change', () => {
    if (!preference.matches) return;
    controllers.forEach(reset => reset());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) controllers.forEach(reset => reset());
  });
}
