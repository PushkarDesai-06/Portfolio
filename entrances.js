(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const VIEW_MARGIN = '0px 0px -64px 0px';
  const DWELL_MS = 160;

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

  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const ARRIVALS = [
    '.section-heading h2', '.section-copy', '.project-list > li', '.work-source',
    '.about-copy > h3', '#about-paragraphs > p', '.education-item', '.experience-item', '.profile-group',
    '.contact-section > h2', '.contact-intro', '.contact-card',
  ].join();
  const STAGGER_MS = 65;
  const AFTER_INTRODUCTION_MS = 700;

  function arrive(element, wait) {
    element.classList.remove('awaits-arrival');
    if (wait === undefined) return;
    element.style.setProperty('--wait', wait + 'ms');
    element.classList.add('is-arriving');
    element.addEventListener('animationend', function finish({ target }) {
      if (target !== element) return;
      element.removeEventListener('animationend', finish);
      element.classList.remove('is-arriving');
      element.style.removeProperty('--wait');
    });
  }

  let introducedAt;
  const arrivals = new IntersectionObserver(entries => {
    const introduction = scrollY < 1 ? Math.max(0, introducedAt + AFTER_INTRODUCTION_MS - performance.now()) : 0;
    let order = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      arrivals.unobserve(target);
      const cameFromBelow = boundingClientRect.top < 0;
      arrive(target, cameFromBelow ? undefined : introduction + STAGGER_MS * order++);
    }
  }, { rootMargin: '0px 0px -40px' });

  const waiting = document.querySelectorAll(ARRIVALS);
  for (const element of waiting) element.classList.add('awaits-arrival');
  const pageOpened = new Promise(resolve => {
    if (root.classList.contains('is-ready') && !root.classList.contains('is-opening')) resolve();
    else document.addEventListener('portfolio-opened', resolve, { once: true });
  });
  pageOpened.then(() => {
    introducedAt = performance.now();
    for (const element of waiting) arrivals.observe(element);
  });

  const cat = document.querySelector('.cat-peek');
  if (!cat) return;
  cat.classList.add('awaits-view');
  window.whenFirstSeen(cat, .9, () => cat.classList.remove('awaits-view'));
})();
