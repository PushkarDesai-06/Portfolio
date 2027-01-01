(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const localTime = document.querySelector('#local-time');
  const localTimeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  function syncLocalTime() {
    const now = new Date();
    localTime.textContent = `${localTimeFormat.format(now)} IST`;
    setTimeout(syncLocalTime, 60000 - (now.getTime() % 60000));
  }
  syncLocalTime();

  const themeToggle = document.querySelector('.theme-toggle');
  const commandTheme = document.querySelector('.command-theme');
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    themeToggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggle.title = themeToggle.getAttribute('aria-label');
    commandTheme.textContent = themeToggle.title;
    document.querySelector('meta[name="theme-color"]').content = light ? '#f7f7f5' : '#08090b';
  }
  function applyNextTheme() {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
    syncTheme();
  }
  function toggleTheme() {
    if (typeof window.playThemeWave === 'function') window.playThemeWave(themeToggle, applyNextTheme);
    else applyNextTheme();
  }
  themeToggle.addEventListener('click', toggleTheme);
  const compactCount = new Intl.NumberFormat('en', { notation: 'compact' });
  const repoNouns = { stars: ['star', 'stars'], forks: ['fork', 'forks'] };

  function setRepoCount(stat, count) {
    const [singular, plural] = repoNouns[stat.dataset.repoCount];
    stat.querySelector('.repo-count').textContent = compactCount.format(count);
    stat.querySelector('.repo-noun').textContent = ` ${count === 1 ? singular : plural}`;
  }

  const repoStatsMaxAge = 6 * 60 * 60 * 1000;
  async function loadRepoCounts(slug) {
    const cacheKey = `repo-stats:${slug}`;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      if (cached && Date.now() - cached.at < repoStatsMaxAge) return cached;
    } catch {}
    try {
      const response = await fetch(`https://api.github.com/repos/${slug}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) return null;
      const { stargazers_count: stars, forks_count: forks } = await response.json();
      const counts = { stars, forks, at: Date.now() };
      try { localStorage.setItem(cacheKey, JSON.stringify(counts)); } catch {}
      return counts;
    } catch { return null; }
  }
  async function refreshRepoStats() {
    const slugs = new Set(Array.from(document.querySelectorAll('.repo-stats'), node => node.dataset.repo));
    for (const slug of slugs) {
      const counts = await loadRepoCounts(slug);
      if (!counts) continue;
      document.querySelectorAll(`.repo-stats[data-repo="${slug}"] .repo-stat`).forEach(stat => {
        const count = counts[stat.dataset.repoCount];
        if (Number.isFinite(count)) setRepoCount(stat, count);
      });
    }
  }

  const projectList = document.querySelector('#project-list');
  const ossList = document.querySelector('#oss-list');
  let projectScrollFrame;

  // Normalize the critically damped spring's settling tail to end exactly at the target.
  const springResponse = time => 1 - (1 + time) * Math.exp(-time);
  const springEndTime = 2.5 * Math.PI;
  const springEnd = springResponse(springEndTime);
  const projectSpring = progress => springResponse(progress * springEndTime) / springEnd;
  if (CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    const samples = Array.from({ length: 33 }, (_, index) => projectSpring(index / 32).toFixed(5));
    for (const list of [projectList, ossList]) list.style.setProperty('--project-spring', `linear(${samples.join(', ')})`);
  }

  function cancelProjectScroll() {
    if (projectScrollFrame !== undefined) cancelAnimationFrame(projectScrollFrame);
    projectScrollFrame = undefined;
  }
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(type, cancelProjectScroll, { passive: true });
  }

  function scrollToProjectHeading(button, panel, transitions) {
    const from = window.scrollY;
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const rowTop = button.getBoundingClientRect().top;
    const closingAbove = transitions.filter(({ effect: { target } }) =>
      target.inert && target.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING);
    const headingShift = closingAbove.reduce((sum, { effect }) => sum + effect.target.getBoundingClientRect().height, 0);
    const distance = rowTop - padding - headingShift;
    if (Math.abs(distance) < 2) return;
    if (!headingShift && rowTop >= padding && panel.getBoundingClientRect().top + panel.firstElementChild.scrollHeight < innerHeight - 64) return;
    const transition = closingAbove[0] ?? transitions.find(({ effect }) => effect.target === panel);
    const duration = transition?.effect.getTiming().duration || 540;
    const start = performance.now();
    function step(time) {
      projectScrollFrame = undefined;
      if (reducedMotion.matches) return;
      const elapsed = transition?.currentTime ?? (time - start);
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      window.scrollTo({ top: from + distance * projectSpring(progress), behavior: 'instant' });
      if (progress < 1) projectScrollFrame = requestAnimationFrame(step);
    }
    projectScrollFrame = requestAnimationFrame(step);
  }

  // One panel per list stays open; opening another closes it and keeps the new heading in view.
  function createAccordion(list) {
    let expanded;
    let pendingResize;

    function settleResize() {
      const transitions = list.getAnimations({ subtree: true })
        .filter(animation => animation.transitionProperty === 'grid-template-rows');
      const resize = Promise.allSettled(transitions.map(transition => transition.finished));
      pendingResize = resize;

      if (expanded && !reducedMotion.matches) {
        scrollToProjectHeading(expanded.button, expanded.panel, transitions);
      }

      resize.then(() => {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (pendingResize !== resize) return;
          root.classList.remove('projects-resizing');
        }));
      });
    }

    function toggle(button, panel) {
      const originalTop = reducedMotion.matches && button.getBoundingClientRect().top;
      cancelProjectScroll();
      root.classList.add('projects-resizing');
      const previous = expanded;
      if (previous) {
        previous.button.setAttribute('aria-expanded', 'false');
        previous.panel.inert = true;
        if (previous.steps) {
          stepObserver?.unobserve(previous.steps);
          previous.steps.classList.remove('is-tracing');
        }
        expanded = null;
      }
      if (previous?.button !== button) {
        button.setAttribute('aria-expanded', 'true');
        panel.inert = false;
        const steps = panel.querySelector('.project-steps');
        if (steps && !reducedMotion.matches) stepObserver?.observe(steps);
        expanded = { button, panel, steps };
      }
      settleResize();
      if (reducedMotion.matches && expanded && previous) {
        window.scrollBy({ top: button.getBoundingClientRect().top - originalTop, behavior: 'instant' });
      }
    }

    return function bind(button, panel, startOpen = false) {
      button.setAttribute('aria-expanded', String(startOpen));
      panel.inert = !startOpen;
      if (startOpen) expanded = { button, panel };
      button.addEventListener('click', () => toggle(button, panel));
    };
  }
  const stepObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < .45 || target.closest('[inert]')) continue;
      stepObserver.unobserve(target);
      target.classList.add('is-tracing');
    }
  }, { threshold: .45, rootMargin: '0px 0px -48px' }) : null;
  const bindProject = createAccordion(projectList);
  const bindContribution = createAccordion(ossList);

  for (const [list, bind] of [[projectList, bindProject], [ossList, bindContribution]]) {
    for (const button of list.querySelectorAll('.project-row')) {
      bind(button, document.getElementById(button.getAttribute('aria-controls')), button.getAttribute('aria-expanded') === 'true');
    }
  }

  refreshRepoStats();

  const problem = document.querySelector('#problem');
  function openLinkedProblem() {
    if (location.hash === '#problem') problem.open = true;
  }
  openLinkedProblem();
  window.addEventListener('hashchange', openLinkedProblem);
  document.querySelector('.command-links a[href="#problem"]').addEventListener('click', () => {
    problem.open = true;
  });

  const commandDialog = document.querySelector('#command-dialog');
  const shortcut = document.querySelector('.command-trigger kbd');
  if (shortcut && /Mac|iPhone|iPad/.test(navigator.platform)) shortcut.textContent = '⌘ K';
  const showCommands = () => {
    if (root.classList.contains('is-loading')) return;
    if (!commandDialog.open) commandDialog.showModal();
  };
  document.querySelector('.command-trigger').addEventListener('click', showCommands);
  document.querySelector('.command-close').addEventListener('click', () => commandDialog.close());
  document.querySelectorAll('.command-links a').forEach(link => link.addEventListener('click', () => commandDialog.close()));
  commandTheme.addEventListener('click', () => {
    commandDialog.close();
    toggleTheme();
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (commandDialog.open) commandDialog.close();
      else showCommands();
    }
  });
  commandDialog.addEventListener('click', event => {
    if (event.target !== commandDialog) return;
    const bounds = commandDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) commandDialog.close();
  });

  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') {
      root.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
      syncTheme();
    }
  });
  const bottomBlur = document.querySelector('.bottom-blur');
  const BOTTOM_BLUR_FADE_DISTANCE = 220;
  let bottomBlurFrame = null;
  let bottomBlurStrength;
  function syncBottomBlur() {
    bottomBlurFrame = null;
    const remaining = root.scrollHeight - (window.scrollY + window.innerHeight);
    const strength = Math.min(Math.max(remaining / BOTTOM_BLUR_FADE_DISTANCE, 0), 1).toFixed(3);
    if (strength === bottomBlurStrength) return;
    bottomBlurStrength = strength;
    bottomBlur.style.setProperty('--bottom-blur-strength', strength);
  }
  function scheduleBottomBlurSync() {
    if (bottomBlurFrame === null) bottomBlurFrame = requestAnimationFrame(syncBottomBlur);
  }
  window.addEventListener('scroll', scheduleBottomBlurSync, { passive: true });
  window.addEventListener('resize', scheduleBottomBlurSync);
  syncBottomBlur();

  const earned = new Set();
  const notificationQueue = [];
  const achievementTitles = {
    wake: 'Catnap Interrupted',
    peek: 'Peekaboo'
  };
  const notice = document.querySelector('.escape-notice');
  const chime = document.querySelector('#escape-chime');

  function showNextAchievement() {
    const id = notificationQueue[0];
    notice.dataset.achievement = id;
    notice.querySelector('.escape-kicker').textContent = 'Achievement unlocked';
    notice.querySelector('.escape-title').textContent = achievementTitles[id];
    notice.classList.add('is-visible');
    chime.volume = 0.6;
    chime.currentTime = 0;
    chime.play().catch(() => {});
    setTimeout(() => {
      notice.classList.remove('is-visible');
      setTimeout(() => {
        notificationQueue.shift();
        if (notificationQueue.length) showNextAchievement();
      }, 320);
    }, 5500);
  }

  function unlockAchievement(id) {
    if (!Object.hasOwn(achievementTitles, id) || earned.has(id)) return;
    earned.add(id);
    notificationQueue.push(id);
    if (notificationQueue.length === 1) showNextAchievement();
  }
  document.addEventListener('cat-achievement', event => unlockAchievement(event.detail));

  syncTheme();
})();
