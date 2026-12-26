export default function initMarginDots() {
  const frame = document.querySelector('.site-frame');
  if (!frame) return;
  const RADIUS = 136;
  const PITCH = 14;
  const REACH_INTO_FRAME = 24;
  const dots = document.createElement('div');
  dots.className = 'margin-dots';
  dots.setAttribute('aria-hidden', 'true');
  document.body.prepend(dots);

  let pointer = null;
  let pending = 0;

  // The spotlight follows the cursor while its dots stay pinned to the page, so it reads as light passing over a grid.
  function place() {
    pending = 0;
    const box = frame.getBoundingClientRect();
    const isInMargin = pointer !== null && (pointer.x < box.left + REACH_INTO_FRAME || pointer.x > box.right - REACH_INTO_FRAME);
    dots.classList.toggle('is-lit', isInMargin);
    if (!pointer) return;
    const left = Math.round(pointer.x) - RADIUS;
    const top = Math.round(pointer.y) - RADIUS;
    dots.style.transform = `translate(${left}px, ${top}px)`;
    dots.style.backgroundPosition = `${-left % PITCH}px ${-Math.round(top + scrollY) % PITCH}px`;
  }
  const schedule = () => { pending ||= requestAnimationFrame(place); };

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  for (const change of ['scroll', 'resize']) addEventListener(change, () => { if (pointer) schedule(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; schedule(); });
}
