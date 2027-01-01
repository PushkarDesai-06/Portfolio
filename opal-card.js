const vertex = `
  attribute vec2 pos;
  varying vec2 uv;
  void main() {
    uv = pos * .5 + .5;
    gl_Position = vec4(pos, 0., 1.);
  }`;

const foil = `
  precision highp float;
  uniform vec2 light;
  uniform float entrance;
  uniform float daylight;
  varying vec2 uv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.51, 73.32))) * 31234.55); }
  float beam(float v, float w) { return exp(-v * v / w); }

  void main() {
    vec2 p = uv * vec2(1.8, 1.);
    vec2 hub = p - vec2(1.42, .5);
    float radius = length(hub);
    float tilt = dot(light, vec2(-.92, .52));
    float sweep = smoothstep(.1, .83, entrance);
    float t = p.x + .46 * p.y + mix(2.1, tilt, sweep);
    float grain = hash(floor(p * 1050.)) - .5;
    float brushed = hash(vec2(floor(p.y * 1150.), 1.)) - .5;

    float graphite = .075 + .035 * cos(6. * t - 3.) + .032 * uv.y;
    graphite += .068 * beam(t - 1.22, .024) + .035 * brushed + .026 * grain;
    float angle = atan(hub.y, hub.x) + tilt;
    float radial = 1. - smoothstep(.23, .49, radius);
    graphite += radial * (.055 * cos(6. * angle) + .013 * sin(840. * radius));

    float band = t - 1.62 + .065 * sin(p.y * 5. + light.x);
    float glint = beam(band, .018) + .32 * beam(band + .33, .002);
    float phase = band * 22. + 3. * p.y + 2. * light.y;
    vec3 spectrum = cos(phase + vec3(.3, 2.4, 4.5));
    float intensity = .46 + .54 * smoothstep(.76, 1.17, p.x);
    vec3 color = graphite * vec3(.95, .97, 1.06) + intensity * glint * (.29 + .28 * spectrum);
    float silver = .78 + .085 * cos(6. * t - 3.) + .055 * uv.y;
    silver += .105 * beam(t - 1.22, .024) + .06 * brushed + .038 * grain;
    silver += radial * (.095 * cos(6. * angle) + .02 * sin(840. * radius));
    color = mix(color, vec3(silver) + glint * (.035 + .21 * spectrum), daylight);
    float flash = sin(sweep * 3.14159);
    color += flash * (.17 * beam(band, .045) + .24 * beam(band, .0015));
    gl_FragColor = vec4(color, 1.);
  }`;

