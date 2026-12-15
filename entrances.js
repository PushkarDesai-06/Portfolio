(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const VIEW_MARGIN = '0px 0px -28% 0px';
  const DWELL_MS = 300;

  const pageReady = new Promise(resolve => {
    if (root.classList.contains('is-ready')) resolve();
    else document.addEventListener('portfolio-ready', resolve, { once: true });
  });

  window.whenFirstSeen = (element, visibleShare, callback) => {
    if (!('IntersectionObserver' in window)) {
      callback();
      return;
    }
    pageReady.then(() => {
      let dwellTimer = 0;
      const observer = new IntersectionObserver(entries => {
        const { isIntersecting, intersectionRatio } = entries.at(-1);
        clearTimeout(dwellTimer);
        if (!isIntersecting || intersectionRatio < visibleShare) return;
        dwellTimer = setTimeout(() => {
          observer.disconnect();
          callback();
        }, DWELL_MS);
      }, { threshold: visibleShare, rootMargin: VIEW_MARGIN });
      observer.observe(element);
    });
  };

  if (reducedMotion.matches) return;
  const entrances = [
    ['.cat-peek', .9],
    ['.project-details:not([inert]) .project-steps', .8],
  ];
  for (const [selector, visibleShare] of entrances) {
    const element = document.querySelector(selector);
    if (!element) continue;
    element.classList.add('awaits-view');
    window.whenFirstSeen(element, visibleShare, () => element.classList.remove('awaits-view'));
  }
})();
