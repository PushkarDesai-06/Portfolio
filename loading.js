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

  function playDotTransition() {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || document.hidden) return revealPage();

    const canvas = document.createElement('canvas');
    let context;
    try {
      context = canvas.getContext('2d');
    } catch {
      return revealPage();
    }
    if (!context) return revealPage();
    canvas.className = 'opening-dots';
    canvas.setAttribute('aria-hidden', 'true');
    const ratio = Math.min(2, Math.sqrt(4000000 / (innerWidth * innerHeight)), devicePixelRatio);
    canvas.width = Math.ceil(innerWidth * ratio);
    canvas.height = Math.ceil(innerHeight * ratio);
    const pitch = Math.ceil(Math.max(8, Math.sqrt(innerWidth * innerHeight / 30000)) * ratio);

    const mark = loader.querySelector('.loading-mark').getBoundingClientRect();
    const cx = mark.left + mark.width / 2;
    const cy = mark.top + mark.height / 2;
    const scale = Math.min(innerWidth, innerHeight);
    const blobs = noiseField(scale * .28);
    const edges = noiseField(scale * .075);
    const cells = [];
    for (let y = 0; y < canvas.height; y += pitch) {
      for (let x = 0; x < canvas.width; x += pitch) {
        const px = x / ratio;
        const py = y / ratio;
        const distance = Math.hypot((px - cx) / innerWidth, (py - cy) / innerHeight);
        const noise = .46 * blobs(px, py) + .17 * edges(px, py) + .08 * Math.random();
        const size = .5 + .6 * edges(px, py) + .4 * (Math.random() - .5);
        const radius = pitch * (.09 + .31 * size);
        cells.push({ x, y, radius, order: distance + noise });
      }
    }
    cells.sort((a, b) => a.order - b.order);
    const theme = getComputedStyle(root);
    const background = theme.getPropertyValue('--accent-soft').trim();
    const accent = theme.getPropertyValue('--accent').trim();
    let covered = 0;
    let cleared = 0;
    const start = performance.now();
    document.body.append(canvas);

    function onVisibilityChange() {
      if (document.hidden) finishOpening();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    let frameId = requestAnimationFrame(frame);
    cleanupTransition = () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.remove();
    };

    function frame(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= 1300 || motion.matches || document.hidden) return finishOpening();
      const cover = Math.min(1, elapsed / 550);
      while (covered < cells.length * cover) {
        const { x, y, radius } = cells[covered++];
        context.fillStyle = background;
        context.fillRect(x, y, pitch, pitch);
        context.fillStyle = accent;
        context.globalAlpha = .72;
        context.beginPath();
        context.arc(x + pitch / 2, y + pitch / 2, radius, 0, 2 * Math.PI);
        context.fill();
        context.globalAlpha = 1;
      }
      if (cover === 1) revealPage();
      const clear = (elapsed - 650) / 650;
      while (cleared < cells.length * clear) {
        const { x, y } = cells[cleared++];
        context.clearRect(x, y, pitch, pitch);
      }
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
