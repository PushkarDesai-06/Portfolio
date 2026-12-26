export default function initLogoMark() {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const favicon = document.querySelector('#animated-favicon');
  const faviconFrameMs = 400;
  const faviconFrameCount = 80;
  const faviconFrameSize = 32;
  let faviconTimer;
  let faviconFrames;

  // Encoding all frames at once blocks the main thread; each frame is encoded the first time it is shown.
  function loadFaviconFrames() {
    faviconFrames ??= new Promise((resolve, reject) => {
      const sprite = new Image();
      sprite.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = faviconFrameSize;
        canvas.height = faviconFrameSize;
        const context = canvas.getContext('2d');
        const encoded = new Array(faviconFrameCount);
        resolve(index => {
          if (!encoded[index]) {
            context.clearRect(0, 0, faviconFrameSize, faviconFrameSize);
            context.drawImage(sprite, index * faviconFrameSize, 0, faviconFrameSize, faviconFrameSize, 0, 0, faviconFrameSize, faviconFrameSize);
            encoded[index] = canvas.toDataURL('image/png');
          }
          return encoded[index];
        });
      };
      sprite.onerror = reject;
      sprite.src = '/assets/favicon-sprite.png';
    });
    return faviconFrames;
  }

  function syncFavicon() {
    clearInterval(faviconTimer);
    if (reducedMotion.matches) {
      favicon.type = 'image/svg+xml';
      favicon.href = '/assets/favicon.svg';
      return;
    }

    if (/Firefox\//.test(navigator.userAgent)) {
      favicon.type = 'image/gif';
      favicon.href = '/assets/favicon.gif';
      return;
    }

    // Chromium displays only the first frame of a GIF in the tab strip.
    loadFaviconFrames().then(frameAt => {
      clearInterval(faviconTimer);
      if (reducedMotion.matches) return;
      favicon.type = 'image/png';
      const showFrame = () => {
        favicon.href = frameAt(Math.floor(performance.now() / faviconFrameMs) % faviconFrameCount);
      };
      showFrame();
      faviconTimer = setInterval(showFrame, faviconFrameMs);
    }, () => {});
  }

  reducedMotion.addEventListener('change', syncFavicon);
  window.addEventListener('pagehide', () => clearInterval(faviconTimer));
  window.addEventListener('pageshow', syncFavicon);

  const CELLS = 32;
  const MASK_SCALE = 8;
  const SWEEP_SPEED = 1.6;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const PALETTES = {
    dark: ['#4a3d70', '#8b77b6', '#ddd3f3'],
    light: ['#b9abd3', '#8467ab', '#4e3570']
  };
  const TILE_MARGIN = 0.02;
  const TILE_RADIUS = 0.2;
  const clamp = value => Math.min(Math.max(value, 0), 1);
  let glyph = new Float32Array(CELLS * CELLS);
  let glyphReady = false;

  function measureGlyph() {
    const size = CELLS * MASK_SCALE;
    const scratch = document.createElement('canvas');
    scratch.width = size;
    scratch.height = size;
    const context = scratch.getContext('2d');
    const reference = 200;
    context.font = `700 ${reference}px 'Space Grotesk', 'DM Sans', sans-serif`;
    const metrics = context.measureText('p');
    const glyphWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
    const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const box = { left: size * 0.24, top: size * 0.15, width: size * 0.52, height: size * 0.7 };
    const scale = Math.min(box.width / glyphWidth, box.height / glyphHeight);
    context.font = `700 ${reference * scale}px 'Space Grotesk', 'DM Sans', sans-serif`;
    context.fillText(
      'p',
      box.left + (box.width - glyphWidth * scale) / 2 + metrics.actualBoundingBoxLeft * scale,
      box.top + (box.height - glyphHeight * scale) / 2 + metrics.actualBoundingBoxAscent * scale
    );
    const pixels = context.getImageData(0, 0, size, size).data;
    const coverage = new Float32Array(CELLS * CELLS);
    for (let row = 0; row < CELLS; row++) {
      for (let col = 0; col < CELLS; col++) {
        let total = 0;
        for (let y = 0; y < MASK_SCALE; y++) {
          for (let x = 0; x < MASK_SCALE; x++) {
            total += pixels[((row * MASK_SCALE + y) * size + col * MASK_SCALE + x) * 4 + 3];
          }
        }
        coverage[row * CELLS + col] = total / (MASK_SCALE * MASK_SCALE * 255);
      }
    }
    glyph = coverage;
    glyphReady = true;
  }

  function insideTile(u, v) {
    const reach = 0.5 - TILE_MARGIN - TILE_RADIUS;
    return Math.hypot(Math.max(Math.abs(u - 0.5) - reach, 0), Math.max(Math.abs(v - 0.5) - reach, 0)) <= TILE_RADIUS;
  }

  function stampField(col, row, phase) {
    const u = (col + 0.5) / CELLS;
    const v = (row + 0.5) / CELLS;
    if (!insideTile(u, v)) return { coverage: 0, light: 0 };
    const light = clamp(1.05 - Math.hypot(u - 0.25 - 0.2 * Math.cos(phase), v - 0.2) * 1.25);
    return { coverage: 1 - clamp(glyph[row * CELLS + col] * 1.6), light };
  }

  function createStamp(canvas) {
    const size = Number(canvas.dataset.stampSize) || CELLS;
    const stamp = { canvas, phase: 0, frame: 0, previous: 0, keepRunning: () => false };

    stamp.draw = () => {
      if (!glyphReady) return;
      const ratio = window.devicePixelRatio || 1;
      const pixels = Math.round(size * ratio);
      if (canvas.width !== pixels) {
        canvas.width = pixels;
        canvas.height = pixels;
      }
      const context = canvas.getContext('2d');
      const colors = PALETTES[root.dataset.theme === 'light' ? 'light' : 'dark'];
      const cell = pixels / CELLS;
      context.clearRect(0, 0, pixels, pixels);
      for (let row = 0; row < CELLS; row++) {
        for (let col = 0; col < CELLS; col++) {
          const field = stampField(col, row, stamp.phase);
          const threshold = (BAYER[row % 4][col % 4] + 0.5) / 16;
          if (field.coverage <= threshold) continue;
          const x = Math.round(col * cell);
          const y = Math.round(row * cell);
          context.fillStyle = colors[Math.min(2, Math.floor(field.light * 2 + threshold))];
          context.fillRect(x, y, Math.round((col + 1) * cell) - x, Math.round((row + 1) * cell) - y);
        }
      }
    };

    const step = time => {
      stamp.phase += Math.min((time - stamp.previous) / 1000, 0.05) * SWEEP_SPEED;
      stamp.previous = time;
      stamp.draw();
      if (!stamp.keepRunning()) { stamp.frame = 0; return; }
      stamp.frame = requestAnimationFrame(step);
    };

    stamp.start = keepRunning => {
      stamp.keepRunning = keepRunning;
      if (reducedMotion.matches || stamp.frame) return;
      stamp.previous = performance.now();
      stamp.frame = requestAnimationFrame(step);
    };

    stamp.stop = () => {
      cancelAnimationFrame(stamp.frame);
      stamp.frame = 0;
    };

    return stamp;
  }

  const stamps = [...document.querySelectorAll('canvas[data-stamp]')].map(createStamp);
  if (!stamps.length) return;
  const drawAll = () => stamps.forEach(stamp => stamp.draw());

  for (const stamp of stamps) {
    const link = stamp.canvas.closest('.wordmark');
    if (link) {
      let hovered = false;
      const start = () => { hovered = true; stamp.start(() => hovered); };
      const stop = () => { hovered = false; stamp.stop(); };
      link.addEventListener('pointerenter', start);
      link.addEventListener('pointerleave', stop);
      link.addEventListener('focus', start);
      link.addEventListener('blur', stop);
    }
    if (stamp.canvas.closest('.site-loader')) stamp.start(() => root.classList.contains('is-loading'));
  }

  new MutationObserver(drawAll).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener('change', drawAll);

  document.fonts.load("700 40px 'Space Grotesk'", 'p').catch(() => {}).then(() => {
    measureGlyph();
    drawAll();
  });
}