function createFinish(canvas, fragment) {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const light = gl.getUniformLocation(program, 'light');
  const entrance = gl.getUniformLocation(program, 'entrance');
  const daylight = gl.getUniformLocation(program, 'daylight');
  return (x, y, progress, theme) => {
    gl.uniform1f(daylight, theme);
    gl.uniform1f(entrance, progress);
    gl.uniform2f(light, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export default function initOpalCard(mobile) {
  const stage = document.querySelector('.opal');
  const card = stage.querySelector('.opal-card');
  const button = stage.querySelector('.opal-toggle');
  const contact = stage.querySelector('.opal-back');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  let angle = 0;
  let swipe;
  let suppressClick = false;

  function turnTo(degrees) {
    card.style.transform = `rotateY(${degrees}deg)`;
  }

  function flip(direction) {
    const open = card.classList.toggle('is-flipped');
    angle += 180 * (direction ?? (open ? 1 : -1));
    turnTo(angle);
    contact.inert = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Show card front' : 'Flip for contact details');
  }

  button.hidden = false;
  button.addEventListener('click', () => flip());

  card.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    suppressClick = false;
    if (event.pointerType !== 'touch') return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, width: card.clientWidth };
  });

  card.addEventListener('pointermove', event => {
    if (event.pointerId !== swipe?.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (!swipe.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      suppressClick = true;
      if (Math.abs(dx) <= Math.abs(dy)) {
        swipe = undefined;
        return;
      }
      swipe.dragging = true;
      reset();
    }
    if (motion.matches) return;
    card.style.transition = 'none';
    turnTo(angle + Math.max(-75, Math.min(75, dx / swipe.width * 150)));
  });

  function endSwipe(event) {
    if (event.pointerId !== swipe?.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    const threshold = Math.min(48, swipe.width * .12);
    swipe = undefined;
    card.style.transition = '';
    if (event.type === 'pointerup' && Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true;
      flip(Math.sign(dx));
    } else {
      turnTo(angle);
    }
  }

  card.addEventListener('pointerup', endSwipe);
  card.addEventListener('pointercancel', endSwipe);
  card.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  let x = 0, y = 0;
  let targetX = 0, targetY = 0;
  let velocityX = 0, velocityY = 0;
  const canvas = card.querySelector('.opal-foil');
  if (mobile) {
    canvas.width = Math.min(canvas.width, Math.ceil(card.clientWidth * Math.min(2, devicePixelRatio)));
    canvas.height = Math.round(canvas.width / 1.8);
  }
  const root = document.documentElement;
  const themeLevel = () => root.dataset.theme === 'light' ? 1 : 0;
  let daylight = themeLevel();
  let entrance;
  let drawCard;
  const foilProgress = () => mobile ? 1 : entrance?.effect.getComputedTiming().progress ?? 1;
  function paint() {
    drawCard?.(x, y, foilProgress(), daylight);
  }
  let fade;
  function syncFinish() {
    cancelAnimationFrame(fade);
    const target = themeLevel();
    if (motion.matches || root.classList.contains('theme-waving')) {
      daylight = target;
      paint();
      return;
    }
    const initial = daylight;
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, Math.max(0, (now - startTime) / 380));
      daylight = initial + (target - initial) * t * t * (3 - 2 * t);
      paint();
      if (t < 1) fade = requestAnimationFrame(step);
    }
    fade = requestAnimationFrame(step);
  }
  new MutationObserver(syncFinish).observe(root, { attributeFilter: ['data-theme'] });
  motion.addEventListener('change', syncFinish);

  function start() {
    try {
      drawCard = createFinish(canvas, foil);
    } catch {
      drawCard = undefined;
    }
    canvas.hidden = !drawCard;
    paint();
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    drawCard = undefined;
    canvas.hidden = true;
  });
  canvas.addEventListener('webglcontextrestored', start);
  start();

  const slots = mobile ? [] : [...card.querySelectorAll('#opal-slots rect')];
  const slotProgress = new Float32Array(slots.length).fill(-1);
  function openSlots(progress) {
    slots.forEach((slot, i) => {
      const t = Math.max(0, Math.min(1, (progress - .42 - i * .015) / .22));
      if (slotProgress[i] === t) return;
      slotProgress[i] = t;
      const length = t * t * (3 - 2 * t);
      const width = 1 - (1 - t) ** 3;
      slot.setAttribute('transform', `translate(710 197) rotate(${-14 * (1 - length)}) scale(${width} ${length}) translate(-710 -197)`);
    });
  }

  let frame = null;
  let previousTime;
  const response = 22;

  function animate(time) {
    const dt = Math.min(0.032, Math.max(0, time - previousTime) / 1000);
    previousTime = time;
    const decay = Math.exp(-response * dt);
    const offsetX = x - targetX;
    const offsetY = y - targetY;
    const stepX = (velocityX + response * offsetX) * dt;
    const stepY = (velocityY + response * offsetY) * dt;
    x = targetX + (offsetX + stepX) * decay;
    y = targetY + (offsetY + stepY) * decay;
    velocityX = (velocityX - response * stepX) * decay;
    velocityY = (velocityY - response * stepY) * decay;

    const progress = foilProgress();
    if (entrance) openSlots(progress);
    const settled = Math.hypot(x - targetX, y - targetY, velocityX / response, velocityY / response) < 0.0001;
    if ((settled && progress === 1) || motion.matches) {
      x = targetX;
      y = targetY;
      velocityX = velocityY = 0;
      frame = null;
    } else {
      frame = requestAnimationFrame(animate);
    }
    stage.style.setProperty('--rx', -y * 10 + 'deg');
    stage.style.setProperty('--ry', x * 14 + 'deg');
    drawCard?.(x, y, progress, daylight);
  }

  function aim(nextX, nextY) {
    targetX = nextX;
    targetY = nextY;
    if (frame !== null) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function dealCard() {
    const tilt = stage.querySelector('.opal-tilt');
    if (motion.matches || document.hidden || !tilt.animate || stage.getBoundingClientRect().bottom <= 0) return;
    openSlots(0);
    const duration = mobile ? 880 : 1040;
    const path = mobile ? [
      { transform: 'translate3d(-112%, 16%, -60px) rotateZ(-16deg) rotateY(-17deg) rotateX(49deg) scale(.91)', easing: 'cubic-bezier(.22,.54,.25,1)' },
      { offset: .68, transform: 'translate3d(.5%, -1%, 15px) rotateZ(-1.6deg) rotateY(2deg) rotateX(-3deg) scale(1.006)', easing: 'ease-in-out' },
      { transform: 'translate3d(0%, 0%, 0px) rotateZ(-3deg) rotateY(0deg) rotateX(0deg) scale(1)' }
    ] : [
      { offset: 0, transform: 'translate3d(-18%, 22%, -280px) rotateZ(-21deg) rotateY(-36deg) rotateX(84deg) scale(.7)', easing: 'cubic-bezier(.28,.05,.38,1)' },
      { offset: .48, transform: 'translate3d(1%, -2%, 48px) rotateZ(4deg) rotateY(6deg) rotateX(-8deg) scale(1.015)', easing: 'ease-in-out' },
      { offset: .72, transform: 'translate3d(0%, .5%, -7px) rotateZ(-.7deg) rotateY(-1deg) rotateX(1.6deg) scale(1)', easing: 'ease-out' },
      { offset: 1, transform: 'translate3d(0%, 0%, 0px) rotateZ(0deg) rotateY(0deg) rotateX(0deg) scale(1)' }
    ];
    entrance = tilt.animate(path, { duration, fill: 'backwards', composite: mobile ? 'replace' : 'add' });
    const foilFade = card.querySelector('.opal-metal').animate([
      { opacity: 0 }, { opacity: 1 }
    ], { duration: 220, easing: 'cubic-bezier(.24,.45,.32,1)', fill: 'backwards' });

    const lettering = [...card.querySelectorAll(mobile ? '.opal-front svg' : '.opal-front text')].map((line, i) =>
      line.animate([
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { delay: i * 58, duration: 390, easing: 'cubic-bezier(.28,.28,.25,1)', fill: 'backwards' })
    );
    const glint = mobile && card.querySelector('.opal-glint').animate([
      { transform: 'translateX(-75%)', opacity: 0 },
      { offset: .5, transform: 'translateX(0%)', opacity: .85 },
      { transform: 'translateX(75%)', opacity: 0 }
    ], { duration: 690, easing: 'ease-in-out' });

    function finishDeal() {
      entrance.onfinish = null;
      entrance.oncancel = null;
      if (entrance.playState !== 'idle') entrance.finish();
      foilFade.finish();
      if (glint) glint.finish();
      lettering.forEach(animation => animation.finish());
      slots.forEach(slot => slot.removeAttribute('transform'));
      motion.removeEventListener('change', finishDeal);
      document.removeEventListener('visibilitychange', finishDeal);
      entrance = null;
      if (!mobile) paint();
    }
    motion.addEventListener('change', finishDeal);
    document.addEventListener('visibilitychange', finishDeal);
    entrance.onfinish = finishDeal;
    entrance.oncancel = finishDeal;
    if (!mobile) aim(targetX, targetY);
    return entrance;
  }

  function follow(event) {
    if (motion.matches) return;
    if (event.pointerType === 'touch' && (entrance || suppressClick || event.type === 'pointerenter')) return;
    const rect = stage.getBoundingClientRect();
    aim((event.clientX - rect.left) / rect.width - .5, (event.clientY - rect.top) / rect.height - .5);
  }

  const reset = () => {
    if (targetX || targetY) aim(0, 0);
  };
  stage.addEventListener('pointerenter', follow);
  stage.addEventListener('pointermove', follow);
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('pointercancel', reset);
  motion.addEventListener('change', reset);
  return dealCard;
}
