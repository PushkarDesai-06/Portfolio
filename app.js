(() => {
  const content = window.portfolioContent;
  const root = document.documentElement;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = {
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h1m3 0h1m3 0h1m3 0h1M6 12h1m3 0h1m3 0h1m3 0h1M7 16h10"/>',
    route: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M5 8v6a4 4 0 0 0 4 4h8M7 6h8a4 4 0 0 1 4 4v6"/>',
    wave: '<path d="M2 12c3-10 5 10 8 0s5 10 8 0 4 0 4 0"/>',
    browser: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 6.5h.01m3 0h.01m3 0h.01m-3 7 3 3 3-3"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6A4.7 4.7 0 0 0 18.5 7a4.3 4.3 0 0 0-.1-3.4S17.4 3.3 15 5a11 11 0 0 0-6 0C6.6 3.3 5.6 3.6 5.6 3.6A4.3 4.3 0 0 0 5.5 7a4.7 4.7 0 0 0-1.3 3.4c0 4.7 2.9 5.7 5.6 6A3 3 0 0 0 9 19v3"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
    x: '<path d="m4 4 16 16M20 4 4 20"/>',
    spark: '<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3Z"/>'
  };
  const svgIcon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.layers}</svg>`;
  const safeText = (element, text) => { element.textContent = text; };

  document.querySelectorAll('[data-content]').forEach(element => {
    const value = content[element.dataset.content];
    if (typeof value === 'string') safeText(element, value);
  });
  document.title = `${content.name} / Systems, software & design`;
  document.querySelector('#about-paragraphs').replaceChildren(...content.about.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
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
  function toggleTheme() {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
    syncTheme();
  }
  themeToggle.addEventListener('click', toggleTheme);

  document.querySelectorAll('[data-sticker]').forEach(button => {
    button.addEventListener('click', () => {
      if (reducedMotion()) return;
      button.classList.remove('nudge');
      void button.offsetWidth;
      button.classList.add('nudge');
      const star = document.querySelector('.desk-star');
      star.classList.remove('glitch');
      void star.offsetWidth;
      star.classList.add('glitch');
    });
    button.addEventListener('animationend', () => button.classList.remove('nudge'));
  });
  document.querySelector('.desk-star').addEventListener('animationend', event => event.currentTarget.classList.remove('glitch'));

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
    button.innerHTML = `<span class="project-icon">${svgIcon(project.icon)}</span><span class="project-text"><span class="project-name"></span><span class="project-description"></span></span><span class="project-end"><span class="project-number">0${index + 1}</span><span class="project-arrow" aria-hidden="true">↗</span></span>`;
    button.querySelector('.project-name').textContent = project.name;
    button.querySelector('.project-description').textContent = project.description;
    button.addEventListener('click', () => openProject(project));
    return button;
  }));
  document.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());

  const commandDialog = document.querySelector('#command-dialog');
  const showCommands = () => {
    if (!commandDialog.open && !projectDialog.open) commandDialog.showModal();
  };
  document.querySelector('.command-trigger').addEventListener('click', showCommands);
  document.querySelector('.command-close').addEventListener('click', () => commandDialog.close());
  document.querySelectorAll('.command-links a').forEach(link => link.addEventListener('click', () => commandDialog.close()));
  document.querySelector('.command-theme').addEventListener('click', () => {
    toggleTheme();
    commandDialog.close();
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

  let pressCount = 0;
  let pressTimer;
  const pressButton = document.querySelector('.spring-button');
  pressButton.addEventListener('click', () => {
    pressCount += 1;
    document.querySelector('.press-feedback').textContent = pressCount === 1 ? 'A nice little click.' : `${pressCount} satisfying clicks.`;
    pressButton.classList.add('pressed');
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => pressButton.classList.remove('pressed'), 160);
  });

  document.querySelectorAll('[data-mood]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-mood]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.body.dataset.mood = button.dataset.mood;
    document.querySelector('.mood-label').textContent = button.dataset.mood === 'play' ? 'Room for a little play.' : 'A little focus.';
  }));

  let form = 0;
  const canvas = document.querySelector('#dither');
  const context = canvas.getContext('2d');
  const matrix = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function drawDither() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = root.dataset.theme === 'light' ? '#4a6a99' : '#9dbbf0';
    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        const u = (x - 120) / 72;
        const v = (y - 70) / 55;
        const radius = Math.hypot(u, v);
        const ring = Math.pow((radius - 0.62) / 0.25, 2);
        const light = form === 0
          ? ring < 1 ? (0.12 + 0.6 * Math.max(0, -u * 0.4 - v * 0.3 + Math.sqrt(1 - ring) * 0.7)) : 0
          : Math.exp(-Math.pow(v - Math.sin(u * 3) * 0.35, 2) * 14 - u * u * 0.8) * 0.7;
        if (light > (matrix[(y / 2) % 4][(x / 2) % 4] + 0.5) / 16) context.fillRect(x, y, 2, 2);
      }
    }
  }
  document.querySelector('.pixel-button').addEventListener('click', () => {
    form = form === 0 ? 1 : 0;
    document.querySelector('.pixel-caption').innerHTML = `FORM 0${form + 1} <span aria-hidden="true">↻</span>`;
    drawDither();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') {
      root.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
      syncTheme();
    }
  });
  const footer = document.querySelector('#site-footer');
  if ('IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      root.classList.toggle('footer-in-view', entries[0].isIntersecting);
    });
    footerObserver.observe(footer);
  } else {
    document.querySelector('.bottom-blur').hidden = true;
  }

  const footerCanvas = document.querySelector('#footer-dither');
  const footerContext = footerCanvas.getContext('2d');
  const footerDots = [[], [], []];
  let footerPrepared = false;
  function drawFooter() {
    const width = footerCanvas.width;
    const height = footerCanvas.height;
    if (!footerPrepared) {
      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          const u = x / width;
          const v = y / height;
          const threshold = (matrix[(y / 3) % 4][(x / 3) % 4] + 0.5) / 16;
          const ridge = 0.77 - 0.34 * Math.sin(u * 3.1 - 0.2) + 0.055 * Math.sin(u * 12);
          const distance = v - ridge;
          const folds = 0.5 + 0.5 * Math.sin(u * 17 + v * 7 + Math.sin(u * 7) * 2);
          const density = Math.exp(-distance * distance * 16) * (0.1 + 0.57 * folds) * Math.min(1, Math.max(0, (v - 0.18) * 3));
          if (density > threshold) {
            const tone = folds > 0.83 && Math.abs(distance) < 0.13 ? 2 : folds > 0.48 ? 1 : 0;
            footerDots[tone].push(x, y);
          }
        }
      }
      footerPrepared = true;
    }
    footerContext.clearRect(0, 0, width, height);
    const colors = root.dataset.theme === 'light' ? ['#bccbdc', '#6d8ab3', '#3c5a83'] : ['#182a49', '#365481', '#7799c7'];
    footerDots.forEach((dots, index) => {
      footerContext.fillStyle = colors[index];
      for (let i = 0; i < dots.length; i += 2) footerContext.fillRect(dots[i], dots[i + 1], 2, 2);
    });
  }
  syncTheme();
})();
