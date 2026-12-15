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
  const revealTimeout = setTimeout(revealPage, Math.max(0, 6000 - performance.now()));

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
    revealPage();
  }

  retryButton.addEventListener('click', () => prepareStickers(true));
  prepareStickers();
})();
