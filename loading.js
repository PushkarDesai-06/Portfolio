(() => {
  const root = document.documentElement;
  const page = document.querySelector('#portfolio');
  const loader = document.querySelector('#site-loader');
  const message = document.querySelector('#loading-message');
  const progress = document.querySelector('#loading-progress');
  const retryButton = document.querySelector('#loading-retry');
  const stickers = Array.from(document.querySelectorAll('[data-sticker] img'));
  page.inert = true;
  page.setAttribute('aria-busy', 'true');

  function waitForImage(image) {
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', failed);
      };
      const failed = () => { cleanup(); reject(new Error('Sticker image could not load')); };
      const loaded = async () => {
        cleanup();
        try {
          if (!image.naturalWidth) throw new Error('Sticker image is empty');
          if (image.decode) await image.decode();
          resolve();
        } catch (error) { reject(error); }
      };
      if (image.complete) {
        if (image.naturalWidth) loaded();
        else failed();
        return;
      }
      image.addEventListener('load', loaded, { once: true });
      image.addEventListener('error', failed, { once: true });
    });
  }

  function noiseField(scale) {
    const stride = Math.ceil(innerWidth / scale) + 2;
    const samples = Float32Array.from({ length: stride * (Math.ceil(innerHeight / scale) + 2) }, () => Math.random() - .5);
    const smooth = t => t * t * (3 - 2 * t);
    return (x, y) => {
      const u = x / scale;
      const v = y / scale;
      const i = Math.floor(v) * stride + Math.floor(u);
      const tx = smooth(u % 1);
      const ty = smooth(v % 1);
      const row = index => samples[index] * (1 - tx) + samples[index + 1] * tx;
      return row(i) * (1 - ty) + row(i + stride) * ty;
    };
  }

  let cleanupTransition;
  function finishOpening() {
    cleanupTransition?.();
    cleanupTransition = undefined;
    revealPage();
  }

  const COVER_MS = 620;
  const HOLD_MS = 90;
  const CLEAR_MS = 760;
  const MAX_FRAME_MS = 34;

  const DOT_VERTEX = `#version 300 es
    layout(location = 0) in vec4 cell;
    uniform vec2 size;
    uniform float pitch, cover, clear;
    out vec2 offset;
    flat out float radius, grown;
    const float SOFTNESS = .45;
    float stage(float front) { return smoothstep(0., 1., (front * (1. + SOFTNESS) - cell.w) / SOFTNESS); }
    void main() {
      vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
      vec2 place = (cell.xy + corner * pitch) / size * 2. - 1.;
      offset = (corner - .5) * pitch;
      radius = cell.z;
      grown = stage(cover) * (1. - stage(clear));
      gl_Position = vec4(place.x, -place.y, 0., 1.);
    }`;
  const DOT_FRAGMENT = `#version 300 es
    precision highp float;
    uniform float pitch;
    uniform vec3 background, accent;
    in vec2 offset;
    flat in float radius, grown;
    out vec4 pigment;
    void main() {
      if (grown <= 0.) discard;
      vec2 away = abs(offset);
      float tile = mix(length(away), max(away.x, away.y), grown);
      float alpha = clamp(grown * (pitch * .5 + 1.) - tile + .5, 0., 1.);
      float dot_ = clamp(radius * smoothstep(.2, 1., grown) - length(offset) + .5, 0., 1.);
      pigment = vec4(mix(background, accent, dot_ * .72) * alpha, alpha);
    }`;

  function createDotPainter(canvas, cells, pitch, colors) {
    const gl = canvas.getContext('webgl2', { antialias: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, DOT_VERTEX], [gl.FRAGMENT_SHADER, DOT_FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, cells, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const uniform = name => gl.getUniformLocation(program, name);
    const rgb = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    gl.uniform2f(uniform('size'), canvas.width, canvas.height);
    gl.uniform1f(uniform('pitch'), pitch);
    gl.uniform3fv(uniform('background'), rgb(colors.background));
    gl.uniform3fv(uniform('accent'), rgb(colors.accent));
    const cover = uniform('cover');
    const clear = uniform('clear');
    return {
      draw(covered, cleared) {
        gl.uniform1f(cover, covered);
        gl.uniform1f(clear, cleared);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cells.length / 4);
      },
      release: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    };
  }

  function layOutDots(width, height, ratio, pitch) {
    const mark = loader.querySelector('.loading-mark').getBoundingClientRect();
    const cx = mark.left + mark.width / 2;
    const cy = mark.top + mark.height / 2;
    const scale = Math.min(innerWidth, innerHeight);
    const blobs = noiseField(scale * .28);
    const edges = noiseField(scale * .075);
    const dots = [];
    for (let y = 0; y < height; y += pitch) {
      for (let x = 0; x < width; x += pitch) {
        const px = x / ratio;
        const py = y / ratio;
        const distance = Math.hypot((px - cx) / root.clientWidth, (py - cy) / innerHeight);
        const edge = edges(px, py);
        const noise = .46 * blobs(px, py) + .17 * edge + .08 * Math.random();
        const size = .5 + .6 * edge + .4 * (Math.random() - .5);
        dots.push({ x, y, radius: pitch * (.09 + .31 * size), order: distance + noise });
      }
    }
    dots.sort((a, b) => a.order - b.order);
    const cells = new Float32Array(dots.length * 4);
    dots.forEach(({ x, y, radius }, index) => cells.set([x, y, radius, index / dots.length], index * 4));
    return cells;
  }

  function playDotTransition() {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || document.hidden) return revealPage();

    const canvas = document.createElement('canvas');
    canvas.className = 'opening-dots';
    canvas.setAttribute('aria-hidden', 'true');
    const viewWidth = root.clientWidth;
    const ratio = Math.min(2, Math.sqrt(4000000 / (viewWidth * innerHeight)), devicePixelRatio);
    canvas.width = Math.ceil(viewWidth * ratio);
    canvas.height = Math.ceil(innerHeight * ratio);
    const pitch = Math.ceil(Math.max(8, Math.sqrt(viewWidth * innerHeight / 30000)) * ratio);
    const theme = getComputedStyle(root);
    let painter;
    try {
      painter = createDotPainter(canvas, layOutDots(canvas.width, canvas.height, ratio, pitch), pitch, {
        background: theme.getPropertyValue('--accent-soft').trim(),
        accent: theme.getPropertyValue('--accent').trim(),
      });
    } catch {}
    if (!painter) return revealPage();

    function onVisibilityChange() {
      if (document.hidden) finishOpening();
    }

    const ease = t => .5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;
    let elapsed = 0;
    let previous;
    painter.draw(0, 0);
    document.body.append(canvas);
    document.addEventListener('visibilitychange', onVisibilityChange);
    let frameId = requestAnimationFrame(frame);
    cleanupTransition = () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.remove();
      painter.release();
    };

    // A slow frame pauses the dots instead of making them jump ahead.
    function frame(now) {
      elapsed += Math.min(MAX_FRAME_MS, Math.max(0, now - (previous ?? now)));
      previous = now;
      if (elapsed >= COVER_MS + HOLD_MS + CLEAR_MS || motion.matches || document.hidden) return finishOpening();
      painter.draw(ease(elapsed / COVER_MS), ease((elapsed - COVER_MS - HOLD_MS) / CLEAR_MS));
      if (elapsed >= COVER_MS) revealPage();
      frameId = requestAnimationFrame(frame);
    }
  }

  let revealed = false;
  function revealPage() {
    if (revealed) return;
    revealed = true;
    clearTimeout(revealTimeout);
    page.inert = false;
    page.removeAttribute('aria-busy');
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    loader.hidden = true;
    document.dispatchEvent(new Event('portfolio-ready'));
  }
  const revealTimeout = setTimeout(finishOpening, Math.max(0, 6000 - performance.now()));

  async function prepareStickers(retry = false) {
    retryButton.hidden = true;
    retryButton.disabled = true;
    loader.classList.remove('has-error');
    message.textContent = 'Loading the workbench illustrations.';
    let loaded = 0;
    progress.max = stickers.length;
    progress.value = 0;
    const results = await Promise.allSettled(stickers.map(async image => {
      if (retry && !image.naturalWidth) {
        const url = new URL(image.src, location.href);
        url.searchParams.set('retry', String(Date.now()));
        if (image.srcset) {
          image.srcset = image.srcset.split(',').map(candidate => {
            const [path, width] = candidate.trim().split(/\s+/);
            const source = new URL(path, location.href);
            source.search = url.search;
            return source.href + ' ' + width;
          }).join(', ');
        }
        image.src = url.href;
      }
      await waitForImage(image);
      loaded += 1;
      progress.value = loaded;
    }));
    if (results.some(result => result.status === 'rejected')) {
      loader.classList.add('has-error');
      message.textContent = 'Some illustrations couldn’t load. You can retry them.';
      retryButton.hidden = false;
      retryButton.disabled = false;
      return;
    }
    if (!revealed) playDotTransition();
  }

  retryButton.addEventListener('click', () => prepareStickers(true));
  prepareStickers();
})();
