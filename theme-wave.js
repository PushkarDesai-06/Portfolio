export default function initThemeWave() {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const DURATION_MS = 1100;
  const EASING = 'cubic-bezier(0.65, 0, 0.35, 1)';
  const COVERAGE_MARGIN = 0.06;
  const MAX_CANVAS_PIXELS = 2_000_000;
  const tones = [[], [], []];
  const toneCounts = new Uint32Array(3);
  const PITCH = 3;
  const DOT = 2;
  const RING_WIDTH = 26;
  const EDGE_FEATHER = 18;
  const PEAK_DENSITY = 0.6;
  const PALETTES = {
    dark: ['#2c2443', '#67568e', '#c1b4e0'],
    light: ['#e2dbee', '#a993c6', '#6f5394']
  };
  const clamp = value => Math.min(Math.max(value, 0), 1);

  const canvas = document.createElement('canvas');
  canvas.className = 'theme-wave';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const context = canvas.getContext('2d');
  let running = false;

  function originFraction(origin, surface) {
    const bounds = origin.getBoundingClientRect();
    return {
      x: clamp((bounds.left + bounds.width / 2 - surface.left) / surface.width),
      y: clamp((bounds.top + bounds.height / 2 - surface.top) / surface.height)
    };
  }

  function coverageRadiusPercent({ x, y }, surface) {
    const farthest = Math.hypot(Math.max(x, 1 - x) * surface.width, Math.max(y, 1 - y) * surface.height);
    const reference = Math.hypot(surface.width, surface.height) / Math.SQRT2;
    return (farthest / reference) * 100 * (1 + COVERAGE_MARGIN);
  }

  function prepareCanvas() {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_CANVAS_PIXELS / (width * height)));
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.clearRect(0, 0, width, height);
    return { left, top, width, height };
  }

  function drawRing({ width, height }, centerX, centerY, radius, palette) {
    context.clearRect(0, 0, width, height);
    const inner = Math.max(0, radius - RING_WIDTH * 3);
    toneCounts.fill(0);
    const lastCol = Math.ceil(width / PITCH);
    for (let y = 0, row = 0; y < height; y += PITCH, row++) {
      const dy = y + DOT / 2 - centerY;
      if (Math.abs(dy) > radius) continue;
      const outerSpan = Math.sqrt(radius * radius - dy * dy);
      const innerSpan = Math.abs(dy) < inner ? Math.sqrt(inner * inner - dy * dy) : 0;
      for (let side = 0; side < 2; side++) {
        const from = side === 0 ? centerX - outerSpan : centerX + innerSpan;
        const to = side === 0 ? centerX - innerSpan : centerX + outerSpan;
        const startCol = Math.max(0, Math.floor(from / PITCH));
        const endCol = Math.min(lastCol, Math.ceil(to / PITCH));
        for (let col = startCol; col <= endCol; col++) {
          const x = col * PITCH;
          const distance = Math.hypot(x + DOT / 2 - centerX, dy);
          if (distance > radius || distance < inner) continue;
          const ring = PEAK_DENSITY * Math.exp(-Math.pow((radius - distance - RING_WIDTH) / RING_WIDTH, 2));
          const density = ring * clamp((radius - distance) / EDGE_FEATHER);
          if (density <= (BAYER[row % 4][col % 4] + 0.5) / 16) continue;
          const tone = density > 0.5 ? 2 : density > 0.3 ? 1 : 0;
          tones[tone][toneCounts[tone]++] = x;
          tones[tone][toneCounts[tone]++] = y;
        }
      }
    }
    tones.forEach((points, tone) => {
      context.fillStyle = palette[tone];
      for (let i = 0; i < toneCounts[tone]; i += 2) context.fillRect(points[i], points[i + 1], DOT, DOT);
    });
  }

  window.playThemeWave = (origin, applyTheme) => {
    if (running || reducedMotion.matches || typeof document.startViewTransition !== 'function') {
      applyTheme();
      return;
    }
    running = true;
    root.classList.add('theme-waving');
    const surface = prepareCanvas();
    const center = originFraction(origin, surface);
    const radiusPercent = coverageRadiusPercent(center, surface);
    const at = `at ${(center.x * 100).toFixed(3)}% ${(center.y * 100).toFixed(3)}%`;

    const transition = document.startViewTransition(applyTheme);
    transition.ready.then(() => {
      const palette = PALETTES[root.dataset.theme === 'light' ? 'light' : 'dark'];
      const reveal = root.animate(
        { clipPath: [`circle(0% ${at})`, `circle(${radiusPercent.toFixed(3)}% ${at})`] },
        { duration: DURATION_MS, easing: EASING, pseudoElement: '::view-transition-new(root)' }
      );
      const ringCenterX = center.x * surface.width;
      const ringCenterY = center.y * surface.height;
      const ringReference = Math.hypot(surface.width, surface.height) / Math.SQRT2;
      const step = () => {
        const progress = reveal.effect.getComputedTiming().progress;
        if (progress === null || reveal.playState === 'finished') return;
        drawRing(surface, ringCenterX, ringCenterY, ringReference * (radiusPercent / 100) * progress, palette);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }).catch(() => {});
    transition.finished.finally(() => {
      canvas.width = 0;
      canvas.height = 0;
      root.classList.remove('theme-waving');
      running = false;
    });
  };
}
