(() => {
  const header = document.querySelector('.oss-header');
  const canvas = header?.querySelector('.oss-ripple');
  const star = header?.querySelector('.oss-star');
  if (!canvas || !star) return;

  const context = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const PIXEL = 3;
  const PIXEL_ALPHA = 150;
  const TEXT_DIM = .12;

  const bayer = (() => {
    let matrix = [[0]];
    for (let level = 0; level < 3; level++) {
      const size = matrix.length;
      const next = Array.from({ length: size * 2 }, () => new Array(size * 2));
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const value = matrix[y][x] * 4;
        next[y][x] = value;
        next[y][x + size] = value + 2;
        next[y + size][x] = value + 3;
        next[y + size][x + size] = value + 1;
      }
      matrix = next;
    }
    return Float32Array.from(matrix.flat(), value => (value + .5) / 64);
  })();

  const smooth = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  let layout = null;
  let accent = [0, 0, 0];
  let visible = false;
  let frame = 0;

  function readAccent() {
    accent = getComputedStyle(star).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  }

  function textBox(element, box) {
    const range = document.createRange();
    range.selectNodeContents(element.firstChild);
    const rect = range.getBoundingClientRect();
    return [(rect.left - box.left) / PIXEL - 2, (rect.top - box.top) / PIXEL - 1, (rect.right - box.left) / PIXEL + 2, (rect.bottom - box.top) / PIXEL + 1];
  }

  // Layout is measured only on resize and font load, never per frame.
  function measure() {
    const box = canvas.getBoundingClientRect();
    const cols = Math.ceil(box.width / PIXEL);
    const rows = Math.ceil(box.height / PIXEL);
    if (!cols || !rows) return;
    if (canvas.width !== cols || canvas.height !== rows) {
      canvas.width = cols;
      canvas.height = rows;
    }
    const starBox = star.getBoundingClientRect();
    const quiet = [...header.querySelectorAll('h2, .section-copy')].map(element => textBox(element, box));
    const dim = new Float32Array(cols * rows).fill(1);
    for (const [left, top, right, bottom] of quiet) {
      for (let y = Math.max(0, Math.ceil(top)); y < Math.min(rows, bottom); y++) {
        for (let x = Math.max(0, Math.ceil(left)); x < Math.min(cols, right); x++) dim[y * cols + x] = TEXT_DIM;
      }
    }
    layout = {
      cols,
      rows,
      dim,
      image: context.createImageData(cols, rows),
      originX: (starBox.left + starBox.width / 2 - box.left) / PIXEL,
      originY: (starBox.top + starBox.height / 2 - box.top) / PIXEL,
      reach: Math.max(cols * .7, 70)
    };
  }

  function draw(seconds) {
    if (!layout) return;
    const { cols, rows, dim, image, originX, originY, reach } = layout;
    const data = image.data;
    const [r, g, b] = accent;
    for (let y = 0; y < rows; y++) {
      const dy = (y - originY) * 1.25;
      const nearStarRow = smooth(0, 10, Math.abs(y - originY)) * .5 + .5;
      for (let x = 0; x < cols; x++) {
        const distance = Math.hypot(x - originX, dy);
        const rings = .5 + .5 * Math.sin(distance * .42 - seconds * 2.6);
        const fade = Math.max(0, 1 - distance / reach) ** 1.4;
        const value = rings * fade * nearStarRow * smooth(originX - 4, originX + 22, x) * 1.05 * dim[y * cols + x];
        const i = (y * cols + x) * 4;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = value > bayer[(y & 7) * 8 + (x & 7)] ? PIXEL_ALPHA : 0;
      }
    }
    context.putImageData(image, 0, 0);
  }

  const start = performance.now();
  function tick(now) {
    frame = 0;
    draw((now - start) / 1000);
    if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
  }
  function play() {
    if (frame) return;
    if (reducedMotion.matches) draw(0);
    else frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  readAccent();
  measure();
  draw(0);
  new ResizeObserver(() => { measure(); draw((performance.now() - start) / 1000); }).observe(header);
  document.fonts?.ready.then(measure);
  new MutationObserver(() => { readAccent(); if (!visible || reducedMotion.matches) draw(0); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) play(); else stop();
  }).observe(header);
  reducedMotion.addEventListener('change', () => { stop(); if (visible) play(); });
})();
