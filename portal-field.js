export default function initPortalField() {
  const TEXEL = 2;
  const SPILL = 14;
  const FRAME = 6;
  const BLOCK = 16;
  const FRAME_GAP_MS = 38;
  const SURGE_MS = 1300;
  const SWALLOW = { stagger: 110, open: 700, burst: 1150, closing: 1450, end: 2350 };
  const MAX_LETTER_PIXELS = 5000;
  const LIT_LETTER = [244, 236, 255];
  const BOX = { rest: 0, hover: .42, depth: 7 };
  const BUTTON = { rest: .35, hover: 1, depth: 3 };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(value => (value + .5) / 16);
  const PURPLES = [[46, 10, 110], [74, 20, 160], [108, 36, 208], [146, 68, 240], [186, 118, 255], [224, 184, 255]];
  const OBSIDIAN = '#0c0814';
  const SPECKS = [['#050309', 30, 5], ['#181029', 14, 6], ['#26193d', 9, 4], ['#3a2a5c', 6, 2], ['#5d4a92', 3, 1]];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const ease = amount => amount * amount * (3 - 2 * amount);
  const progress = (now, from, to) => clamp((now - from) / (to - from), 0, 1);
  const spread = reach => (Math.random() - .5) * reach;

  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function withMirror(field, text, measure) {
    const { padding, font, letterSpacing } = getComputedStyle(field);
    const mirror = document.createElement('div');
    Object.assign(mirror.style, {
      position: 'fixed', top: 0, left: 0, visibility: 'hidden', width: `${field.clientWidth}px`,
      padding, font, letterSpacing, overflowWrap: 'break-word', whiteSpace: field.matches('textarea') ? 'pre-wrap' : 'pre'
    });
    mirror.append(text);
    document.body.append(mirror);
    const result = measure(mirror, font);
    mirror.remove();
    return result;
  }

  function caretIn(field) {
    return withMirror(field, field.value.slice(0, field.selectionEnd), mirror => {
      const caret = document.createElement('span');
      caret.textContent = '\u200b';
      mirror.append(caret);
      return {
        x: clamp(caret.offsetLeft - field.scrollLeft, 0, field.clientWidth),
        y: clamp(caret.offsetTop - field.scrollTop, 0, field.clientHeight)
      };
    });
  }

  function visibleLines(field, mirror) {
    const text = mirror.firstChild, range = document.createRange(), lines = [];
    const { left, top } = mirror.getBoundingClientRect();
    for (let index = 0; index < text.length; index++) {
      range.setStart(text, index);
      range.setEnd(text, index + 1);
      const rect = range.getBoundingClientRect();
      if (!rect.width) continue;
      const x = rect.left - left - field.scrollLeft, y = rect.top - top + rect.height / 2 - field.scrollTop;
      if (y > field.clientHeight) break;
      if (y < 0) continue;
      if (lines.at(-1)?.y !== y) lines.push({ x, y, text: '' });
      lines.at(-1).text += text.data[index];
    }
    return lines;
  }

  function letterPixels(field) {
    if (!field.value) return [];
    const width = Math.ceil(field.clientWidth / TEXEL), height = Math.ceil(field.clientHeight / TEXEL);
    const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    context.scale(1 / TEXEL, 1 / TEXEL);
    context.textBaseline = 'middle';
    withMirror(field, field.value, (mirror, font) => {
      context.font = font;
      for (const line of visibleLines(field, mirror)) context.fillText(line.text, line.x, line.y);
    });
    const { data } = context.getImageData(0, 0, width, height);
    const offsetX = Math.round((field.offsetLeft + SPILL) / TEXEL), offsetY = Math.round((field.offsetTop + SPILL) / TEXEL);
    const pixels = [];
    for (let index = 0; index < width * height; index++) {
      if (data[index * 4 + 3] > 85) pixels.push({ x: offsetX + index % width, y: offsetY + Math.floor(index / width), delay: Math.random() });
    }
    const kept = MAX_LETTER_PIXELS / pixels.length;
    return kept < 1 ? pixels.filter(() => Math.random() < kept) : pixels;
  }

  function buildWall(width, height) {
    const wall = Object.assign(document.createElement('canvas'), { width, height });
    const context = wall.getContext('2d');
    const random = seeded(width * 31 + height);
    const edge = SPILL / TEXEL;
    const inner = edge + FRAME;
    const across = width - 2 * edge, down = height - 2 * edge;
    const right = width - edge, bottom = height - edge;
    const blocks = across * down / BLOCK ** 2;
    context.fillStyle = OBSIDIAN;
    context.fillRect(edge, edge, across, down);
    for (const [color, perBlock, longest] of SPECKS) {
      context.fillStyle = color;
      for (let count = 0; count < perBlock * blocks; count++) {
        const x = edge + Math.floor(random() * across), y = edge + Math.floor(random() * down);
        const length = 1 + Math.floor(random() * longest);
        for (let step = 0; step < length; step++) context.fillRect(Math.min(right - 1, x + step), Math.min(bottom - 1, y + step), 1, 1);
      }
    }
    context.fillStyle = '#7a63b540';
    context.fillRect(edge, edge, across, 1);
    context.fillStyle = '#04020899';
    context.fillRect(edge, bottom - 1, across, 1);
    for (let x = edge + BLOCK; x < right - 4; x += BLOCK) for (const y of [edge, bottom - FRAME]) context.fillRect(x, y, 1, FRAME);
    for (let y = inner + BLOCK; y < bottom - FRAME - 4; y += BLOCK) for (const x of [edge, right - FRAME]) context.fillRect(x, y, FRAME, 1);
    context.clearRect(inner, inner, width - 2 * inner, height - 2 * inner);
    return { wall, inner };
  }

  function attachPortal(box, order) {
    const field = box.querySelector('input, textarea');
    const control = field ?? box.closest('button');
    const hoverArea = field ? box : control;
    const look = field ? BOX : BUTTON;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let wall, inner, light, glow = look.rest, surge = 0, swallowed = null, sparks = [], hovered = false, visible = true, frame = 0, last = 0;
    canvas.setAttribute('aria-hidden', 'true');
    box.prepend(canvas);

    function resize() {
      const width = box.offsetWidth + 2 * SPILL, height = box.offsetHeight + 2 * SPILL;
      canvas.width = Math.round(width / TEXEL);
      canvas.height = Math.round(height / TEXEL);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ({ wall, inner } = buildWall(canvas.width, canvas.height));
      light = context.createImageData(canvas.width, canvas.height);
      paint(performance.now());
    }

    function plot(x, y, [red, green, blue], alpha) {
      const at = (y * light.width + x) * 4;
      light.data[at] = red;
      light.data[at + 1] = green;
      light.data[at + 2] = blue;
      light.data[at + 3] = alpha;
    }

    function paintSwirl(seconds, strength, opened, burst) {
      const { width, height } = light;
      const right = width - inner, bottom = height - inner;
      const middleX = width / 2, middleY = height / 2, radiusX = middleX - inner, radiusY = middleY - inner;
      const depth = mix(look.depth + Math.sin(seconds * 1.1), Math.min(radiusX, radiusY) * 2.2, opened);
      const reach = Math.ceil(depth) + 1;
      const power = strength * (1 + opened * 1.3);
      for (let y = inner; y < bottom; y++) {
        const isEdgeRow = y < inner + reach || y >= bottom - reach;
        for (let x = inner; x < right; x++) {
          if (!isEdgeRow && x === inner + reach) x = Math.max(x, right - reach);
          const fromEdge = Math.min(x - inner, y - inner, right - 1 - x, bottom - 1 - y) / depth;
          const u = x / 7, v = y / 7;
          let swirl = (Math.sin(u * 1.9 + seconds * 1.3 + Math.sin(v * 1.4 - seconds * .8) * 1.7)
            + Math.sin(v * 2.3 - seconds * 1.6 + Math.sin(u * 2.1 + seconds * .7) * 1.5)
            + Math.sin((u + v) * 1.6 + seconds * 2.1) * .55) / 3;
          if (opened) {
            const across = (x - middleX) / radiusX, down = (y - middleY) / radiusY;
            const radius = Math.hypot(across, down);
            swirl = mix(swirl, Math.sin(Math.atan2(down, across) * 2 + radius * 7 + seconds * 8) * .8, opened * .6);
            if (burst > 0 && burst < 1) swirl += 1.7 * (1 - burst * .6) * Math.exp(-(((radius - burst * 1.5) / .11) ** 2));
          }
          const threshold = BAYER[(y & 3) * 4 + (x & 3)];
          if (power * (1 - fromEdge + swirl * .22) < threshold) continue;
          const tone = clamp(Math.floor((swirl * .5 + .62 - fromEdge * .28) * PURPLES.length + threshold * .8), 0, PURPLES.length - 1);
          plot(x, y, PURPLES[tone], 235 - 150 * fromEdge * (1 - opened));
        }
      }
    }

    function paintLetters(age) {
      const { width, height } = light;
      const middleX = width / 2, middleY = height / 2, radiusX = middleX - inner, radiusY = middleY - inner;
      for (const pixel of swallowed.letters) {
        const across = (pixel.x - middleX) / radiusX, down = (pixel.y - middleY) / radiusY;
        const radius = Math.hypot(across, down);
        const leaves = 160 + radius * 260 + pixel.delay * 160;
        const pulled = progress(age, leaves, leaves + 560) ** 2;
        if (pulled === 1) continue;
        const angle = Math.atan2(down, across) + pulled * 2.6;
        const distance = radius * (1 - pulled);
        const x = pulled ? Math.round(middleX + Math.cos(angle) * distance * radiusX) : pixel.x;
        const y = pulled ? Math.round(middleY + Math.sin(angle) * distance * radiusY) : pixel.y;
        if (x >= inner && x < width - inner && y >= inner && y < height - inner) {
          const isOverPortal = light.data[(y * width + x) * 4 + 3] > 0;
          plot(x, y, isOverPortal ? LIT_LETTER : swallowed.ink, 255);
        }
      }
    }

    function paint(now) {
      const age = swallowed ? now - swallowed.at : 0;
      const opened = swallowed ? ease(progress(age, 0, SWALLOW.open)) * (1 - ease(progress(age, SWALLOW.closing, SWALLOW.end))) : 0;
      const strength = Math.max(glow, surge, Math.min(1, opened * 3));
      light.data.fill(0);
      if (strength > .01) paintSwirl(now / 1000, strength, opened, progress(age, SWALLOW.burst, SWALLOW.closing + 150));
      if (swallowed) paintLetters(age);
      context.putImageData(light, 0, 0);
      context.drawImage(wall, 0, 0);
      if (strength > .01) {
        context.globalAlpha = strength * .5;
        context.strokeStyle = '#9b5cff';
        context.strokeRect(inner - .5, inner - .5, canvas.width - 2 * inner + 1, canvas.height - 2 * inner + 1);
      }
      for (const spark of sparks) {
        context.globalAlpha = 1 - spark.age / spark.life;
        context.fillStyle = `rgb(${PURPLES[spark.tone]})`;
        context.fillRect(Math.round(spark.x), Math.round(spark.y), 1, 1);
      }
      context.globalAlpha = 1;
    }

    const isBusy = () => control.getAttribute('aria-disabled') === 'true';
    const targetGlow = () => control.matches(':focus-visible') || isBusy() ? 1 : hovered ? look.hover : look.rest;

    function tick(now) {
      const elapsed = now - last;
      if (!swallowed && elapsed < FRAME_GAP_MS) { frame = requestAnimationFrame(tick); return; }
      last = now;
      const step = Math.min(elapsed, 100), target = targetGlow();
      glow += (target - glow) * (1 - Math.exp(-step / 170));
      if (Math.abs(target - glow) < .01) glow = target;
      surge = Math.max(0, surge - step / SURGE_MS);
      for (const spark of sparks) {
        spark.age += step;
        spark.x += spark.driftX * step / 1000;
        spark.y += spark.driftY * step / 1000;
      }
      sparks = sparks.filter(spark => spark.age < spark.life);
      if (swallowed) {
        const age = now - swallowed.at;
        if (!swallowed.hasBurst && age > SWALLOW.closing) {
          swallowed.hasBurst = true;
          sparkAllAround();
        }
        if (age > SWALLOW.end) swallowed = null;
      }
      paint(now);
      const isLit = glow !== look.rest || surge > 0 || swallowed || sparks.length > 0;
      frame = isLit && visible ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (!light) return;
      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        glow = targetGlow();
        surge = 0;
        swallowed = null;
        sparks = [];
        paint(0);
      } else if (!frame && visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function throwSpark(x, isUpper) {
      sparks.push({
        x, y: isUpper ? inner - 2 : canvas.height - inner + 1,
        driftX: spread(9), driftY: (isUpper ? -1 : 1) * (5 + Math.random() * 9),
        age: 0, life: 500 + Math.random() * 500, tone: 3 + Math.floor(Math.random() * 3)
      });
    }

    function sparkAllAround() {
      for (let x = inner; x < canvas.width - inner; x += 5) throwSpark(x + spread(8), Math.random() < .5);
    }

    function sparkAtCaret() {
      if (reducedMotion.matches) return;
      if (swallowed) {
        swallowed.letters = [];
        swallowed.at = Math.min(swallowed.at, performance.now() - SWALLOW.closing);
      }
      const caret = caretIn(field);
      const x = (caret.x + field.offsetLeft + SPILL) / TEXEL;
      for (let count = 0; count < 3; count++) throwSpark(x + spread(14), caret.y < field.clientHeight / 2);
      sparks = sparks.slice(-60);
      wake();
    }

    function flare() {
      surge = 1;
      sparkAllAround();
      wake();
    }

    function swallowMessage() {
      const ink = getComputedStyle(field).color.match(/[\d.]+/g).slice(0, 3).map(Number);
      swallowed = { at: performance.now() + order * SWALLOW.stagger, letters: letterPixels(field), ink, hasBurst: false };
      wake();
    }

    function celebrate() {
      if (reducedMotion.matches || !visible) return;
      if (field) swallowMessage();
      else setTimeout(flare, SWALLOW.closing);
    }

    control.addEventListener('focus', wake);
    control.addEventListener('blur', wake);
    control.form.addEventListener('reset', celebrate);
    if (field) field.addEventListener('input', sparkAtCaret);
    else new MutationObserver(wake).observe(control, { attributeFilter: ['aria-disabled'] });
    hoverArea.addEventListener('pointerenter', event => { hovered = event.pointerType === 'mouse'; wake(); });
    hoverArea.addEventListener('pointerleave', () => { hovered = false; wake(); });
    reducedMotion.addEventListener('change', wake);
    new ResizeObserver(resize).observe(box);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      }).observe(box);
    }
  }

  document.querySelectorAll('.portal-box').forEach(attachPortal);
}
