(() => {
  const canvas = document.querySelector('.wordmark-mark');
  if (!canvas) return;
  const link = canvas.closest('.wordmark');
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const CELLS = 32;
  const MASK_SCALE = 8;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const PALETTES = {
    dark: ['#4a3d70', '#8b77b6', '#ddd3f3'],
    light: ['#b9abd3', '#8467ab', '#4e3570']
  };
  const TILE_MARGIN = 0.02;
  const TILE_RADIUS = 0.2;
  const clamp = value => Math.min(Math.max(value, 0), 1);
  let glyph = new Float32Array(CELLS * CELLS);
  let phase = 0;
  let frame = 0;
  let previous = 0;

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
  }

  function insideTile(u, v) {
    const reach = 0.5 - TILE_MARGIN - TILE_RADIUS;
    return Math.hypot(Math.max(Math.abs(u - 0.5) - reach, 0), Math.max(Math.abs(v - 0.5) - reach, 0)) <= TILE_RADIUS;
  }

  function stampField(col, row) {
    const u = (col + 0.5) / CELLS;
    const v = (row + 0.5) / CELLS;
    if (!insideTile(u, v)) return { coverage: 0, light: 0 };
    const light = clamp(1.05 - Math.hypot(u - 0.25 - 0.2 * Math.cos(phase), v - 0.2) * 1.25);
    return { coverage: 1 - clamp(glyph[row * CELLS + col] * 1.6), light };
  }

  function draw() {
    const ratio = window.devicePixelRatio || 1;
    const pixels = Math.round(CELLS * ratio);
    if (canvas.width !== pixels) {
      canvas.width = pixels;
      canvas.height = pixels;
    }
    const context = canvas.getContext('2d');
    const colors = PALETTES[root.dataset.theme === 'light' ? 'light' : 'dark'];
    context.clearRect(0, 0, pixels, pixels);
    for (let row = 0; row < CELLS; row++) {
      for (let col = 0; col < CELLS; col++) {
        const field = stampField(col, row);
        const threshold = (BAYER[row % 4][col % 4] + 0.5) / 16;
        if (field.coverage <= threshold) continue;
        const x = Math.round(col * ratio);
        const y = Math.round(row * ratio);
        context.fillStyle = colors[Math.min(2, Math.floor(field.light * 2 + threshold))];
        context.fillRect(x, y, Math.round((col + 1) * ratio) - x, Math.round((row + 1) * ratio) - y);
      }
    }
  }

  function step(time) {
    phase += Math.min((time - previous) / 1000, 0.05) * 1.6;
    previous = time;
    draw();
    frame = requestAnimationFrame(step);
  }

  function startLightSweep() {
    if (reducedMotion.matches || frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(step);
  }

  function stopLightSweep() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  link.addEventListener('pointerenter', startLightSweep);
  link.addEventListener('pointerleave', stopLightSweep);
  link.addEventListener('focus', startLightSweep);
  link.addEventListener('blur', stopLightSweep);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener('change', draw);

  draw();
  document.fonts.load("700 40px 'Space Grotesk'", 'p').catch(() => {}).then(() => {
    measureGlyph();
    draw();
  });
})();
