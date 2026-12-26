export default function initContactDither() {
  const grid = document.querySelector('#contact-grid');
  if (!grid) return;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const PITCH = 3;
  const DOT = 2;
  const EXPAND_MS = 560;
  const COLLAPSE_MS = 420;
  const RING_WIDTH = 20;
  const EDGE_FEATHER = 22;
  const FADE_IN_MS = 160;
  const WELCOME_MS = 1300;
  const WELCOME_OPACITY = .42;
  const WELCOME_VISIBLE_SHARE = .7;
  const PALETTES = {
    dark: ['#2c2443', '#67568e', '#c1b4e0'],
    light: ['#e2dbee', '#a993c6', '#6f5394']
  };
  const TRAIL_DOT = 1;
  const TRAIL_SPACING = 2;
  const TRAIL_COLORS = { dark: '#2a2538', light: '#dedae6' };
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const clamp = value => Math.min(Math.max(value, 0), 1);

  function syncMotionPreference() {
    grid.classList.toggle('has-dither-hover', !reducedMotion.matches);
  }

  function attach(card) {
    const canvas = document.createElement('canvas');
    canvas.className = 'contact-dither';
    canvas.setAttribute('aria-hidden', 'true');
    card.prepend(canvas);
    const context = canvas.getContext('2d');
    const state = { progress: 0, target: 0, opacity: 0, collapseFrom: { progress: 1, opacity: 1 }, frame: 0, previous: 0, width: 0, height: 0 };

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      state.width = canvas.clientWidth;
      state.height = canvas.clientHeight;
      canvas.width = Math.round(state.width * ratio);
      canvas.height = Math.round(state.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      const centerX = state.width / 2;
      const centerY = state.height / 2;
      const farthest = Math.hypot(centerX, centerY);
      const radius = (farthest + EDGE_FEATHER + RING_WIDTH * 2) * easeOutCubic(state.progress);
      paintRing({ centerX, centerY, radius, opacity: state.progress > 0 ? state.opacity : 0, hasTrail: true });
    }

    function paintRing({ centerX, centerY, radius, opacity, hasTrail }) {
      const { width, height } = state;
      context.clearRect(0, 0, width, height);
      if (opacity <= 0) return;
      const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
      const colors = PALETTES[theme];
      const tones = [[], [], []];
      const trail = [];
      for (let y = 0, row = 0; y < height; y += PITCH, row++) {
        for (let x = 0, col = 0; x < width; x += PITCH, col++) {
          const distance = Math.hypot(x + DOT / 2 - centerX, y + DOT / 2 - centerY);
          if (distance > radius) continue;
          const ring = 0.6 * Math.exp(-Math.pow((radius - distance - RING_WIDTH) / RING_WIDTH, 2));
          const edge = clamp((radius - distance) / EDGE_FEATHER);
          const density = ring * edge;
          const threshold = (BAYER[row % 4][col % 4] + 0.5) / 16;
          if (density > threshold) {
            tones[density > 0.5 ? 2 : density > 0.3 ? 1 : 0].push(x, y);
          } else if (hasTrail && distance < radius - RING_WIDTH && row % TRAIL_SPACING === 0 && col % TRAIL_SPACING === 0) {
            trail.push(x, y);
          }
        }
      }
      context.globalAlpha = opacity;
      context.fillStyle = TRAIL_COLORS[theme];
      for (let i = 0; i < trail.length; i += 2) context.fillRect(trail[i], trail[i + 1], TRAIL_DOT, TRAIL_DOT);
      tones.forEach((points, tone) => {
        context.fillStyle = colors[tone];
        for (let i = 0; i < points.length; i += 2) context.fillRect(points[i], points[i + 1], DOT, DOT);
      });
      context.globalAlpha = 1;
    }

    function step(time) {
      const elapsed = Math.min(time - state.previous, 50);
      state.previous = time;
      const duration = state.target === 1 ? EXPAND_MS : COLLAPSE_MS;
      const direction = state.target === 1 ? 1 : -1;
      state.progress = clamp(state.progress + direction * elapsed / duration);
      state.opacity = state.target === 1
        ? Math.min(1, state.opacity + elapsed / FADE_IN_MS)
        : state.collapseFrom.progress > 0 ? state.collapseFrom.opacity * state.progress / state.collapseFrom.progress : 0;
      draw();
      if (state.progress === state.target && (state.target === 0 || state.opacity === 1)) {
        state.frame = 0;
        return;
      }
      state.frame = requestAnimationFrame(step);
    }

    function animateTo(target) {
      if (reducedMotion.matches) return;
      state.target = target;
      if (target === 0) state.collapseFrom = { progress: state.progress, opacity: state.opacity };
      if (target === 1 && state.progress === 0) resize();
      if (state.frame) return;
      state.previous = performance.now();
      state.frame = requestAnimationFrame(step);
    }

    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      animateTo(1);
    });
    card.addEventListener('pointerleave', () => animateTo(0));
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) animateTo(1);
    });
    card.addEventListener('blur', () => animateTo(0));
    new MutationObserver(() => {
      if (state.progress > 0) draw();
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    return {
      resize,
      paintWelcome(radius, opacity) {
        if (state.frame || state.progress > 0) return;
        paintRing({ centerX: grid.offsetLeft - card.offsetLeft, centerY: grid.offsetTop - card.offsetTop, radius, opacity, hasTrail: false });
      }
    };
  }

  const cards = [...grid.querySelectorAll('.contact-card')].map(attach);

  // One faint ring crosses the whole grid from its top left corner, hinting at the hover effect.
  function welcome() {
    if (reducedMotion.matches) return;
    const farthest = Math.hypot(grid.offsetWidth, grid.offsetHeight) + EDGE_FEATHER + RING_WIDTH * 2;
    const start = performance.now();
    cards.forEach(card => card.resize());
    requestAnimationFrame(function step(time) {
      const progress = clamp((time - start) / WELCOME_MS);
      const opacity = WELCOME_OPACITY * Math.sin(Math.PI * progress);
      cards.forEach(card => card.paintWelcome(farthest * progress, opacity));
      if (progress < 1) requestAnimationFrame(step);
    });
  }
  window.whenFirstSeen?.(grid, WELCOME_VISIBLE_SHARE, welcome);
  syncMotionPreference();
  reducedMotion.addEventListener('change', syncMotionPreference);
}
