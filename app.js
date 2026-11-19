(() => {
  const content = window.portfolioContent;
  const root = document.documentElement;
  const icons = {
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 7a4.3 4.3 0 0 0-.1-3.4S17.4 3.3 15 5a11 11 0 0 0-6 0C6.6 3.3 5.6 3.6 5.6 3.6A4.3 4.3 0 0 0 5.5 7a4.7 4.7 0 0 0-1.3 3.4c0 4.7 2.9 5.7 5.6 6A3 3 0 0 0 9 19v3"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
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
      fragment.append(document.createTextNode(text.slice(cursor, end)));
      const tail = document.createElement('span');
      tail.className = 'inline-sticker-tail';
      tail.append(createStickerArt(sticker, 'inline-sticker'));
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
    link.innerHTML = `<span class="contact-icon">${svgIcon(contact.icon)}</span><span class="contact-card-copy"><span class="contact-card-label"></span><span class="contact-handle"></span></span><span class="contact-arrow" aria-hidden="true">↗</span>`;
    link.querySelector('.contact-card-label').textContent = contact.label;
    link.querySelector('.contact-handle').textContent = contact.handle;
    return link;
  }));
  document.querySelector('.footer-hello').href = `mailto:${content.email}`;

  const profile = document.querySelector('#profile-details');
  const education = document.createElement('div');
  education.className = 'education-list';
  education.innerHTML = '<h3 class="profile-heading">Learning the foundations</h3>';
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
  experience.innerHTML = '<h3 class="profile-heading">Sharing what I’ve learned</h3><h4></h4><span class="experience-org"></span><p></p><span class="micro-label"></span>';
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
    item.innerHTML = '<span aria-hidden="true">✧</span><div><h4></h4><p></p></div>';
    item.querySelector('h4').textContent = highlight.title;
    item.querySelector('p').textContent = highlight.description;
    return item;
  }));
  document.querySelector('#local-time').textContent = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit'
  }).format(new Date()) + ' IST';

  const themeToggle = document.querySelector('.theme-toggle');
  function syncTheme() {
    const light = root.dataset.theme === 'light';
    themeToggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    themeToggle.setAttribute('aria-pressed', String(light));
    themeToggle.title = themeToggle.getAttribute('aria-label');
    document.querySelector('meta[name="theme-color"]').content = light ? '#f7f7f5' : '#08090b';
    drawDither();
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

  const projectDialog = document.querySelector('#project-dialog');
  const previews = {
    system: '<div class="diagram-system"><span>Tokens</span><i>→</i><span>Components</span><i>→</i><span>Experience</span></div>',
    terminal: '<div class="diagram-terminal"><span><em>~/workbench</em> $ build something useful</span><br><span>✓ fewer steps</span><br><span>✓ a little more flow</span></div>',
    hardware: '<div class="diagram-system"><span>USB / HID</span><i>→</i><span>Linux CLI</span><i>→</i><span>Per-key RGB</span></div>',
    search: '<div class="diagram-system"><span>Postgres</span><i>⇄</i><span>Redis × 3</span><i>→</i><span>Top-K</span></div>',
    learning: '<div class="diagram-system"><span>Diagnostic</span><i>→</i><span>Mastery</span><i>→</i><span>Learning path</span></div>',
    network: '<div class="diagram-system"><span>TCP socket</span><i>→</i><span>Worker pool</span><i>→</i><span>HTTP/1.1</span></div>',
    evaluation: '<div class="diagram-system"><span>Typed action</span><i>→</i><span>Environment</span><i>→</i><span>Reward</span></div>',
    automation: '<div class="diagram-system"><span>Instruction</span><i>→</i><span>Agent tools</span><i>→</i><span>Browser</span></div>',
    interaction: '<div class="diagram-interaction"><span>✳</span><i></i><span>⌘</span><i></i><span>↗</span></div>'
  };
  function openProject(project) {
    for (const key of ['type', 'summary', 'problem', 'approach', 'decision']) {
      document.querySelector(`#dialog-${key}`).textContent = project[key];
    }
    document.querySelector('#dialog-project-sticker').replaceChildren(createStickerArt(project.sticker));
    document.querySelector('#dialog-title').textContent = project.name;
    document.querySelector('#dialog-status').textContent = project.status.toUpperCase();
    document.querySelector('#dialog-preview').innerHTML = previews[project.preview] || previews.system;
    document.querySelector('#dialog-tags').replaceChildren(...project.tags.map(tag => {
      const element = document.createElement('span');
      element.textContent = tag;
      return element;
    }));
    const evidence = document.querySelector('#dialog-evidence');
    evidence.textContent = project.evidence || '';
    evidence.hidden = !project.evidence;
    document.querySelector('#dialog-links').replaceChildren(...project.links.map(item => {
      const link = document.createElement('a');
      link.href = publicLink(item.url);
      link.textContent = item.label + ' ↗';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }));
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
  }
  document.querySelector('#project-list').replaceChildren(...content.projects.map((project, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'project-row';
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<span class="project-sticker" aria-hidden="true"></span><span class="project-text"><span class="project-name"></span><span class="project-description"></span></span><span class="project-end"><span class="project-number"></span><span class="project-arrow" aria-hidden="true">↗</span></span>';
    button.querySelector('.project-sticker').append(createStickerArt(project.sticker));
    button.querySelector('.project-number').textContent = `0${index + 1}`;
    button.querySelector('.project-name').textContent = project.name;
    button.querySelector('.project-description').textContent = project.description;
    button.addEventListener('click', () => openProject(project));
    return button;
  }));
  document.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());

  const commandDialog = document.querySelector('#command-dialog');
  const showCommands = () => {
    if (root.classList.contains('is-loading')) return;
    if (!commandDialog.open && !projectDialog.open) commandDialog.showModal();
  };
  document.querySelector('.command-trigger').addEventListener('click', showCommands);
  document.querySelector('.command-close').addEventListener('click', () => commandDialog.close());
  document.querySelectorAll('.command-links a').forEach(link => link.addEventListener('click', () => commandDialog.close()));
  document.querySelector('.command-theme').addEventListener('click', () => {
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
  for (const dialog of [projectDialog, commandDialog]) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }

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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
  const footer = document.querySelector('#site-footer');
  let footerVisible = !('IntersectionObserver' in window);
  let footerInitialized = false;
  if ('IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      footerVisible = entries[0].isIntersecting;
      root.classList.toggle('footer-in-view', footerVisible);
      syncFooterSpin();
    });
    footerObserver.observe(footer);
  }

  const bottomBlur = document.querySelector('.bottom-blur');
  const BOTTOM_BLUR_FADE_DISTANCE = 220;
  let bottomBlurFrame = null;
  function syncBottomBlur() {
    bottomBlurFrame = null;
    const remaining = root.scrollHeight - (window.scrollY + window.innerHeight);
    const strength = Math.min(Math.max(remaining / BOTTOM_BLUR_FADE_DISTANCE, 0), 1);
    bottomBlur.style.setProperty('--bottom-blur-strength', strength.toFixed(3));
  }
  function scheduleBottomBlurSync() {
    if (bottomBlurFrame === null) bottomBlurFrame = requestAnimationFrame(syncBottomBlur);
  }
  window.addEventListener('scroll', scheduleBottomBlurSync, { passive: true });
  window.addEventListener('resize', scheduleBottomBlurSync);
  syncBottomBlur();

  const footerCanvas = document.querySelector('#footer-dither');
  const footerContext = footerCanvas.getContext('2d');
  const footerFields = new Map();
  const footerStyles = {
    orbit: {
      label: 'FOLLOW A LITTLE CURIOSITY / 002',
      dark: ['#28213e', '#67568e', '#c1b4e0'],
      light: ['#d4cce3', '#9b86b9', '#69538b']
    },
    aurora: {
      label: 'THERE IS ALWAYS MORE TO EXPLORE / 003',
      dark: ['#133b35', '#347a6c', '#9dd8bc'],
      light: ['#c4ddd1', '#76a692', '#3c7563']
    }
  };
  const selectedFooter = Object.hasOwn(footerStyles, content.footerStyle) ? content.footerStyle : 'orbit';

  function orbitShape(u, v) {
    const x = (u - 0.5) / 0.41;
    const y = (v - 0.64) / 0.32;
    const radius = Math.hypot(x, y);
    const rings = Math.exp(-Math.pow((radius - 0.92) / 0.065, 2)) * 0.78
      + Math.exp(-Math.pow((radius - 0.69) / 0.04, 2)) * 0.37
      + Math.exp(-Math.pow((radius - 1.16) / 0.025, 2)) * 0.28;
    const nucleus = Math.exp(-x * x * 45 - y * y * 45) * 0.68;
    return { rings, nucleus, angle: Math.atan2(y, x) };
  }

  const orbitResult = { density: 0, tone: 0 };
  function orbitTone(shape, phase) {
    const light = 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(shape.angle + 1.1 + phase));
    const density = Math.min(0.95, shape.rings * light + shape.nucleus);
    orbitResult.density = density;
    orbitResult.tone = light > 0.84 ? 2 : light > 0.57 ? 1 : 0;
    return orbitResult;
  }

  function auroraField(u, v) {
    const center = 0.29 + 0.075 * Math.sin(v * 7) + 0.025 * Math.sin(v * 16);
    const envelope = Math.exp(-Math.pow((u - center) / 0.23, 2));
    const folds = Math.pow(0.5 + 0.5 * Math.sin(u * 39 + Math.sin(v * 6) * 2.3), 2);
    const heightFade = Math.max(0, Math.sin(Math.PI * Math.min(1, v * 0.98)));
    const density = envelope * (0.07 + folds * 0.78) * Math.pow(heightFade, 0.6);
    return { density, tone: folds > 0.88 ? 2 : folds > 0.5 ? 1 : 0 };
  }

  function footerCells() {
    if (footerFields.has(selectedFooter)) return footerFields.get(selectedFooter);
    const width = footerCanvas.width;
    const height = footerCanvas.height;
    const cells = [];
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        const threshold = (matrix[(y / 3) % 4][(x / 3) % 4] + 0.5) / 16;
        if (selectedFooter === 'orbit') {
          const shape = orbitShape(x / width, y / height);
          if (Math.min(0.95, shape.rings + shape.nucleus) > threshold) cells.push({ x, y, threshold, ...shape });
        } else {
          const field = auroraField(x / width, y / height);
          if (field.density > threshold) cells.push({ x, y, threshold, ...field });
        }
      }
    }
    footerFields.set(selectedFooter, cells);
    return cells;
  }

  let footerPhase = 0;
  let footerDots;
  const footerToneCounts = new Uint32Array(3);
  function drawFooter() {
    if (!footerInitialized) return;
    const colors = footerStyles[selectedFooter][root.dataset.theme === 'light' ? 'light' : 'dark'];
    const dots = footerDots;
    footerToneCounts.fill(0);
    footerCells().forEach(cell => {
      const field = selectedFooter === 'orbit' ? orbitTone(cell, footerPhase) : cell;
      if (field.density > cell.threshold) {
        dots[field.tone][footerToneCounts[field.tone]++] = cell.x;
        dots[field.tone][footerToneCounts[field.tone]++] = cell.y;
      }
    });
    footerContext.clearRect(0, 0, footerCanvas.width, footerCanvas.height);
    dots.forEach((tone, index) => {
      footerContext.fillStyle = colors[index];
      for (let i = 0; i < footerToneCounts[index]; i += 2) footerContext.fillRect(tone[i], tone[i + 1], 2, 2);
    });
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
  const spinControl = footer.querySelector('.footer-spin-control');
  spinControl.hidden = selectedFooter !== 'orbit';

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
    if (id === 'escape') {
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
    if (footerInitialized && footerVisible && !document.hidden && !reducedMotion.matches && footerSpin.boost > 0) {
      footerSpin.frame = requestAnimationFrame(stepFooterSpin);
    }
  }
  document.addEventListener('visibilitychange', syncFooterSpin);
  reducedMotion.addEventListener('change', syncFooterSpin);
  function stepFooterSpin(time) {
    footerSpin.frame = 0;
    if (!footerVisible || document.hidden || reducedMotion.matches) return;
    const bounds = footer.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= root.clientHeight) return;
    const elapsed = footerSpin.previous ? Math.min((time - footerSpin.previous) / 1000, 0.05) : 0;
    footerSpin.previous = time;
    footerPhase = (footerPhase + footerSpin.boost * footerTurnPerBoost * elapsed) % (Math.PI * 2);
    footerSpin.boost *= Math.exp(-footerSpinDecay * elapsed);
    const settled = footerSpin.boost < 0.02;
    if (settled) footerSpin.boost = 0;
    footerCanvas.getAnimations().forEach(animation => { animation.playbackRate = 1 + footerSpin.boost; });
    if (settled) footer.style.removeProperty('--footer-flare');
    else footer.style.setProperty('--footer-flare', Math.min(1, footerSpin.boost / 12).toFixed(3));
    drawFooter();
    footerSpin.frame = settled ? 0 : requestAnimationFrame(stepFooterSpin);
  }
  footer.addEventListener('click', event => {
    const control = event.target.closest('a, button');
    if (control && control !== spinControl) return;
    if (reducedMotion.matches) {
      const now = performance.now();
      footerSpin.boost *= Math.exp(-footerSpinDecay * (now - lastReducedMotionClick) / 1000);
      lastReducedMotionClick = now;
    }
    footerSpin.boost = Math.min(footerSpin.boost + footerSpinPerClick, footerSpinCeiling);
    if (selectedFooter === 'orbit' && footerSpin.boost === footerSpinCeiling) unlockAchievement('escape');
    syncFooterSpin();
  });

  function initializeFooter() {
    if (footerInitialized) return;
    const capacity = footerCells().length * 2;
    footerDots = Array.from({ length: 3 }, () => new Float32Array(capacity));
    footerInitialized = true;
    drawFooter();
    syncFooterSpin();
  }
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
    artworkObserver.observe(footer);
  } else {
    initializeDither();
    initializeFooter();
  }

  footer.dataset.footerStyle = selectedFooter;
  artLabel.textContent = footerStyles[selectedFooter].label;
  syncTheme();
  syncDitherAnimation();
})();
