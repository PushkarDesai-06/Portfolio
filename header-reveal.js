const TURN_DISTANCE = 8;

// `turnedAt` is the furthest the page has gone in the current direction, so slow scrolling adds up and a wobble does not.
export function nextHeader({ tucked, turnedAt }, { y, height, rearranging }) {
  if (y <= height) return { tucked: false, turnedAt: y };
  if (rearranging) return { tucked: tucked || y !== turnedAt, turnedAt: y };
  const furthest = tucked ? Math.max(turnedAt, y) : Math.min(turnedAt, y);
  if (Math.abs(y - furthest) <= TURN_DISTANCE) return { tucked, turnedAt: furthest };
  return { tucked: !tucked, turnedAt: y };
}

export default function initHeaderReveal() {
  const header = document.querySelector('.header');
  if (!header) return;
  const root = document.documentElement;
  // Overscroll bounces past both ends of the page and would read as a change of direction.
  const position = () => Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
  let state = { tucked: position() > header.offsetHeight, turnedAt: position() };

  function apply() {
    header.classList.toggle('is-tucked', state.tucked);
  }

  addEventListener('scroll', () => {
    const wasTucked = state.tucked;
    state = nextHeader(state, {
      y: position(),
      height: header.offsetHeight,
      rearranging: root.classList.contains('projects-resizing')
    });
    if (state.tucked !== wasTucked) apply();
  }, { passive: true });
  apply();
}
