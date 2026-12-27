export default function initOssRain() {
  const header = document.querySelector('.oss-header');
  const canvas = header?.querySelector('.oss-rain');
  if (!canvas) return;

  const context = canvas.getContext('2d');
  if (!context) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 9;
  const DOT_ALPHA = .62;
  const DROP_LIFETIME = 4;
  const RING_SPEED = 60;

  const smooth = (edge0, edge1, x) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  let width = 0;
  let height = 0;
  let drops = [];
  let nextDrop = 0;
  let visible = false;
  let frame = 0;
  let accent = '';

  function readAccent() {
    accent = getComputedStyle(header).getPropertyValue('--accent').trim();
  }

  // Canvas size is measured only on resize, never per frame.
  function measure() {
    const box = canvas.getBoundingClientRect();
    const ratio = devicePixelRatio || 1;
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function rain(x, y, seconds) {
    let value = .1;
    for (const drop of drops) {
      const age = seconds - drop.born;
      if (age < 0) continue;
      const radius = age * RING_SPEED;
      const distance = Math.hypot(x - drop.x, y - drop.y);
      value += Math.exp(-((distance - radius) ** 2) / 260) * Math.exp(-age * .8) * 1.4;
      value += Math.exp(-((distance - radius * .55) ** 2) / 160) * Math.exp(-age * 1.3) * .7;
      value += Math.exp(-(distance ** 2) / 120) * Math.exp(-age * 5) * 1.2;
    }
    return Math.min(1, value);
  }

  function addDrop(x, y, born) {
    drops.push({ x: width * x, y: height * y, born });
  }

  function step(seconds) {
    if (seconds < nextDrop) return;
    addDrop(.3 + Math.random() * .68, .15 + Math.random() * .7, seconds);
    drops = drops.filter(drop => seconds - drop.born < DROP_LIFETIME);
    nextDrop = seconds + .35 + Math.random() * .55;
  }

  function draw(seconds) {
    context.clearRect(0, 0, width, height);
    context.fillStyle = accent;
    context.globalAlpha = DOT_ALPHA;
    context.beginPath();
    for (let y = STEP / 2; y < height; y += STEP) {
      for (let x = STEP / 2; x < width; x += STEP) {
        const radius = STEP * .48 * rain(x, y, seconds) * smooth(.25, .75, x / width);
        if (radius < .45) continue;
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
    }
    context.fill();
  }

  function drawStill() {
    drops = [];
    addDrop(.55, .4, -1);
    addDrop(.84, .62, -1.8);
    draw(0);
  }

  const start = performance.now();
  const now = () => (performance.now() - start) / 1000;
  function tick() {
    const seconds = now();
    step(seconds);
    draw(seconds);
    frame = visible ? requestAnimationFrame(tick) : 0;
  }
  function play() {
    if (frame) return;
    if (reducedMotion.matches) drawStill();
    else frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  readAccent();
  measure();
  new ResizeObserver(() => {
    measure();
    if (reducedMotion.matches) drawStill();
  }).observe(header);
  new MutationObserver(() => {
    readAccent();
    if (reducedMotion.matches) drawStill();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    header.classList.toggle('is-visible', visible);
    if (visible) play(); else stop();
  }).observe(header);
  reducedMotion.addEventListener('change', () => {
    stop();
    if (visible) play();
  });
}
