(() => {
  const content = window.portfolioContent;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const icons = {
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 7a4.3 4.3 0 0 0-.1-3.4S17.4 3.3 15 5a11 11 0 0 0-6 0C6.6 3.3 5.6 3.6 5.6 3.6A4.3 4.3 0 0 0 5.5 7a4.7 4.7 0 0 0-1.3 3.4c0 4.7 2.9 5.7 5.6 6A3 3 0 0 0 9 19v3"/>',
    githubMark: '<path transform="scale(1.5)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>',
    learnpathMark: '<rect width="24" height="24" rx="6.5"/><path class="badge-logo" transform="translate(4.6 7.32) scale(.02176)" d="M210 100L480 100V148C480 153.8 477.7 159.4 473.6 163.6C469.4 167.7 463.8 170 458 170H232C226.2 170 220.6 167.7 216.4 163.6C212.3 159.4 210 153.8 210 148V100ZM102 0L228 0C233.8 0 239.4 2.3 243.6 6.4C247.7 10.6 250 16.2 250 22V100H80V22C80 16.2 82.3 10.6 86.4 6.4C90.6 2.3 96.2 0 102 0ZM22 90H80L80 380H22C16.2 380 10.6 377.7 6.4 373.6C2.3 369.4 0 363.8 0 358L0 112C0 106.2 2.3 100.6 6.4 96.4C10.6 92.3 16.2 90 22 90ZM80 360H600V408C600 413.8 597.7 419.4 593.6 423.6C589.4 427.7 583.8 430 578 430H102C96.2 430 90.6 427.7 86.4 423.6C82.3 419.4 80 413.8 80 408V360ZM600 100H658C663.8 100 669.4 102.3 673.6 106.4C677.7 110.6 680 116.2 680 122V368C680 373.8 677.7 379.4 673.6 383.6C669.4 387.7 663.8 390 658 390H600V100ZM472 0L598 0C603.8 0 609.4 2.3 613.6 6.4C617.7 10.6 620 16.2 620 22V100H450V22C450 16.2 452.3 10.6 456.4 6.4C460.6 2.3 466.2 0 472 0ZM310 170H390V360H310V170ZM250 78C250 94.4 254 100 272 100H250V78ZM450 78C450 94.4 446 100 428 100H450V78ZM310 192C310 175.6 306 170 288 170H310V192ZM390 192C390 175.6 394 170 412 170H390V192ZM210 122C210 105.6 206 100 188 100H210V122ZM80 68C80 84.4 76 90 58 90H80V68ZM80 122C80 105.6 84 100 102 100H80V122ZM80 338C80 354.4 84 360 102 360H80V338ZM80 402C80 385.6 76 380 58 380H80V402ZM600 412C600 395.6 604 390 622 390H600V412ZM310 338C310 354.4 306 360 288 360H310V338ZM390 338C390 354.4 394 360 412 360H390V338ZM600 338C600 354.4 596 360 578 360H600V338ZM620 78C620 94.4 624 100 642 100H620V78ZM480 122C480 105.6 484 100 502 100H480V122ZM600 122C600 105.6 596 100 578 100H600V122Z"/>',
    arrow: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/>',
    fork: '<circle cx="6" cy="5.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><circle cx="12" cy="18.5" r="2.5"/><path d="M6 8v1.5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8m-6 3.5V16"/>'
  };
  const svgIcon = name => name === 'x' ? '<img class="x-brand-icon" src="assets/brand/x-logo.svg" width="16" height="16" alt="" aria-hidden="true">' : `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.layers}</svg>`;
  const stickerKeys = new Set(['kreo', 'typeahead', 'learnpath', 'http', 'traffic', 'portfolio', 'browser-agent', 'database', 'tools']);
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
      const punctuation = text.slice(end).match(/^[,.;:!?]+/)?.[0] ?? '';
      cursor = end + punctuation.length;
      tail.append(document.createTextNode(text.slice(lastWordStart, cursor)), slot);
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
  document.querySelectorAll('.footer-poster-hello').forEach(link => {
    link.href = `mailto:${content.email}`;
  });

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
  const projectLetterTemplate = document.querySelector('#project-letter-template');

  function createLetter({ title, paragraphs, link, signature }) {
    const letter = projectLetterTemplate.content.firstElementChild.cloneNode(true);
    letter.querySelector('.letter-title').textContent = title;
    letter.querySelector('.letter-signature').textContent = signature;
    letter.querySelector('.letter-body').append(...paragraphs.map(text => {
      const paragraph = document.createElement('p');
      const [before, after] = text.split(link.text);
      paragraph.append(before);
      if (after !== undefined) {
        const anchor = document.createElement('a');
        anchor.href = link.url;
        anchor.textContent = link.text;
        paragraph.append(anchor, after);
      }
      return paragraph;
    }));
    return letter;
  }

  function fillCaseStudy(panel, project) {
    for (const key of ['status', 'summary', 'problem', 'approach', 'decision']) {
      panel.querySelector(`.project-${key}`).textContent = project[key];
    }
    panel.querySelector('.project-diagram-title').textContent = project.diagram.title;
    panel.querySelector('.project-steps').append(...project.diagram.steps.map(([label, detail], index) => {
      const step = document.createElement('li');
      step.style.setProperty('--order', index);
      const name = document.createElement('strong');
      name.textContent = label;
      const description = document.createElement('span');
      description.textContent = detail;
      step.append(name, description);
      return step;
    }));
  }

  function createProjectDetails(project) {
    const panel = projectDetailsTemplate.content.firstElementChild.cloneNode(true);
    if (project.letter) {
      panel.querySelectorAll('.project-status, .project-summary, .diagram, .case-study').forEach(section => section.remove());
      panel.querySelector('.project-details-content').prepend(createLetter(project.letter));
    } else fillCaseStudy(panel, project);
    panel.querySelector('.tags').append(...project.tags.map(tag => {
      const element = document.createElement('li');
      element.textContent = tag;
      return element;
    }));
    panel.querySelector('.project-evidence').hidden = !project.evidence;
    panel.querySelector('.project-benchmark').textContent = project.evidence || '';
    const links = panel.querySelector('.project-links');
    links.hidden = !project.links.length;
    links.append(...project.links.map(item => createLinkTile(item, project.repo)));
    if (project.repo && showsRepoStats('status')) panel.querySelector('.project-status').append(createRepoStats(project.repo, 'status'));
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

  function createPullLink(pull) {
    const link = document.createElement('a');
    link.className = 'oss-pull';
    link.href = publicLink(`https://github.com/${pull.repo}/pull/${pull.number}`);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = '<span class="oss-state"></span><span class="oss-title"></span><span class="oss-ref"></span>';
    const state = link.querySelector('.oss-state');
    state.dataset.state = pull.state;
    state.textContent = pull.state === 'merged' ? 'Merged' : 'Open';
    link.querySelector('.oss-title').textContent = pull.title;
    link.querySelector('.oss-ref').textContent = `${pull.repo.split('/')[1]} #${pull.number}`;
    return link;
  }

  function createLinkTile({ url, label, language, logo }, repo) {
    const tile = document.createElement('a');
    tile.className = 'link-tile';
    tile.href = publicLink(url);
    tile.target = '_blank';
    tile.rel = 'noopener noreferrer';
    const { hostname, pathname } = new URL(url);
    const isGithub = hostname === 'github.com';
    const [owner, name] = pathname.slice(1).split('/');
    tile.innerHTML = `<span class="link-tile-mark">${svgIcon(isGithub ? 'githubMark' : logo)}</span>
      <span class="link-tile-copy"><span class="link-tile-owner"></span><strong class="link-tile-name"></strong><span class="link-tile-meta"></span></span>
      <span class="link-tile-action"><span class="link-tile-label"></span><span class="link-tile-arrow">${svgIcon('arrow')}${svgIcon('arrow')}</span></span>`;
    tile.querySelector('.link-tile-owner').textContent = isGithub ? owner : 'Live site';
    tile.querySelector('.link-tile-name').textContent = isGithub ? name : hostname;
    tile.querySelector('.link-tile-label').textContent = label;
    const meta = tile.querySelector('.link-tile-meta');
    if (language) {
      const languageName = document.createElement('span');
      languageName.className = 'link-tile-language';
      languageName.dataset.language = language;
      languageName.textContent = language;
      meta.append(languageName);
    }
    if (isGithub && repo?.slug === `${owner}/${name}`) meta.append(createRepoStats(repo, 'tile'));
    meta.hidden = !meta.childElementCount;
    return tile;
  }

  async function refreshRepoStats() {
    for (const { repo } of [...content.projects, ...content.openSource].filter(entry => entry.repo)) {
      const counts = await loadRepoCounts(repo.slug);
      if (!counts) continue;
      document.querySelectorAll(`.repo-stats[data-repo="${repo.slug}"] .repo-stat`).forEach(stat => {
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

  // One panel per list stays open; opening another closes it and keeps the new heading in view.
  function createAccordion(list) {
    let expanded;
    let pendingResize;

    function settleResize(openedButton) {
      const transitions = list.getAnimations({ subtree: true })
        .filter(animation => animation.transitionProperty === 'grid-template-rows');
      const resize = Promise.allSettled(transitions.map(transition => transition.finished));
      pendingResize = resize;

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
          if (pendingResize !== resize) return;
          root.classList.remove('projects-resizing');
        }));
      });
    }

    function toggle(button, panel) {
      cancelProjectScroll();
      root.classList.add('projects-resizing');
      const previous = expanded;
      if (previous) {
        previous.button.setAttribute('aria-expanded', 'false');
        previous.panel.inert = true;
        expanded = null;
      }
      if (previous?.button !== button) {
        button.setAttribute('aria-expanded', 'true');
        panel.inert = false;
        expanded = { button, panel };
      }
      settleResize(expanded?.button);
    }

    return function bind(button, panel, startOpen = false) {
      button.setAttribute('aria-expanded', String(startOpen));
      panel.inert = !startOpen;
      if (startOpen) expanded = { button, panel };
      button.addEventListener('click', () => toggle(button, panel));
    };
  }
  const bindProject = createAccordion(projectList);
  const bindContribution = createAccordion(ossList);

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
    bindProject(button, panel, Boolean(project.expanded));
    heading.append(button);
    entry.append(heading, panel);
    return entry;
  }));

  ossList.replaceChildren(...content.openSource.map((project, index) => {
    const entry = document.createElement('li');
    entry.innerHTML = '<h3 class="project-heading"><button class="project-row oss-row" type="button"><span class="project-name oss-name"></span><span class="project-open" aria-hidden="true"></span></button></h3><div class="project-details" role="region"><div class="project-details-content oss-details"><p class="oss-about"><a class="oss-repo-link" target="_blank" rel="noopener noreferrer"></a></p><ul class="oss-pulls" role="list"></ul></div></div>';
    const button = entry.querySelector('.oss-row');
    const name = entry.querySelector('.oss-name');
    const panel = entry.querySelector('.project-details');
    name.id = `oss-name-${index}`;
    name.textContent = project.repoTitle;
    panel.id = `oss-details-${index}`;
    panel.setAttribute('aria-labelledby', name.id);
    button.setAttribute('aria-labelledby', name.id);
    button.setAttribute('aria-controls', panel.id);
    const about = entry.querySelector('.oss-about');
    about.prepend(document.createTextNode(`${project.about}. `));
    const repoLink = about.querySelector('.oss-repo-link');
    repoLink.href = publicLink(project.url);
    repoLink.textContent = 'View on GitHub';
    if (project.repo) about.append(createRepoStats(project.repo, 'upstream'));
    entry.querySelector('.oss-pulls').append(...project.pulls.map((pull, index) => {
      const item = document.createElement('li');
      item.style.setProperty('--order', index);
      item.append(createPullLink(pull));
      return item;
    }));
    bindContribution(button, panel);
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
