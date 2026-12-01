(() => {
  const content = window.portfolioContent;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const icons = {
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 7a4.3 4.3 0 0 0-.1-3.4S17.4 3.3 15 5a11 11 0 0 0-6 0C6.6 3.3 5.6 3.6 5.6 3.6A4.3 4.3 0 0 0 5.5 7a4.7 4.7 0 0 0-1.3 3.4c0 4.7 2.9 5.7 5.6 6A3 3 0 0 0 9 19v3"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/>',
    fork: '<circle cx="6" cy="5.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><circle cx="12" cy="18.5" r="2.5"/><path d="M6 8v1.5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8m-6 3.5V16"/>'
  };
  const svgIcon = name => name === 'x' ? '<img class="x-brand-icon" src="assets/brand/x-logo.svg" width="16" height="16" alt="" aria-hidden="true">' : `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.layers}</svg>`;
  const stickerKeys = new Set(['kreo', 'typeahead', 'learnpath', 'http', 'traffic', 'wispr', 'browser-agent', 'database', 'tools']);
  function createStickerArt(key, className = '') {
    const sticker = document.createElement('span');
    sticker.className = `sticker-art ${className}`.trim();
    sticker.dataset.art = stickerKeys.has(key) ? key : 'tools';
    sticker.setAttribute('aria-hidden', 'true');
    return sticker;
  }
  function setStickerText(element, text, placements = []) {
    const fragment = document.createDocumentFragment();
    const insertions = placements.map(([phrase, sticker]) => {
      const start = text.indexOf(phrase);
      return { end: start < 0 ? -1 : start + phrase.length, sticker };
    }).filter(item => item.end >= 0).sort((a, b) => a.end - b.end);
    let cursor = 0;
    for (const { end, sticker } of insertions) {
      if (end < cursor) continue;
      // The sticker travels with its last word so a line never begins with an orphaned sticker.
      const lastWordStart = Math.max(cursor, text.lastIndexOf(' ', end - 1) + 1);
      fragment.append(document.createTextNode(text.slice(cursor, lastWordStart)));
      const tail = document.createElement('span');
      tail.className = 'inline-sticker-tail';
      const slot = document.createElement('span');
      slot.className = 'inline-sticker-slot';
      slot.append(createStickerArt(sticker, 'inline-sticker'));
      tail.append(document.createTextNode(text.slice(lastWordStart, end)), slot);
      cursor = end;
      // Keep punctuation with the sticker while preserving the original copy.
      if (/^[,.;:!?]/.test(text.slice(cursor))) {
        tail.append(document.createTextNode(text[cursor]));
        cursor += 1;
      }
      fragment.append(tail);
    }
    fragment.append(document.createTextNode(text.slice(cursor)));
    element.replaceChildren(fragment);
  }

  document.querySelectorAll('[data-content]').forEach(element => {
    const value = content[element.dataset.content];
    if (typeof value === 'string') setStickerText(element, value, element.dataset.content === 'intro' ? content.introStickers : []);
  });
  document.title = `${content.name} / Systems, software & design`;
  document.querySelector('#about-paragraphs').replaceChildren(...content.about.map((text, index) => {
    const paragraph = document.createElement('p');
    setStickerText(paragraph, text, content.aboutStickers?.[index]);
    return paragraph;
  }));

  function publicLink(url) {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'mailto:' ? parsed.href : null;
    } catch { return null; }
  }

  const contacts = [
    { label: 'Email', handle: content.email, url: `mailto:${content.email}`, icon: 'email' },
    ...content.socials
  ];
  document.querySelector('#contact-grid').replaceChildren(...contacts.map(contact => {
    const link = document.createElement('a');
    link.className = 'contact-card';
    link.href = publicLink(contact.url);
    if (!contact.url.startsWith('mailto:')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.innerHTML = `<span class="contact-icon" aria-hidden="true">${svgIcon(contact.icon)}</span><span class="contact-card-copy"><span class="contact-card-label"></span><span class="contact-handle"></span></span>`;
    link.querySelector('.contact-card-label').textContent = contact.label;
    link.querySelector('.contact-handle').textContent = contact.handle;
    return link;
  }));
  document.querySelector('.footer-hello').href = `mailto:${content.email}`;

  const profile = document.querySelector('#profile-details');
  const education = document.createElement('div');
  education.className = 'education-list';
  education.innerHTML = '<h3 class="profile-heading">Education</h3>';
  for (const item of content.education) {
    const entry = document.createElement('article');
    entry.className = 'education-item';
    entry.innerHTML = '<div><h4></h4><span class="education-score"></span></div><p></p><span class="micro-label"></span>';
    entry.querySelector('h4').textContent = item.name;
    entry.querySelector('.education-score').textContent = item.result;
    entry.querySelector('p').textContent = item.detail;
    entry.querySelector('.micro-label').textContent = item.dates;
    education.append(entry);
  }
  const experience = document.createElement('article');
  experience.className = 'experience-item';
  experience.innerHTML = '<h3 class="profile-heading">Teaching</h3><h4></h4><span class="experience-org"></span><p></p><span class="micro-label"></span>';
  experience.querySelector('h4').textContent = content.experience.title;
  experience.querySelector('.experience-org').textContent = content.experience.organization;
  experience.querySelector('p').textContent = content.experience.description;
  experience.querySelector('.micro-label').textContent = content.experience.dates;
  profile.replaceChildren(education, experience);

  document.querySelector('#stack-list').replaceChildren(...content.stack.map(group => {
    const row = document.createElement('div');
    row.className = 'stack-row';
    const label = document.createElement('span');
    label.className = 'micro-label';
    label.textContent = group.label;
    const items = document.createElement('div');
    for (const text of group.items) {
      const item = document.createElement('span');
      item.textContent = text;
      items.append(item);
    }
    row.append(label, items);
    return row;
  }));
  document.querySelector('#highlights').replaceChildren(...content.highlights.map(highlight => {
    const item = document.createElement('div');
    item.className = 'highlight';
    item.innerHTML = '<h4></h4><p></p>';
    item.querySelector('h4').textContent = highlight.title;
    item.querySelector('p').textContent = highlight.description;
    return item;
  }));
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
    drawDither();
    const theme = getComputedStyle(footer);
    footerPalette = ['--art-glow', '--art-dots', '--accent'].map(token => theme.getPropertyValue(token).trim());
    drawFooter();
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

  const projectDetailsTemplate = document.querySelector('#project-details-template');
  function createProjectDetails(project) {
    const panel = projectDetailsTemplate.content.firstElementChild.cloneNode(true);
    for (const key of ['status', 'summary', 'problem', 'approach', 'decision']) {
      panel.querySelector(`.project-${key}`).textContent = project[key];
    }
    panel.querySelector('.project-diagram-title').textContent = project.diagram.title;
    panel.querySelector('.project-steps').append(...project.diagram.steps.map(([label, detail]) => {
      const step = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = label;
      const description = document.createElement('span');
      description.textContent = detail;
      step.append(name, description);
      return step;
    }));
    panel.querySelector('.tags').append(...project.tags.map(tag => {
      const element = document.createElement('li');
      element.textContent = tag;
      return element;
    }));
    panel.querySelector('.project-evidence').hidden = !project.evidence;
    panel.querySelector('.project-benchmark').textContent = project.evidence || '';
    const links = panel.querySelector('.project-links');
    links.hidden = !project.links.length;
    links.append(...project.links.map(item => {
      const link = document.createElement('a');
      link.href = publicLink(item.url);
      const label = document.createElement('span');
      label.className = 'project-link-label';
      label.textContent = item.label;
      link.append(label);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }));
    if (project.repo) {
      if (showsRepoStats('status')) panel.querySelector('.project-status').append(createRepoStats(project.repo, 'status'));
      const sourceLink = links.querySelector(`a[href^="https://github.com/${project.repo.slug}"]`);
      if (sourceLink && showsRepoStats('link')) sourceLink.append(createRepoStats(project.repo, 'link'));
    }
    return panel;
  }

  const repoStatsPlacement = new URLSearchParams(location.search).get('stats') || content.repoStatsPlacement;
  const showsRepoStats = placement => repoStatsPlacement === 'all' || repoStatsPlacement === placement;
  const compactCount = new Intl.NumberFormat('en', { notation: 'compact' });
  const repoNouns = { stars: ['star', 'stars'], forks: ['fork', 'forks'] };

  function setRepoCount(stat, count) {
    const [singular, plural] = repoNouns[stat.dataset.repoCount];
    stat.querySelector('.repo-count').textContent = compactCount.format(count);
    stat.querySelector('.repo-noun').textContent = ` ${count === 1 ? singular : plural}`;
  }

  function createRepoStats(repo, placement) {
    const stats = document.createElement('span');
    stats.className = 'repo-stats';
    stats.dataset.repo = repo.slug;
    stats.dataset.statsPlacement = placement;
    for (const [key, icon] of [['stars', 'star'], ['forks', 'fork']]) {
      const stat = document.createElement('span');
      stat.className = 'repo-stat';
      stat.dataset.repoCount = key;
      stat.innerHTML = `${svgIcon(icon)}<span class="repo-count"></span><span class="repo-noun"></span>`;
      setRepoCount(stat, repo[key]);
      stats.append(stat);
    }
    return stats;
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
    for (const { repo } of content.projects.filter(project => project.repo)) {
      const counts = await loadRepoCounts(repo.slug);
      if (!counts) continue;
      document.querySelectorAll(`.repo-stats[data-repo="${repo.slug}"] .repo-stat`).forEach(stat => {
        const count = counts[stat.dataset.repoCount];
        if (Number.isFinite(count)) setRepoCount(stat, count);
      });
    }
  }

  const projectList = document.querySelector('#project-list');
  let expandedProject;
  let projectResize;
  let projectScrollFrame;

  // Normalize the critically damped spring's settling tail to end exactly at the target.
  const springResponse = time => 1 - (1 + time) * Math.exp(-time);
  const springEndTime = 2.5 * Math.PI;
  const springEnd = springResponse(springEndTime);
  const projectSpring = progress => springResponse(progress * springEndTime) / springEnd;
  if (CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    const samples = Array.from({ length: 33 }, (_, index) => projectSpring(index / 32).toFixed(5));
    projectList.style.setProperty('--project-spring', `linear(${samples.join(', ')})`);
  }

  function cancelProjectScroll() {
    if (projectScrollFrame !== undefined) cancelAnimationFrame(projectScrollFrame);
    projectScrollFrame = undefined;
  }
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(type, cancelProjectScroll, { passive: true });
  }

  // The scroll runs alongside the panel transitions, chasing the heading as panels above it collapse.
  function scrollToProjectHeading(button, headingShift, resize, duration) {
    const from = window.scrollY;
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const liveTarget = () => {
      const heading = Math.round(window.scrollY + button.getBoundingClientRect().top - padding);
      return Math.max(0, Math.min(heading, root.scrollHeight - root.clientHeight));
    };
    const finalDistance = liveTarget() - headingShift - from;
    if (!finalDistance && !headingShift) return;

    let resizing = true;
    resize.then(() => { resizing = false; });
    const start = performance.now();
    function step(time) {
      projectScrollFrame = undefined;
      if (reducedMotion.matches) return;
      const progress = Math.min(1, Math.max(0, (time - start) / duration));
      const target = liveTarget();
      window.scrollTo({ top: from + (target - from) * projectSpring(progress), behavior: 'instant' });
      if (progress < 1 || resizing) projectScrollFrame = requestAnimationFrame(step);
    }
    projectScrollFrame = requestAnimationFrame(step);
  }

  function settleProjectResize(openedButton) {
    const transitions = projectList.getAnimations({ subtree: true })
      .filter(animation => animation.transitionProperty === 'grid-template-rows');
    const resize = Promise.allSettled(transitions.map(transition => transition.finished));
    projectResize = resize;

    if (openedButton && !reducedMotion.matches) {
      const headingShift = transitions
        .map(({ effect }) => effect.target)
        .filter(panel => panel.inert && panel.compareDocumentPosition(openedButton) & Node.DOCUMENT_POSITION_FOLLOWING)
        .reduce((total, panel) => total + panel.getBoundingClientRect().height, 0);
      const panelDuration = Math.max(0, ...transitions.map(({ effect }) => Number(effect.getTiming().duration) || 0));
      scrollToProjectHeading(openedButton, headingShift, resize, panelDuration || 750);
    }

    resize.then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (projectResize !== resize) return;
        root.classList.remove('projects-resizing');
      }));
    });
  }

  projectList.replaceChildren(...content.projects.map(project => {
    const entry = document.createElement('li');
    const heading = document.createElement('h3');
    heading.className = 'project-heading';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'project-row';
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = '<span class="project-image" aria-hidden="true"></span><span class="project-text"><span class="project-type"></span><span class="project-name"></span><span class="project-description"></span></span><span class="project-open" aria-hidden="true"></span>';
    const image = button.querySelector('.project-image');
    image.append(createStickerArt(project.sticker, 'project-sticker'));
    button.querySelector('.project-type').textContent = project.type;
    const name = button.querySelector('.project-name');
    name.id = `project-name-${project.id}`;
    name.textContent = project.name;
    button.setAttribute('aria-labelledby', name.id);
    button.querySelector('.project-description').textContent = project.description;
    if (project.featured) {
      button.classList.add('project-featured');
      image.classList.add('art-surface');
      const flow = document.createElement('span');
      flow.className = 'project-flow';
      for (const [step] of project.diagram.steps.slice(0, 2)) {
        const label = document.createElement('span');
        label.textContent = step;
        flow.append(label);
      }
      button.querySelector('.project-text').append(flow);
    }
    if (project.repo) {
      if (showsRepoStats('eyebrow')) button.querySelector('.project-type').append(createRepoStats(project.repo, 'eyebrow'));
      if (showsRepoStats('art')) image.append(createRepoStats(project.repo, 'art'));
    }
    const panel = createProjectDetails(project);
    panel.id = `project-details-${project.id}`;
    panel.setAttribute('aria-labelledby', name.id);
    button.setAttribute('aria-controls', panel.id);

    button.addEventListener('click', () => {
      if (projectScrollFrame !== undefined) cancelAnimationFrame(projectScrollFrame);
      projectScrollFrame = undefined;
      root.classList.add('projects-resizing');
      const previous = expandedProject;
      if (previous) {
        previous.button.setAttribute('aria-expanded', 'false');
        previous.panel.inert = true;
        expandedProject = null;
      }
      if (previous?.button !== button) {
        button.setAttribute('aria-expanded', 'true');
        panel.inert = false;
        expandedProject = { button, panel };
      }
      settleProjectResize(expandedProject?.button);
    });
    if (project.expanded) {
      button.setAttribute('aria-expanded', 'true');
      panel.inert = false;
      expandedProject = { button, panel };
    }
    heading.append(button);
    entry.append(heading, panel);
    return entry;
  }));

  refreshRepoStats();

  const commandDialog = document.querySelector('#command-dialog');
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

  const moodControl = document.querySelector('.mood-control');
  moodControl.dataset.selected = 'focus';
  moodControl.querySelectorAll('button[data-mood]').forEach(button => button.addEventListener('click', () => {
    moodControl.querySelectorAll('button[data-mood]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    moodControl.dataset.selected = button.dataset.mood;
    document.body.dataset.mood = button.dataset.mood;
    document.querySelector('.mood-label').textContent = button.dataset.mood === 'play' ? 'Room for a little play.' : 'A little focus.';
  }));

  let form = 0;
  const forms = ['Plasma', 'Torus', 'Ribbon', 'Cube'];
  const canvas = document.querySelector('#dither');
  let context;
  let ditherInitialized = false;
  const matrix = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  let ditherVisible = !('IntersectionObserver' in window);
  let ditherFrame = 0;
  let ditherTime = 0;
  let lastDitherFrame = 0;
  let ditherInk;
  let ditherPaper;
  function cubeLight(x, y) {
    const edge = 58;
    const halfWidth = edge * Math.cos(Math.PI / 6);
    const slope = edge / 2 / halfWidth;
    const dx = x - 120;
    const dy = y - 70;
    if (Math.abs(dx) > halfWidth) return 0;
    const rise = Math.abs(dx) * slope;
    if (dy < -edge + rise || dy > edge - rise) return 0;
    if (dy < -rise) return 0.74 + 0.16 * clampUnit((-dy - rise) / edge);
    if (dx < 0) return 0.36 + 0.16 * clampUnit((dx + halfWidth) / halfWidth);
    return 0.1 + 0.12 * clampUnit(1 - dx / halfWidth);
  }
  function clampUnit(value) {
    return Math.min(Math.max(value, 0), 1);
  }
  function drawDither() {
    if (!ditherInitialized) return;
    const style = getComputedStyle(root);
    ditherPaper = style.getPropertyValue('--accent').trim();
    ditherInk = root.dataset.theme === 'light' ? '#eee8f5' : '#211a30';
    if (form === 0) {
      window.drawPixelPlasma(context, ditherTime, ditherInk, ditherPaper);
      return;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = ditherPaper;
    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        const u = (x - 120) / 72;
        const v = (y - 70) / 55;
        const radius = Math.hypot(u, v);
        const ring = Math.pow((radius - 0.62) / 0.25, 2);
        const light = form === 1
          ? ring < 1 ? (0.12 + 0.6 * Math.max(0, -u * 0.4 - v * 0.3 + Math.sqrt(1 - ring) * 0.7)) : 0
          : form === 2
            ? Math.exp(-Math.pow(v - Math.sin(u * 3) * 0.35, 2) * 14 - u * u * 0.8) * 0.7
            : cubeLight(x, y);
        if (light > (matrix[(y / 2) % 4][(x / 2) % 4] + 0.5) / 16) context.fillRect(x, y, 2, 2);
      }
    }
  }
  function animateDither(timestamp) {
    ditherFrame = 0;
    if (timestamp - lastDitherFrame >= 1000 / 24) {
      ditherTime += lastDitherFrame ? Math.min((timestamp - lastDitherFrame) / 1000, 0.1) : 0;
      lastDitherFrame = timestamp;
      window.drawPixelPlasma(context, ditherTime, ditherInk, ditherPaper);
    }
    ditherFrame = requestAnimationFrame(animateDither);
  }
  function syncDitherAnimation() {
    cancelAnimationFrame(ditherFrame);
    ditherFrame = 0;
    lastDitherFrame = 0;
    if (ditherInitialized && form === 0 && ditherVisible && !document.hidden && !reducedMotion.matches) {
      ditherFrame = requestAnimationFrame(animateDither);
    }
  }
  function initializeDither() {
    if (ditherInitialized) return;
    context = canvas.getContext('2d');
    ditherInitialized = true;
    drawDither();
    syncDitherAnimation();
  }
  document.querySelector('.pixel-button').addEventListener('click', () => {
    initializeDither();
    form = (form + 1) % forms.length;
    document.querySelector('#pixel-form-label').textContent = `0${form + 1} / 04 · ${forms[form]}`;
    drawDither();
    syncDitherAnimation();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      ditherVisible = entries[0].isIntersecting;
      syncDitherAnimation();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', syncDitherAnimation);
  reducedMotion.addEventListener('change', syncDitherAnimation);
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') {
      root.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
      syncTheme();
    }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => root.classList.toggle('hero-offscreen', !entry.isIntersecting))
      .observe(document.querySelector('.desk'));
  }
  const footer = document.querySelector('#site-footer');
  const selectedFooter = ['orbit', 'aurora', 'halftone', 'black-hole'].includes(content.footerStyle) ? content.footerStyle : 'plain';
  const canSpinFooter = selectedFooter === 'black-hole' || selectedFooter === 'orbit';
  const hasFooterCanvas = canSpinFooter || selectedFooter === 'aurora';
  footer.dataset.footerStyle = selectedFooter;
  if (hasFooterCanvas) {
    const template = footer.querySelector('#footer-scene-template');
    template.replaceWith(template.content);
  }
  if (selectedFooter === 'halftone') {
    footer.querySelector('.footer-feature').prepend(footer.querySelector('.footer-signature'));
    footer.querySelector('.footer-links').prepend(footer.querySelector('.footer-hello'));
    footer.prepend(footer.querySelector('.footer-signoff'));
  }
  let footerVisible = !('IntersectionObserver' in window);
  let footerInitialized = false;
  if (hasFooterCanvas && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      footerVisible = entries[0].isIntersecting;
      root.classList.toggle('footer-in-view', footerVisible);
      syncFooterSpin();
    });
    footerObserver.observe(footer.querySelector('.footer-scene'));
  }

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

  const footerCanvas = document.querySelector('#footer-dither');
  const footerContext = hasFooterCanvas ? footerCanvas.getContext('2d') : null;
  const auroraDots = [];
  const orbitDots = [];
  const orbitSegments = 256;
  const orbitEdge = new Float32Array(orbitSegments);
  const fullTurn = Math.PI * 2;
  const orbitSize = 480;
  const aperture = 100;
  let footerPhase = 0;

  function initializeOrbit() {
    // Offset alternate rows to form a 45-degree halftone screen.
    const pitch = 7;
    for (let row = 0; row * pitch / 2 < orbitSize; row++) {
      const y = row * pitch / 2 - orbitSize / 2;
      for (let x = (row % 2) * pitch / 2 - orbitSize / 2; x < orbitSize / 2; x += pitch) {
        const distance = Math.hypot(x, y);
        if (distance < aperture - pitch || distance > orbitSize / 2) continue;
        const angle = (Math.atan2(y, x) / fullTurn + 1) % 1;
        const segment = angle * orbitSegments;
        const index = Math.floor(segment);
        orbitDots.push({ x, y, distance, index, next: (index + 1) % orbitSegments, mix: segment - index });
      }
    }
  }

  function orbitLobe(angle, peak, sharpness) {
    return Math.exp((Math.cos(angle - peak) - 1) * sharpness);
  }

  function drawOrbit() {
    const scale = footerCanvas.width / orbitSize;
    const center = footerCanvas.width / 2;
    footerContext.setTransform(scale, 0, 0, scale, center, center);
    footerContext.fillStyle = root.dataset.theme === 'light' ? '#fffafb' : '#eee6ff';
    const drift = Math.sin(footerPhase * 2);
    for (let i = 0; i < orbitSegments; i++) {
      const angle = i * fullTurn / orbitSegments - footerPhase;
      orbitEdge[i] = 112 + 4 * Math.cos(3 * angle + footerPhase)
        + 62 * orbitLobe(angle, 3.25 + .12 * drift, 78)
        + 66 * orbitLobe(angle, 3.93 - .18 * drift, 32)
        + (42 + 8 * drift) * orbitLobe(angle, .89 + .12 * drift, 13)
        + 13 * orbitLobe(angle, 6.02, 30);
    }

    footerContext.beginPath();
    for (const dot of orbitDots) {
      const edge = orbitEdge[dot.index] + (orbitEdge[dot.next] - orbitEdge[dot.index]) * dot.mix;
      const falloff = Math.max(0, 1 - Math.max(0, dot.distance - edge) / 72);
      const radius = 3.65 * Math.pow(falloff, 1.65);
      if (radius < .12) continue;
      footerContext.moveTo(dot.x + radius, dot.y);
      footerContext.arc(dot.x, dot.y, radius, 0, fullTurn);
    }
    footerContext.fill();
    footerContext.globalCompositeOperation = 'destination-out';
    footerContext.beginPath();
    footerContext.arc(0, 0, aperture, 0, fullTurn);
    footerContext.fill();
    footerContext.globalCompositeOperation = 'source-over';
    footerContext.resetTransform();
  }

  const blackHoleWidth = 512;
  const blackHoleHeight = 144;
  const shadowRadius = 81;
  const blackHoleSectors = 24;
  const blackHolePaths = [];
  let footerPalette;

  function initializeBlackHole() {
    const scale = 3;
    footerCanvas.width = blackHoleWidth * scale;
    footerCanvas.height = blackHoleHeight * scale;
    for (let i = 0; i < blackHoleSectors; i++) {
      blackHolePaths.push([new Path2D(), new Path2D(), new Path2D()]);
    }

    const pitch = 3.7;
    const rowHeight = pitch * Math.sqrt(3) / 2;
    for (let row = 0; row * rowHeight < blackHoleHeight; row++) {
      const y = -row * rowHeight;
      for (let col = 0; col * pitch < blackHoleWidth; col++) {
        const x = (col + (row % 2) / 2) * pitch - blackHoleWidth / 2;
        const radius = Math.hypot(x, y);
        if (radius < shadowRadius) continue;
        const rimDistance = (radius - shadowRadius - 5) / 8;
        const haloDistance = (radius - shadowRadius - 19) / 17;
        const rim = Math.exp(-(rimDistance ** 2));
        const halo = Math.exp(-(haloDistance ** 2));
        const diskRadius = Math.hypot(x / 223, y / 24);
        const diskEdge = Math.max(0, Math.min(1, (1.10 - diskRadius) / .15));
        const disk = diskEdge * Math.exp(-(((diskRadius - .76) / .27) ** 2));
        const density = Math.min(1, rim + .48 * halo + .94 * disk);
        const threshold = (matrix[row % 4][col % 4] + .5) / 16;
        if (density < .07 + .36 * threshold) continue;
        const dotRadius = pitch * (.19 + .31 * density - .06 * threshold);
        const angle = (Math.atan2(y, x) + fullTurn) % fullTurn;
        const sector = Math.floor(angle / fullTurn * blackHoleSectors);
        const tone = density > .77 ? 2 : density > .42 ? 1 : 0;
        const path = blackHolePaths[sector][tone];
        path.moveTo(x + dotRadius, y);
        path.arc(x, y, dotRadius, 0, fullTurn);
      }
    }
  }

  function drawBlackHole() {
    const scale = footerCanvas.width / blackHoleWidth;
    footerContext.save();
    footerContext.setTransform(scale, 0, 0, scale, footerCanvas.width / 2, footerCanvas.height);
    footerContext.fillStyle = '#100d17';
    footerContext.beginPath();
    footerContext.arc(0, 0, shadowRadius, Math.PI, fullTurn);
    footerContext.fill();
    blackHolePaths.forEach((paths, sector) => {
      const angle = (sector + .5) * fullTurn / blackHoleSectors;
      footerContext.globalAlpha = .82 + .18 * Math.cos(angle + 1.1 + footerPhase);
      paths.forEach((path, tone) => {
        footerContext.fillStyle = footerPalette[tone];
        footerContext.fill(path);
      });
    });
    footerContext.restore();
  }

  function auroraField(u, v) {
    const center = 0.29 + 0.075 * Math.sin(v * 7) + 0.025 * Math.sin(v * 16);
    const envelope = Math.exp(-Math.pow((u - center) / 0.23, 2));
    const folds = Math.pow(0.5 + 0.5 * Math.sin(u * 39 + Math.sin(v * 6) * 2.3), 2);
    const heightFade = Math.max(0, Math.sin(Math.PI * Math.min(1, v * 0.98)));
    const density = envelope * (0.07 + folds * 0.78) * Math.pow(heightFade, 0.6);
    return { density, tone: folds > 0.88 ? 2 : folds > 0.5 ? 1 : 0 };
  }

  function initializeAurora() {
    for (let y = 0; y < footerCanvas.height; y += 3) {
      for (let x = 0; x < footerCanvas.width; x += 3) {
        const threshold = (matrix[(y / 3) % 4][(x / 3) % 4] + 0.5) / 16;
        const field = auroraField(x / footerCanvas.width, y / footerCanvas.height);
        if (field.density > threshold) auroraDots.push({ x, y, tone: field.tone });
      }
    }
  }

  function drawFooter() {
    if (!footerInitialized) return;
    footerContext.clearRect(0, 0, footerCanvas.width, footerCanvas.height);
    if (selectedFooter === 'orbit') {
      drawOrbit();
      return;
    }
    if (selectedFooter === 'black-hole') {
      drawBlackHole();
      return;
    }
    for (const dot of auroraDots) {
      footerContext.fillStyle = footerPalette[dot.tone];
      footerContext.fillRect(dot.x, dot.y, 2, 2);
    }
  }

  const earned = new Set();
  const notificationQueue = [];
  const achievementTitles = {
    escape: 'Escape Velocity',
    wake: 'Catnap Interrupted',
    peek: 'Peekaboo'
  };
  const notice = document.querySelector('.escape-notice');
  const chime = document.querySelector('#escape-chime');
  const artLabel = footer.querySelector('.footer-art-label');
  const spinControl = footer.querySelector('.footer-artwork');
  if (selectedFooter === 'aurora') {
    spinControl.disabled = true;
    spinControl.setAttribute('aria-hidden', 'true');
    artLabel.textContent = 'Aurora';
  }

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
    if (id === 'escape' && canSpinFooter) {
      artLabel.textContent = '✦ Escape Velocity';
      footer.classList.add('star-escaping');
      setTimeout(() => footer.classList.remove('star-escaping'), 5500);
    }
  }
  document.addEventListener('cat-achievement', event => unlockAchievement(event.detail));

  let lastReducedMotionClick = 0;
  const footerSpin = { boost: 0, frame: 0, previous: 0 };
  const footerSpinPerClick = 6;
  const footerSpinCeiling = 26;
  const footerSpinDecay = 1.35;
  const footerTurnPerBoost = 1.45;
  function syncFooterSpin() {
    cancelAnimationFrame(footerSpin.frame);
    footerSpin.frame = 0;
    footerSpin.previous = 0;
    if (footerInitialized && footerVisible && !document.hidden && !reducedMotion.matches && canSpinFooter) {
      footerSpin.frame = requestAnimationFrame(stepFooterSpin);
    }
  }
  document.addEventListener('visibilitychange', syncFooterSpin);
  reducedMotion.addEventListener('change', syncFooterSpin);
  function stepFooterSpin(time) {
    footerSpin.frame = 0;
    if (!footerVisible || document.hidden || reducedMotion.matches) return;
    const delta = time - footerSpin.previous;
    if (!footerSpin.previous || delta >= 1000 / 30) {
      const elapsed = footerSpin.previous ? Math.min(delta / 1000, .1) : 0;
      footerSpin.previous = time;
      footerPhase = (footerPhase + (.16 + footerSpin.boost * footerTurnPerBoost) * elapsed) % fullTurn;
      footerSpin.boost *= Math.exp(-footerSpinDecay * elapsed);
      if (footerSpin.boost < .02) footerSpin.boost = 0;
      drawFooter();
    }
    footerSpin.frame = requestAnimationFrame(stepFooterSpin);
  }
  footer.addEventListener('click', event => {
    const control = event.target.closest('a, button');
    if (!canSpinFooter || (control && control !== spinControl)) return;
    if (reducedMotion.matches) {
      const now = performance.now();
      footerSpin.boost *= Math.exp(-footerSpinDecay * (now - lastReducedMotionClick) / 1000);
      lastReducedMotionClick = now;
    }
    footerSpin.boost = Math.min(footerSpin.boost + footerSpinPerClick, footerSpinCeiling);
    if (footerSpin.boost === footerSpinCeiling) unlockAchievement('escape');
    syncFooterSpin();
  });

  function initializeFooter() {
    if (footerInitialized || !footerContext) return;
    if (selectedFooter === 'orbit') initializeOrbit();
    else if (selectedFooter === 'black-hole') initializeBlackHole();
    else initializeAurora();
    footerInitialized = true;
    if (selectedFooter === 'orbit') {
      const resizeOrbit = () => {
        const size = Math.max(1, Math.round(footerCanvas.clientWidth * Math.min(devicePixelRatio, 2)));
        if (footerCanvas.width === size && footerCanvas.height === size) return;
        footerCanvas.width = size;
        footerCanvas.height = size;
        drawFooter();
      };
      resizeOrbit();
      new ResizeObserver(resizeOrbit).observe(footerCanvas);
    } else {
      drawFooter();
    }
    syncFooterSpin();
  }
  syncTheme();
  if ('IntersectionObserver' in window) {
    const artworkObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.target === canvas) initializeDither();
        else initializeFooter();
        artworkObserver.unobserve(entry.target);
      }
    }, { rootMargin: '600px' });
    artworkObserver.observe(canvas);
    if (hasFooterCanvas) artworkObserver.observe(footer);
  } else {
    initializeDither();
    if (hasFooterCanvas) initializeFooter();
  }

  syncDitherAnimation();
})();
