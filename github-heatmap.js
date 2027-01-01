export default function initGithubHeatmap(canvasAvailable) {
  const figure = document.querySelector('#contrib');
  if (!figure) return;
  const chart = figure.querySelector('.contrib-chart');
  const scroller = figure.querySelector('.contrib-scroll');
  const total = figure.querySelector('#contrib-total');
  const readout = figure.querySelector('#contrib-readout');
  const status = figure.querySelector('#contrib-status');
  const fallback = document.querySelector('#contrib-fallback');
  const tip = figure.querySelector('.contrib-tip');
  const tipCard = tip.querySelector('.contrib-tip-card');
  const tipBody = tip.querySelector('.contrib-tip-body');
  const TEXT_SHIFT = 14;
  const TEXT_BLUR = 3;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const SVG = 'http://www.w3.org/2000/svg';
  const PITCH = 16;
  const RADIUS = 5.5;
  const LEFT = 36;
  const TOP = 23;
  const EDGE_FADE = 72;
  const FUTURE_DAYS = 30;
  const ENTRANCE = { visibleShare: .9, flight: 640, gather: 150, release: 280, spread: 950, stagger: 130, jitter: 260, settle: 7.5 };

  const levelOf = count => count === null ? 'future' : count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 11 ? 3 : 4;
  const plural = (count, word) => `${count.toLocaleString('en-IN')} ${word}${count === 1 ? '' : 's'}`;
  const longDate = date => date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const describeCount = ({ count, date }) => {
    if (count === null) return date > new Date() ? 'Still to come' : 'Not counted yet';
    return count ? plural(count, 'contribution') : 'No contributions';
  };
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const isAwaitingEntrance = () => scroller.classList.contains('awaits-view');
  function endEntrance() {
    if (!isAwaitingEntrance()) return;
    scroller.classList.remove('awaits-view');
    scroller.querySelector('.contrib-burst')?.remove();
    reducedMotion.removeEventListener('change', endEntrance);
  }

  function inspect(days, dayAt, latestDay) {
    const ring = chart.querySelector('.contrib-ring');
    const TIP_GAP = 9;
    const ARROW_INSET = 12;
    const springs = { x: { value: 0, velocity: 0, target: 0 }, y: { value: 0, velocity: 0, target: 0 }, width: { value: 0, velocity: 0, target: 0 } };
    let geometry = null;
    let tipHeight = 0;
    let current = null;
    let frame = 0;
    let lastTime = 0;
    let hideTimer = 0;

    const measure = () => {
      const chartBox = chart.getBoundingClientRect();
      const figureBox = figure.getBoundingClientRect();
      const viewBox = chart.viewBox.baseVal;
      geometry = { chartBox, scale: chartBox.width / viewBox.width, offsetX: chartBox.left - figureBox.left, offsetY: chartBox.top - figureBox.top, width: figureBox.width };
    };
    const centerOf = day => ({ x: LEFT + day.week * PITCH + RADIUS, y: TOP + day.weekday * PITCH + RADIUS });
    const dayFromPointer = event => {
      const x = (event.clientX - geometry.chartBox.left) / geometry.scale;
      const y = (event.clientY - geometry.chartBox.top) / geometry.scale;
      return dayAt.get(`${Math.round((x - LEFT - RADIUS) / PITCH)}:${Math.round((y - TOP - RADIUS) / PITCH)}`) ?? null;
    };

    const paint = () => {
      const { x, y, width } = springs;
      ring.setAttribute('cx', x.value.toFixed(2));
      ring.setAttribute('cy', y.value.toFixed(2));
      const dotX = geometry.offsetX + x.value * geometry.scale;
      const dotTop = geometry.offsetY + (y.value - RADIUS) * geometry.scale;
      const left = clamp(dotX - width.value / 2, 0, Math.max(0, geometry.width - width.value));
      const arrow = clamp(dotX - left, ARROW_INSET, width.value - ARROW_INSET);
      tipCard.style.width = `${width.value.toFixed(2)}px`;
      tip.style.setProperty('--tip-arrow', `${arrow.toFixed(2)}px`);
      tip.style.transform = `translate3d(${left.toFixed(2)}px, ${(dotTop - TIP_GAP - tipHeight).toFixed(2)}px, 0)`;
    };
    const settle = spring => { spring.value = spring.target; spring.velocity = 0; };
    const step = (spring, stiffness, dt) => {
      const offset = spring.value - spring.target;
      const decay = Math.exp(-stiffness * dt);
      const drift = (spring.velocity + stiffness * offset) * dt;
      spring.value = spring.target + (offset + drift) * decay;
      spring.velocity = (spring.velocity - stiffness * drift) * decay;
      const resting = Math.abs(spring.target - spring.value) < .01 && Math.abs(spring.velocity) < .01;
      if (resting) settle(spring);
      return resting;
    };
    const animate = time => {
      const dt = Math.min((time - lastTime) / 1000, 1 / 15);
      lastTime = time;
      const resting = [step(springs.x, 30, dt), step(springs.y, 30, dt), step(springs.width, 34, dt)].every(Boolean);
      paint();
      frame = resting ? 0 : requestAnimationFrame(animate);
    };
    const run = () => {
      if (reducedMotion.matches) {
        Object.values(springs).forEach(settle);
        paint();
        return;
      }
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    };

    const show = day => {
      if (isAwaitingEntrance()) return;
      clearTimeout(hideTimer);
      if (day === current) return;
      const appearing = !current;
      current = day;
      swapText(day, !appearing && !reducedMotion.matches);
      tipHeight = tipCard.offsetHeight;
      const center = centerOf(day);
      springs.x.target = center.x;
      springs.y.target = center.y;
      springs.width.target = textWidth();
      if (appearing) {
        Object.values(springs).forEach(settle);
        paint();
        figure.classList.add('is-inspecting');
        return;
      }
      run();
    };
    let tipText = tipBody.querySelector('.contrib-tip-text');
    const fillText = (element, day) => {
      element.querySelector('.contrib-tip-count').textContent = describeCount(day);
      element.querySelector('.contrib-tip-date').textContent = longDate(day.date);
    };
    const freeze = element => element.getAnimations().forEach(animation => { animation.commitStyles(); animation.cancel(); });
    const swapText = (day, animated) => {
      if (!animated) {
        tipBody.querySelectorAll('.contrib-tip-text').forEach(element => element !== tipText && element.remove());
        freeze(tipText);
        tipText.removeAttribute('style');
        fillText(tipText, day);
        return;
      }
      const leaving = tipText;
      tipText = leaving.cloneNode(true);
      tipText.removeAttribute('style');
      fillText(tipText, day);
      tipBody.append(tipText);
      freeze(leaving);
      const from = getComputedStyle(leaving);
      leaving.animate(
        [{ opacity: from.opacity, transform: from.transform, filter: from.filter }, { opacity: 0, transform: `translateX(${TEXT_SHIFT}px)`, filter: `blur(${TEXT_BLUR}px)` }],
        { duration: 220, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' },
      ).finished.then(() => leaving.remove(), () => {});
      tipText.animate(
        [{ opacity: 0, transform: `translateX(${-TEXT_SHIFT}px)`, filter: `blur(${TEXT_BLUR}px)` }, { opacity: 1, transform: 'translateX(0)', filter: 'blur(0)' }],
        { duration: 300, easing: 'cubic-bezier(.2, .8, .2, 1)' },
      );
    };
    const textWidth = () => {
      const body = getComputedStyle(tipBody);
      return tipText.offsetWidth + parseFloat(body.paddingLeft) + parseFloat(body.paddingRight) + tipCard.offsetWidth - tipCard.clientWidth;
    };

    const hide = delay => {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        current = null;
        figure.classList.remove('is-inspecting');
      }, delay);
    };
    const announce = day => {
      status.textContent = `${describeCount(day)}, ${longDate(day.date)}`;
    };
    const revealInScroller = day => {
      const { x } = centerOf(day);
      const dotLeft = x * geometry.scale - scroller.scrollLeft;
      const margin = EDGE_FADE + RADIUS * geometry.scale;
      if (dotLeft < margin || dotLeft > scroller.clientWidth - margin) {
        scroller.scrollLeft = x * geometry.scale - scroller.clientWidth / 2;
        measure();
      }
    };
    const moves = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
    chart.addEventListener('focus', () => {
      if (chart.matches(':focus-visible')) endEntrance();
      measure();
      const day = current ?? latestDay;
      revealInScroller(day);
      show(day);
      announce(day);
    });
    chart.addEventListener('blur', () => hide(0));
    chart.addEventListener('keydown', event => {
      const index = days.indexOf(current ?? latestDay);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1 : event.key in moves ? clamp(index + moves[event.key], 0, days.length - 1) : null;
      if (next === null) return;
      event.preventDefault();
      endEntrance();
      measure();
      revealInScroller(days[next]);
      show(days[next]);
      announce(days[next]);
    });

    const follow = event => {
      measure();
      const day = dayFromPointer(event);
      if (day) show(day);
      else if (current) hide(70);
    };

    chart.addEventListener('pointermove', event => event.pointerType === 'mouse' && !isAwaitingEntrance() && follow(event));
    chart.addEventListener('pointerdown', event => {
      endEntrance();
      follow(event);
    });
    chart.addEventListener('pointerleave', event => event.pointerType === 'mouse' && hide(70));
    chart.addEventListener('pointercancel', () => hide(0));
    document.addEventListener('pointerdown', event => !chart.contains(event.target) && current && hide(0));
    const reposition = () => {
      if (!current) return;
      measure();
      const dotX = geometry.offsetX + centerOf(current).x * geometry.scale;
      if (dotX < 0 || dotX > geometry.width) {
        hide(0);
        return;
      }
      paint();
    };
    scroller.addEventListener('scroll', reposition, { passive: true });
    addEventListener('resize', reposition);
  }
  const node = (name, attributes, text) => {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (text) element.textContent = text;
    return element;
  };

  const easeOut = t => 1 - (1 - t) ** 3;
  const mix = (from, to, t) => from + (to - from) * t;

  const between = (min, max) => min + Math.random() * (max - min);

  // Underdamped spring; the last term eases out whatever bounce is left so every dot lands exactly on its day.
  function springTo(progress, damping) {
    if (progress >= 1) return 1;
    const time = progress * ENTRANCE.settle;
    const frequency = Math.sqrt(1 - damping ** 2);
    const bounce = Math.exp(-damping * time) * (Math.cos(frequency * time) + damping / frequency * Math.sin(frequency * time));
    return 1 - bounce * (1 - progress ** 4);
  }

  // A single dot flies in from the left, gathers at the centre of the visible weeks, then every day springs out of it.
  // One canvas draws the motion, since moving hundreds of SVG circles drops frames on slower devices.
  function burstFromCentre(days, dots) {
    const { flight, gather, release, spread, stagger, jitter } = ENTRANCE;
    const { width: viewBoxWidth, height: viewBoxHeight } = chart.viewBox.baseVal;
    const scale = chart.getBoundingClientRect().width / viewBoxWidth;
    const viewLeft = scroller.scrollLeft / scale;
    const reach = scroller.clientWidth / scale / 2;
    const centreX = LEFT + Math.round((viewLeft + reach - LEFT - RADIUS) / PITCH) * PITCH + RADIUS;
    const centreY = TOP + 3 * PITCH + RADIUS;
    const startX = viewLeft - RADIUS * 3;
    const ceiling = TOP - 6;
    const accent = getComputedStyle(figure).getPropertyValue('--accent').trim();
    const fills = new Map();
    for (const dot of dots) {
      const { level } = dot.dataset;
      if (!fills.has(level)) fills.set(level, getComputedStyle(dot).fill);
    }
    const particles = days.map((day, index) => {
      const x = LEFT + day.week * PITCH + RADIUS;
      const y = TOP + day.weekday * PITCH + RADIUS;
      const distance = Math.min(1, Math.hypot(x - centreX, y - centreY) / reach);
      const offscreen = Math.abs(x - centreX) > reach + PITCH;
      return {
        x, y, offscreen,
        fill: fills.get(dots[index].dataset.level),
        delay: flight + gather + distance * stagger + Math.random() ** 1.6 * jitter,
        spreadX: spread * between(.8, 1.35),
        spreadY: spread * between(.6, 1.3),
        // Dots with further to travel bounce less, so they don't overshoot the frame.
        damping: mix(between(.42, .62), between(.64, .84), distance),
        driftX: between(-18, 18),
        driftY: between(-Math.min(34, y - RADIUS - ceiling), Math.min(34, viewBoxHeight - RADIUS - y)),
        startSize: between(.2, .7),
        swell: between(-.3, .45),
      };
    });
    const landed = Math.max(...particles.map(({ delay, spreadX, spreadY }) => delay + Math.max(spreadX, spreadY)));

    const ratio = scale * (devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.className = 'contrib-burst';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.round(viewBoxWidth * ratio);
    canvas.height = Math.round(viewBoxHeight * ratio);
    canvas.style.width = `${viewBoxWidth * scale}px`;
    canvas.style.height = `${viewBoxHeight * scale}px`;
    const context = canvas.getContext('2d');
    if (!context) return endEntrance();
    context.scale(ratio, ratio);
    scroller.append(canvas);

    const ellipse = (x, y, radiusX, radiusY, fill, opacity) => {
      context.globalAlpha = opacity;
      context.fillStyle = fill;
      context.beginPath();
      context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
      context.fill();
    };
    const drawSeed = elapsed => {
      if (elapsed < flight) {
        const travelled = easeOut(elapsed / flight);
        ellipse(mix(startX, centreX, travelled), centreY, RADIUS * mix(2.3, 1.6, travelled), RADIUS * mix(1.25, 1.6, travelled), accent, 1);
      } else if (elapsed < flight + gather) {
        const gathered = easeOut((elapsed - flight) / gather);
        const radius = RADIUS * mix(1.6, .85, gathered);
        ellipse(centreX, centreY, radius, radius, accent, 1);
      } else if (elapsed < flight + gather + release) {
        const released = easeOut((elapsed - flight - gather) / release);
        const radius = RADIUS * mix(.85, 2.4, released);
        ellipse(centreX, centreY, radius, radius, accent, 1 - released);
      }
    };
    const drawDays = elapsed => {
      for (const dot of particles) {
        const age = elapsed - dot.delay;
        if (age <= 0) continue;
        if (dot.offscreen) {
          ellipse(dot.x, dot.y, RADIUS, RADIUS, dot.fill, 1);
          continue;
        }
        const alongX = springTo(age / dot.spreadX, dot.damping);
        const alongY = springTo(age / dot.spreadY, dot.damping);
        const wander = Math.sin(Math.PI * Math.min(1, age / dot.spreadX * 1.7)) ** 2;
        const size = mix(dot.startSize, 1, Math.min(1, alongX)) + dot.swell * wander;
        const radius = RADIUS * Math.max(.15, size);
        const x = mix(centreX, dot.x, alongX) + dot.driftX * wander;
        const y = clamp(mix(centreY, dot.y, alongY) + dot.driftY * wander, ceiling + radius, viewBoxHeight - radius);
        ellipse(x, y, radius, radius, dot.fill, Math.min(1, age / 140));
      }
    };

    let start = null;
    requestAnimationFrame(function step(time) {
      start ??= time;
      const elapsed = time - start;
      if (elapsed >= landed || !isAwaitingEntrance()) return endEntrance();
      context.clearRect(0, 0, viewBoxWidth, viewBoxHeight);
      drawDays(elapsed);
      drawSeed(elapsed);
      requestAnimationFrame(step);
    });
  }

  function syncEdgeFades() {
    const hiddenRight = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft;
    scroller.style.setProperty('--fade-left', `${clamp(scroller.scrollLeft, 0, EDGE_FADE)}px`);
    scroller.style.setProperty('--fade-right', `${clamp(hiddenRight, 0, EDGE_FADE)}px`);
  }

  function render({ start, counts }) {
    const first = new Date(`${start}T00:00:00`);
    const days = [...counts, ...Array(FUTURE_DAYS).fill(null)].map((count, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() + index);
      return { date, count, week: Math.floor((index + first.getDay()) / 7), weekday: date.getDay() };
    });
    const latestDay = days[counts.length - 1];
    const weeks = days.at(-1).week + 1;
    const contributions = counts.reduce((sum, count) => sum + count, 0);
    const activeDays = counts.filter(Boolean).length;
    const summary = `${plural(contributions, 'contribution')} in the last year`;

    const widthFor = weekCount => LEFT + weekCount * PITCH;
    chart.setAttribute('viewBox', `0 0 ${widthFor(weeks)} ${TOP + 7 * PITCH}`);
    chart.style.setProperty('--future-growth', widthFor(weeks) / widthFor(latestDay.week + 1));
    chart.setAttribute('aria-label', `${plural(activeDays, 'active day')} on GitHub, ${summary}. Use the arrow keys to read each day.`);
    const labels = document.createDocumentFragment();
    for (const day of days) {
      const startsMonth = day.weekday === 0 && (day.date.getDate() <= 7 || day.week === 0) && day.week < weeks - 1;
      if (startsMonth) labels.append(node('text', { x: LEFT + day.week * PITCH, y: 13 }, day.date.toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3)));
    }
    ['Mon', 'Wed', 'Fri'].forEach((name, row) => labels.append(node('text', { x: 0, y: TOP + PITCH * (row * 2 + 1) + 9 }, name)));
    const dots = days.map((day, index) => node('circle', {
      cx: LEFT + day.week * PITCH + RADIUS,
      cy: TOP + day.weekday * PITCH + RADIUS,
      r: RADIUS,
      'data-level': levelOf(day.count),
      'data-index': index,
    }));
    chart.replaceChildren(labels, ...dots);

    total.textContent = plural(activeDays, 'active day');
    readout.textContent = summary;
    const dayAt = new Map(days.map(day => [`${day.week}:${day.weekday}`, day]));
    chart.append(node('circle', { class: 'contrib-ring', r: RADIUS + 2.25 }));
    inspect(days, dayAt, latestDay);
    figure.hidden = false;
    fallback.hidden = true;
    requestAnimationFrame(() => {
      scroller.scrollLeft = scroller.scrollWidth;
      syncEdgeFades();
    });
    scroller.addEventListener('scroll', syncEdgeFades, { passive: true });
    addEventListener('resize', syncEdgeFades);
    if (!canvasAvailable || reducedMotion.matches || !window.whenFirstSeen) return;
    scroller.classList.add('awaits-view');
    reducedMotion.addEventListener('change', endEntrance);
    window.whenFirstSeen(scroller, ENTRANCE.visibleShare, () => { if (isAwaitingEntrance()) burstFromCentre(days, dots); });
  }

  fetch('/assets/github-contributions.json')
    .then(response => response.ok ? response.json() : Promise.reject(new Error(response.status)))
    .then(render)
    .catch(() => { figure.hidden = true; });
}
