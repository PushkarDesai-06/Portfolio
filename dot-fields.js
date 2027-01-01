export default function initDotFields(mobile) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const FULL_CIRCLE = 2 * Math.PI;
  const SWELL_MS = 320;
  const SETTLED_STRENGTH = .01;
  const WAVE_PERIOD_MS = 2600;

  // Dots are pushed back and forth along the line from the centre of the wave, so rings travel outwards.
  // The lobes bend those rings, which keeps the motion from looking mechanical.
  function placeDot(x, y, center, { length, lobes, bend }) {
    const fromX = x - center.x;
    const fromY = y - center.y;
    const distance = Math.hypot(fromX, fromY) || 1;
    const turn = distance / length + bend * Math.sin(lobes * Math.atan2(fromY, fromX));
    return { x, y, towardsX: fromX / distance, towardsY: fromY / distance, phase: FULL_CIRCLE * turn };
  }
  const waveAt = (dot, time) => Math.sin(dot.phase - FULL_CIRCLE * (time % WAVE_PERIOD_MS) / WAVE_PERIOD_MS);

  function addCanvas(surface, className) {
    const canvas = document.createElement('canvas');
    canvas.className = className;
    canvas.setAttribute('aria-hidden', 'true');
    surface.prepend(canvas);
    return canvas;
  }

  function fitToLayout(canvas, context) {
    const ratio = devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { width: canvas.clientWidth, height: canvas.clientHeight, ratio };
  }

  // Swells the motion in while the host is hovered or focused, then lets it settle before it stops drawing.
  function animateOnHover(host, canvas, { prepare, draw, settle, swellMs = SWELL_MS, wakesOnFocus = true }) {
    let strength = 0;
    let target = 0;
    let lastTime = 0;
    let frame = 0;
    let preparedFor = '';

    const isShown = () => canvas.clientWidth > 0 && canvas.clientHeight > 0;
    const isFocused = () => wakesOnFocus && (host.matches(':focus-visible') || host.querySelector(':focus-visible') !== null);

    function prepareIfChanged() {
      const current = [canvas.clientWidth, canvas.clientHeight, devicePixelRatio, document.documentElement.dataset.theme].join();
      if (current === preparedFor) return;
      preparedFor = current;
      prepare();
    }

    function rest() {
      strength = target = frame = 0;
      settle?.();
    }

    function drawStill() {
      prepareIfChanged();
      draw(0, 0);
    }

    function update(time) {
      if (!isShown()) return rest();
      strength += (target - strength) * (1 - Math.exp(-Math.max(0, time - lastTime) / swellMs));
      lastTime = time;
      if (!target && strength < SETTLED_STRENGTH) return rest();
      if (reducedMotion.matches) {
        rest();
        drawStill();
        return;
      }
      prepareIfChanged();
      draw(time, strength);
      frame = requestAnimationFrame(update);
    }

    function start() {
      if (!isShown()) return;
      if (reducedMotion.matches) {
        drawStill();
        return;
      }
      target = 1;
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(update);
    }
    function stop() { if (!host.matches(':hover') && !isFocused()) target = 0; }

    host.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') start(); });
    host.addEventListener('pointerleave', stop);
    host.addEventListener('focusin', () => { if (isFocused()) start(); });
    host.addEventListener('focusout', () => requestAnimationFrame(stop));
  }

  const HALFTONE_PITCH = 4;
  const HALFTONE_CORE = .8;
  const HALFTONE_EDGE = 1.3;
  const HALFTONE_WAVE = { length: 96, lobes: 3, bend: .14 };
  const HALFTONE_PUSH = 6.5;
  const SHADES = 16;
  const MASK = { x: .52, y: .54, radiusX: .58 * .76, radiusY: .66 * .76 };

  function channelsOf(context, color) {
    context.fillStyle = color;
    return [1, 3, 5].map(start => parseInt(context.fillStyle.slice(start, start + 2), 16));
  }

  // Packed for a little-endian Uint32Array over RGBA pixels, with the alpha byte left empty.
  function mixShades(from, to) {
    return Array.from({ length: SHADES }, (_, step) => {
      const [red, green, blue] = from.map((channel, index) => Math.round(channel + (to[index] - channel) * step / (SHADES - 1)));
      return blue << 16 | green << 8 | red;
    });
  }

  // Stands in for the still CSS halftone while the dots move, and hands back once they have settled.
  // Thousands of dots move at once, so they are written straight into pixels instead of drawn as shapes.
  function attachHalftone(host, surface, options) {
    const canvas = addCanvas(surface, 'halftone-field');
    const context = canvas.getContext('2d');
    let dots = [];
    let shades = [];
    let image, pixels, columns, rows;
    let ratio = 1;

    function prepare() {
      const size = fitToLayout(canvas, context);
      ratio = size.ratio;
      columns = canvas.width;
      rows = canvas.height;
      image = context.createImageData(columns, rows);
      pixels = new Uint32Array(image.data.buffer);
      const styles = getComputedStyle(canvas);
      shades = mixShades(...['--art-dots', '--art-spark'].map(name => channelsOf(context, styles.getPropertyValue(name).trim())));
      const center = { x: size.width * MASK.x, y: size.height * MASK.y };
      dots = [];
      for (let y = HALFTONE_PITCH / 2; y < size.height; y += HALFTONE_PITCH) {
        for (let x = HALFTONE_PITCH / 2; x < size.width; x += HALFTONE_PITCH) {
          const isVisible = Math.hypot((x - center.x) / (size.width * MASK.radiusX), (y - center.y) / (size.height * MASK.radiusY)) < 1.06;
          if (isVisible) dots.push(placeDot(x, y, center, HALFTONE_WAVE));
        }
      }
    }

    function stamp(x, y, shade) {
      const edge = HALFTONE_EDGE * ratio;
      const fade = (HALFTONE_EDGE - HALFTONE_CORE) * ratio;
      const right = Math.min(columns - 1, Math.floor(x + edge));
      const bottom = Math.min(rows - 1, Math.floor(y + edge));
      for (let row = Math.max(0, Math.floor(y - edge)); row <= bottom; row++) {
        for (let column = Math.max(0, Math.floor(x - edge)); column <= right; column++) {
          const awayX = column + .5 - x;
          const awayY = row + .5 - y;
          const cover = (edge - Math.sqrt(awayX * awayX + awayY * awayY)) / fade;
          if (cover <= 0) continue;
          const alpha = cover >= 1 ? 255 : cover * 255 | 0;
          const index = row * columns + column;
          if (alpha > pixels[index] >>> 24) pixels[index] = alpha << 24 | shade;
        }
      }
    }

    function draw(time, strength) {
      if (!strength) return;
      pixels.fill(0);
      for (const dot of dots) {
        const wave = waveAt(dot, time);
        const push = wave * HALFTONE_PUSH * strength;
        const light = Math.max(0, wave) ** 2 * strength;
        stamp((dot.x + dot.towardsX * push) * ratio, (dot.y + dot.towardsY * push) * ratio, shades[Math.round(light * (SHADES - 1))]);
      }
      context.putImageData(image, 0, 0);
      surface.classList.add('is-stirred');
    }

    animateOnHover(host, canvas, { prepare, draw, settle: () => surface.classList.remove('is-stirred'), ...options });
  }

  const TILE_PITCH = 6;
  const TILE_DOT_RADIUS = 1.05;
  const TILE_REST_OPACITY = .16;
  const TILE_SWELL_MS = 110;
  const SHORTEST_BLINK_MS = 1100;
  const LONGEST_BLINK_MS = 2600;

  function attachBlinks(tile) {
    const canvas = addCanvas(tile, 'link-tile-dots');
    const context = canvas.getContext('2d');
    let dots = [];

    function prepare() {
      const { width, height } = fitToLayout(canvas, context);
      context.fillStyle = getComputedStyle(canvas).color;
      dots = [];
      for (let y = TILE_PITCH / 2; y < height; y += TILE_PITCH) {
        for (let x = TILE_PITCH / 2; x < width; x += TILE_PITCH) {
          dots.push({
            x,
            y,
            period: SHORTEST_BLINK_MS + Math.random() * (LONGEST_BLINK_MS - SHORTEST_BLINK_MS),
            phase: Math.random()
          });
        }
      }
    }

    function draw(time) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const { x, y, period, phase } of dots) {
        // A narrow peak keeps most dots dim, so only a few are bright at any moment.
        const glow = ((1 - Math.cos(FULL_CIRCLE * (time / period + phase))) / 2) ** 4;
        context.globalAlpha = TILE_REST_OPACITY + (1 - TILE_REST_OPACITY) * glow;
        context.beginPath();
        context.arc(x, y, TILE_DOT_RADIUS, 0, FULL_CIRCLE);
        context.fill();
      }
    }

    // Short enough to stop drawing as the CSS fade out ends.
    animateOnHover(tile, canvas, { prepare, draw, swellMs: TILE_SWELL_MS });
  }

  function headerDepth(x) {
    const angle = x * FULL_CIRCLE;
    return .76 + .11 * Math.cos(3.5 * angle) + .06 * Math.sin(2 * angle + 1);
  }

  function animateDotWave(surface, className, depth) {
    if (!surface) return;
    const canvas = addCanvas(surface, className);
    canvas.hidden = true;
    const context = canvas.getContext('2d');
    if (!context) return;

    let visible = true;
    let frame;
    let lastDraw = -Infinity;
    let width, height, ratio;

    function draw(time) {
      frame = requestAnimationFrame(draw);
      if (time - lastDraw < 32) return;
      lastDraw = time;
      if (width !== canvas.clientWidth || height !== canvas.clientHeight || ratio !== devicePixelRatio) {
        ({ width, height, ratio } = fitToLayout(canvas, context));
      }
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(canvas).color;
      context.beginPath();
      const phase = time * FULL_CIRCLE / 5200;
      for (let x = width / 2 % 6; x < width; x += 6) {
        const bottom = depth ? height * depth(x / width) : height;
        for (let y = 3; y < bottom; y += 6) {
          const taper = depth ? Math.min(1, (bottom - y) / 34) : 1;
          const motion = depth ? Math.max(0, Math.min(1, (y - 9) / 18)) : 1;
          const radius = (1.1 + .52 * motion * Math.sin(x / 54 + y / 31 - phase)) * taper;
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, FULL_CIRCLE);
        }
      }
      context.fill();
    }

    function sync() {
      cancelAnimationFrame(frame);
      canvas.hidden = reducedMotion.matches || !visible || document.hidden;
      if (!canvas.hidden) draw(performance.now());
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(surface);
    }
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  animateDotWave(document.querySelector('.header'), 'header-dots', headerDepth);
  if (!mobile) animateDotWave(document.querySelector('.opal-sheet'), 'opal-dots');

  // Opening the dialog focuses its close button, which would keep the dots moving behind the heading.
  document.querySelectorAll('.command-top').forEach(top => attachHalftone(top, top, { wakesOnFocus: false }));
  document.querySelectorAll('.project-featured').forEach(row => attachHalftone(row, row.querySelector('.project-image')));
  document.querySelectorAll('.link-tile').forEach(attachBlinks);
}
