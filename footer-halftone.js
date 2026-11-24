(() => {
  const feature = document.querySelector('[data-footer-style="halftone"] .footer-feature');
  if (!feature) return;

  const control = feature.querySelector('.footer-halftone-control');
  const canvas = control.querySelector('canvas');
  const staticArt = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');

  const flow = {
    amplitude: 0.8,
    timeStep: 0.0045,
    holdAmplitude: 2,
    holdTimeStep: 1.5,
    easing: 0.03,
    frameMs: 1000 / 60,
    revealDelayMs: 300,
    revealMs: 2000
  };
  const cellSize = 4;
  const maxScale = 1.5;

  const vertexSource = `#version 300 es
    void main() {
      vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
      gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
    }
  `;

  const fragmentSource = `#version 300 es
    precision highp float;

    uniform vec2 uResolution;
    uniform vec2 uFieldResolution;
    uniform float uCell;
    uniform float uTime;
    uniform float uAmplitude;
    uniform float uReveal;
    uniform vec3 uInk;
    out vec4 color;

    const float gooeyness = 0.58;
    const float contrast = 1.5;

    float field(vec2 uv) {
      vec2 c = 2.0 * uv - 1.0;
      float warp = uAmplitude * uReveal;
      c += warp * 0.4 * sin(c.yx + vec2(1.2, 3.4) + uTime);
      c += warp * 0.2 * sin(5.2 * c.yx + vec2(3.5, 0.4) + uTime);
      c += warp * 0.3 * sin(3.5 * c.yx + vec2(1.2, 3.1) + uTime);
      c += warp * 1.6 * sin(0.4 * c.yx + vec2(0.8, 2.4) + uTime);

      float rings = length(c);
      float band = 0.0;
      for (int i = 0; i < 4; i++) band = mix(band, float(i) / 3.0, cos(float(i) * rings));
      return clamp(band, 0.0, 1.0);
    }

    float dotRadius(float luma) {
      float ink = 1.0 - clamp((luma - 0.5) * contrast + 0.5, 0.0, 1.0);
      return ink * uCell * 0.6 + uCell * 0.05;
    }

    float smoothMin(float a, float b, float k) {
      float h = max(k - abs(a - b), 0.0) / k;
      return min(a, b) - h * h * k * 0.25;
    }

    void main() {
      vec2 pixel = gl_FragCoord.xy;
      vec2 baseCell = floor(pixel / uCell);
      float nearest = 1.0e5;
      float blend = gooeyness * 1.5 * uCell;

      for (int dx = -1; dx <= 1; dx++) {
        for (int dy = -1; dy <= 1; dy++) {
          vec2 cell = baseCell + vec2(float(dx), float(dy));
          if (mod(cell.x + cell.y, 2.0) > 0.5) continue;
          vec2 center = (cell + 0.5) * uCell;
          float radius = dotRadius(field((cell + 0.5) / uFieldResolution));
          nearest = smoothMin(nearest, length(pixel - center) - radius, blend);
        }
      }

      float edge = max(fwidth(nearest), 0.0001);
      float shape = 1.0 - smoothstep(-edge, edge, nearest);
      color = vec4(uInk, shape * uReveal);
    }
  `;

  function createRenderer() {
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
    if (!gl) return null;

    const program = gl.createProgram();
    if (!program) return null;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);

    const uniforms = Object.fromEntries(
      ['uResolution', 'uFieldResolution', 'uCell', 'uTime', 'uAmplitude', 'uReveal', 'uInk']
        .map(name => [name, gl.getUniformLocation(program, name)])
    );
    const sample = document.createElement('canvas');
    sample.width = sample.height = 1;
    const colorSample = sample.getContext('2d', { willReadFrequently: true });
    if (!colorSample) return null;

    return {
      resize() {
        const bounds = feature.getBoundingClientRect();
        const scale = Math.min(devicePixelRatio, maxScale);
        const width = Math.max(1, Math.round(bounds.width * scale));
        const height = Math.max(1, Math.round(bounds.height * scale));
        const cell = cellSize * scale;
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.uResolution, width, height);
        gl.uniform2f(uniforms.uFieldResolution, Math.ceil(width / cell) + 1, Math.ceil(height / cell) + 1);
        gl.uniform1f(uniforms.uCell, cell);
      },
      theme() {
        colorSample.fillStyle = getComputedStyle(control).color;
        colorSample.fillRect(0, 0, 1, 1);
        const [red, green, blue] = colorSample.getImageData(0, 0, 1, 1).data;
        gl.uniform3f(uniforms.uInk, red / 255, green / 255, blue / 255);
      },
      draw({ time, amplitude, reveal }) {
        gl.uniform1f(uniforms.uTime, time);
        gl.uniform1f(uniforms.uAmplitude, amplitude);
        gl.uniform1f(uniforms.uReveal, reveal);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  const easeOutCubic = progress => 1 - (1 - progress) ** 3;
  const state = { time: 0, amplitude: flow.amplitude, timeStep: flow.timeStep, reveal: 0 };
  let visible = !('IntersectionObserver' in window);
  let renderer;
  let frame = 0;
  let previousTime = 0;
  let revealStart = 0;
  let held = false;

  function animate(now) {
    const frames = previousTime ? Math.min((now - previousTime) / flow.frameMs, 3) : 0;
    previousTime = now;
    revealStart ||= now + flow.revealDelayMs;
    state.reveal = easeOutCubic(Math.min(Math.max((now - revealStart) / flow.revealMs, 0), 1));

    const easing = 1 - (1 - flow.easing) ** frames;
    const targetAmplitude = flow.amplitude * (held ? flow.holdAmplitude : 1);
    const targetTimeStep = flow.timeStep * (held ? flow.holdTimeStep : 1);
    state.amplitude += (targetAmplitude - state.amplitude) * easing;
    state.timeStep += (targetTimeStep - state.timeStep) * easing;
    state.time += state.timeStep * frames;

    renderer.draw(state);
    frame = requestAnimationFrame(animate);
  }

  function syncAnimation() {
    if (staticArt.matches || !visible || document.hidden || renderer === null) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      held = false;
      if (staticArt.matches || renderer === null) {
        control.hidden = true;
        feature.classList.remove('has-halftone-animation');
      }
      return;
    }
    if (frame) return;
    renderer ??= createRenderer();
    if (!renderer) return;
    control.hidden = false;
    renderer.resize();
    renderer.theme();
    renderer.draw(state);
    feature.classList.add('has-halftone-animation');
    frame = requestAnimationFrame(animate);
  }

  const hold = () => { held = true; };
  const release = () => { held = false; };
  const isHoldKey = event => event.key === ' ' || event.key === 'Enter';

  control.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    control.setPointerCapture(event.pointerId);
    hold();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) {
    control.addEventListener(event, release);
  }
  control.addEventListener('keydown', event => { if (isHoldKey(event)) hold(); });
  control.addEventListener('keyup', event => { if (isHoldKey(event)) release(); });
  canvas.addEventListener('webglcontextlost', () => {
    renderer = null;
    syncAnimation();
  });

  const resize = () => { if (frame) renderer.resize(); };
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(feature);
  window.addEventListener('resize', resize);
  new MutationObserver(() => { if (frame) renderer.theme(); })
    .observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', syncAnimation);
  staticArt.addEventListener('change', syncAnimation);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }).observe(feature);
  }
  syncAnimation();
})();
