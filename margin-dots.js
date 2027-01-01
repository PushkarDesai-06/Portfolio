export default function initMarginDots() {
  const frame = document.querySelector('.site-frame');
  if (!frame) return;
  const RADIUS = 136;
  const PITCH = 14;
  const REACH_INTO_FRAME = 24;
  const hidden = matchMedia('(max-width: 900px), print');
  const dots = document.createElement('div');
  dots.className = 'margin-dots';
  dots.setAttribute('aria-hidden', 'true');
  document.body.prepend(dots);

  let pointer = null;
  let pending = 0;
  let bounds;
  let lit = false;

  // The spotlight follows the cursor while its dots stay pinned to the page, so it reads as light passing over a grid.
  function place() {
    pending = 0;
    let isInMargin = false;
    if (pointer && !hidden.matches) {
      bounds ??= frame.getBoundingClientRect();
      isInMargin = pointer.x < bounds.left + REACH_INTO_FRAME || pointer.x > bounds.right - REACH_INTO_FRAME;
    }
    if (lit !== isInMargin) {
      lit = isInMargin;
      dots.classList.toggle('is-lit', lit);
    }
    if (!lit) return;
    const left = Math.round(pointer.x) - RADIUS;
    const top = Math.round(pointer.y) - RADIUS;
    dots.style.transform = `translate(${left}px, ${top}px)`;
    dots.style.backgroundPosition = `${-left % PITCH}px ${-Math.round(top + scrollY) % PITCH}px`;
  }
  const schedule = () => { pending ||= requestAnimationFrame(place); };

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || hidden.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  addEventListener('scroll', () => { if (lit) schedule(); }, { passive: true });
  addEventListener('resize', () => {
    bounds = undefined;
    if (hidden.matches) pointer = null;
    if (pointer || lit) schedule();
  });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; schedule(); });
}
