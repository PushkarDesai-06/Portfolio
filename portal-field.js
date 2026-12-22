(() => {
  const TEXEL = 2;
  const SPILL = 14;
  const FRAME = 6;
  const BLOCK = 16;
  const FRAME_GAP_MS = 38;
  const SURGE_MS = 1300;
  const BOX = { rest: 0, hover: .42, depth: 7 };
  const BUTTON = { rest: .35, hover: 1, depth: 3 };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(value => (value + .5) / 16);
  const PURPLES = [[46, 10, 110], [74, 20, 160], [108, 36, 208], [146, 68, 240], [186, 118, 255], [224, 184, 255]];
  const OBSIDIAN = '#0c0814';
  const SPECKS = [['#050309', 30, 5], ['#181029', 14, 6], ['#26193d', 9, 4], ['#3a2a5c', 6, 2], ['#5d4a92', 3, 1]];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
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

  function caretIn(field) {
    const { padding, font, letterSpacing } = getComputedStyle(field);
    const mirror = document.createElement('div');
    const caret = document.createElement('span');
    Object.assign(mirror.style, {
      position: 'fixed', top: 0, left: 0, visibility: 'hidden', width: `${field.clientWidth}px`,
      padding, font, letterSpacing, overflowWrap: 'break-word', whiteSpace: field.matches('textarea') ? 'pre-wrap' : 'pre'
    });
    caret.textContent = '\u200b';
    mirror.append(field.value.slice(0, field.selectionEnd), caret);
    document.body.append(mirror);
    const x = clamp(caret.offsetLeft - field.scrollLeft, 0, field.clientWidth);
    const y = clamp(caret.offsetTop - field.scrollTop, 0, field.clientHeight);
    mirror.remove();
    return { x, y };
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

  function attachPortal(box) {
    const field = box.querySelector('input, textarea');
    const control = field ?? box.closest('button');
    const hoverArea = field ? box : control;
    const look = field ? BOX : BUTTON;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let wall, inner, light, glow = look.rest, surge = 0, sparks = [], hovered = false, visible = true, frame = 0, last = 0;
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

    function paintSwirl(seconds, strength) {
      const { width, height, data } = light;
      const depth = look.depth + Math.sin(seconds * 1.1), reach = look.depth + 2;
      const right = width - inner, bottom = height - inner;
      for (let y = inner; y < bottom; y++) {
        const isEdgeRow = y < inner + reach || y >= bottom - reach;
        for (let x = inner; x < right; x++) {
          if (!isEdgeRow && x === inner + reach) x = Math.max(x, right - reach);
          const fromEdge = Math.min(x - inner, y - inner, right - 1 - x, bottom - 1 - y) / depth;
          const u = x / 7, v = y / 7;
          const swirl = (Math.sin(u * 1.9 + seconds * 1.3 + Math.sin(v * 1.4 - seconds * .8) * 1.7)
            + Math.sin(v * 2.3 - seconds * 1.6 + Math.sin(u * 2.1 + seconds * .7) * 1.5)
            + Math.sin((u + v) * 1.6 + seconds * 2.1) * .55) / 3;
          const threshold = BAYER[(y & 3) * 4 + (x & 3)];
          if (strength * (1 - fromEdge + swirl * .22) < threshold) continue;
          const tone = clamp(Math.floor((swirl * .5 + .62 - fromEdge * .28) * PURPLES.length + threshold * .8), 0, PURPLES.length - 1);
          data.set([...PURPLES[tone], 235 - 150 * fromEdge], (y * width + x) * 4);
        }
      }
    }

    function paint(now) {
      const strength = Math.max(glow, surge);
      light.data.fill(0);
      if (strength > .01) paintSwirl(now / 1000, strength);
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
      if (elapsed < FRAME_GAP_MS) { frame = requestAnimationFrame(tick); return; }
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
      paint(now);
      const isLit = glow !== look.rest || surge > 0 || sparks.length > 0;
      frame = isLit && visible ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        glow = targetGlow();
        surge = 0;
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

    function sparkAtCaret() {
      if (reducedMotion.matches) return;
      const caret = caretIn(field);
      const x = (caret.x + field.offsetLeft + SPILL) / TEXEL;
      for (let count = 0; count < 3; count++) throwSpark(x + spread(14), caret.y < field.clientHeight / 2);
      sparks = sparks.slice(-60);
      wake();
    }

    function surgeThrough() {
      if (reducedMotion.matches) return;
      surge = 1;
      for (let x = inner; x < canvas.width - inner; x += 5) throwSpark(x + spread(8), Math.random() < .5);
      wake();
    }

    control.addEventListener('focus', wake);
    control.addEventListener('blur', wake);
    control.form.addEventListener('reset', surgeThrough);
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
})();
