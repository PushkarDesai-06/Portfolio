export default function initKeyboardParts() {
  const holder = document.querySelector('#keyboard-parts');
  if (!holder) return;
  const UNIT = 17.4;
  const ACROSS = { x: .93, y: -.3 };
  const TOWARDS = { x: .42, y: .6 };
  const COLUMNS = 15;
  const DEPTH = 5;
  const BOARD_THICKNESS = .14;
  const CHIP = { x: 6.5, y: 1.72, width: 2, depth: 1.56, height: .2 };
  const FOOTPRINT_FREE_ZONES = [
    { left: 5.75, right: 9.25, top: 1, bottom: 3.7 },
    { left: 6.2, right: 8.8, top: 0, bottom: 1 }
  ];
  const KEY_ROWS = [
    [...Array(13).fill(1), 2],
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 1.75, 1],
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1]
  ];
  const range = (count, build) => Array.from({ length: count }, (_, index) => build(index));
  const round = value => Number(value.toFixed(2));

  const keys = KEY_ROWS.flatMap((row, y) => {
    let x = 0;
    return row.map((width, index) => {
      const key = { x, y, width, center: x + width / 2, isAccent: (y === 0 && index === 0) || (y === 2 && index === row.length - 1) };
      x += width;
      return key;
    }).reverse();
  }).map((key, index) => ({ ...key, index }));

  const project = (x, y, z) => `${round((x * ACROSS.x + y * TOWARDS.x) * UNIT)},${round((x * ACROSS.y + y * TOWARDS.y - z) * UNIT)}`;
  const face = (tone, side, ...corners) => `<polygon class="${tone}-${side}" points="${corners.map(corner => project(...corner)).join(' ')}"/>`;
  function block({ x, y, width, depth, height, tone, base = 0 }) {
    const right = x + width, front = y + depth, top = base + height;
    return face(tone, 'side', [x, y, base], [x, front, base], [x, front, top], [x, y, top])
      + face(tone, 'front', [x, front, base], [right, front, base], [right, front, top], [x, front, top])
      + face(tone, 'top', [x, y, top], [right, y, top], [right, front, top], [x, front, top]);
  }
  // Everything inside is drawn flat, in key units, and the matrix lays it on the board.
  const layFlat = (z, drawing) => `<g transform="matrix(${[ACROSS.x, ACROSS.y, TOWARDS.x, TOWARDS.y].map(value => round(value * UNIT)).join(' ')} 0 ${round(-z * UNIT)})">${drawing}</g>`;
  const rect = (tone, x, y, width, height, corner = 0) => `<rect class="${tone}" x="${round(x)}" y="${round(y)}" width="${width}" height="${height}"${corner ? ` rx="${corner}"` : ''}/>`;
  const dot = (tone, x, y, radius) => `<circle class="${tone}" cx="${round(x)}" cy="${round(y)}" r="${radius}"/>`;
  const trace = (points, tone = 'trace') => `<polyline class="${tone}" points="${points.map(([x, y]) => `${round(x)},${round(y)}`).join(' ')}"/>`;

  const keycapLayer = () => keys.map(({ x, y, width, index, isAccent }) =>
    `<g class="keycap" data-key="${index}">${block({ x: x + .07, y: y + .07, width: width - .14, depth: .86, height: .5, tone: isAccent ? 'violet' : 'ivory' })}</g>`).join('');

  const switchLayer = () => block({ x: 0, y: 0, width: COLUMNS, depth: DEPTH, height: .14, tone: 'plate' })
    + keys.map(({ center, y, index }) => `<g class="switch" data-key="${index}">${block({ x: center - .27, y: y + .23, width: .54, depth: .54, height: .26, base: .14, tone: 'violet' })}</g>`).join('');

  const caseLayer = () => block({ x: -.35, y: -.35, width: COLUMNS + .7, depth: DEPTH + .7, height: .55, tone: 'shell' })
    + face('well', 'top', [0, 0, .55], [COLUMNS, 0, .55], [COLUMNS, DEPTH, .55], [0, DEPTH, .55]);

  // Each chip pin leaves straight, turns 45 degrees and joins the channel between two key rows.
  function sideTraces(direction) {
    const edge = direction < 0 ? CHIP.x - .16 : CHIP.x + CHIP.width + .16;
    const routes = [[1.86, 1, .05, 6.9], [2.06, 1.09, .25, 5.6], [2.26, 1.93, .3, 6.2], [2.46, 2.02, .42, 4.4], [2.66, 2.96, .42, 6.6], [2.86, 3.05, .3, 5.1], [3.06, 3.14, .2, 3.7]];
    return routes.map(([pinY, channelY, straight, reach]) => {
      const turn = edge + direction * straight;
      const end = edge + direction * reach * .88;
      return trace([[edge, pinY], [turn, pinY], [turn + direction * Math.abs(channelY - pinY), channelY], [end, channelY]]) + dot('via', end, channelY, .075);
    }).join('');
  }

  function frontTraces() {
    const edge = CHIP.y + CHIP.depth + .16;
    return range(8, index => {
      const pinX = CHIP.x + .23 + index * .22;
      const direction = index < 4 ? -1 : 1;
      const order = index < 4 ? index : 7 - index;
      const channelY = 3.86 + order * .09;
      const end = pinX + direction * (5.4 - order * 1.1);
      return trace([[pinX, edge], [pinX, channelY - .12], [pinX + direction * .12, channelY], [end, channelY]]) + dot('via', end, channelY, .075);
    }).join('');
  }

  function usbTraces() {
    const chipEdge = CHIP.y - .16;
    const power = [[6.95, 1.02, 6.73], [8.05, 1.02, 8.27]].map(([topX, bendY, pinX]) => trace([[topX, .42], [topX, bendY], [pinX, bendY + Math.abs(topX - pinX)], [pinX, chipEdge]]));
    const data = [7.43, 7.57].map(x => trace([[x, .42], [x, chipEdge]], 'trace usb-data'));
    return [...power, ...data].join('');
  }

  const hasFootprint = ({ center, y }) => !FOOTPRINT_FREE_ZONES.some(zone => center > zone.left && center < zone.right && y + .5 > zone.top && y + .5 < zone.bottom);

  function switchFootprint({ center, y, index }) {
    const channelY = y < 4 ? y + .93 : 4.06;
    return trace([[center + .27, y + .34], [center + .37, y + .44], [center + .37, channelY]], 'trace stub')
      + dot('hole', center, y + .46, .13) + dot('gold', center - .24, y + .3, .085) + dot('gold', center + .27, y + .34, .085)
      + `<g class="led" data-key="${index}" style="--column:${round(center)}">${rect('led-glow', center - .34, y + .5, .68, .46, .2)}${rect('led-body', center - .15, y + .64, .3, .2, .03)}</g>`;
  }

  function chipPins() {
    const { x, y, width, depth } = CHIP;
    const sides = range(7, index => rect('pin', x - .16, y + .1 + index * .2, width + .32, .08)).join('');
    const ends = range(8, index => rect('pin', x + .19 + index * .22, y - .16, .08, depth + .32)).join('');
    return sides + ends;
  }

  const capacitor = (x, y) => rect('solder', x, y, .3, .15, .02) + rect('ceramic', x + .08, y, .14, .15);
  const resistor = (x, y) => rect('solder', x, y, .15, .3, .02) + rect('resistor', x, y + .07, .15, .16);

  function controllerLayer() {
    const screws = [[.14, .14], [COLUMNS - .14, .14], [.14, DEPTH - .14], [COLUMNS - .14, DEPTH - .14]].map(([x, y]) => dot('gold', x, y, .11) + dot('hole', x, y, .06)).join('');
    const artwork = rect('silk-line', .06, .06, COLUMNS - .12, DEPTH - .12, .1)
      + sideTraces(-1) + sideTraces(1) + frontTraces() + usbTraces()
      + keys.filter(hasFootprint).map(switchFootprint).join('') + screws
      + capacitor(5.95, 1.24) + capacitor(5.95, 1.48) + capacitor(8.62, 1.48) + resistor(6.42, 1.2) + resistor(5.85, 3.36) + resistor(6.1, 3.36) + resistor(8.78, 3.36) + resistor(9.03, 3.36)
      + rect('crystal', 8.5, 1.18, .58, .22, .11)
      + rect('solder', 6.32, .3, .36, .42, .02) + rect('regulator', 6.38, .36, .24, .3)
      + rect('silk-line', CHIP.x - .26, CHIP.y - .26, CHIP.width + .52, CHIP.depth + .52, .06)
      + chipPins()
      + '<text class="silk" x="8.22" y=".62">USB</text><text class="silk" x="4.1" y="4.78">HIVE 65</text>';
    const chipTop = BOARD_THICKNESS + CHIP.height;
    const chipMark = dot('chip-mark', CHIP.x + .2, CHIP.y + .2, .07);
    return block({ x: 0, y: 0, width: COLUMNS, depth: DEPTH, height: BOARD_THICKNESS, tone: 'board' })
      + layFlat(BOARD_THICKNESS, artwork)
      + block({ x: 6.98, y: -.2, width: 1.04, depth: .6, height: .3, base: BOARD_THICKNESS, tone: 'metal' })
      + block({ ...CHIP, base: BOARD_THICKNESS, tone: 'chip' })
      + layFlat(chipTop, chipMark);
  }

  const layers = [['case', caseLayer], ['controller', controllerLayer], ['switches', switchLayer], ['keycaps', keycapLayer]];
  holder.innerHTML = `<button class="parts" type="button" aria-label="Take the keyboard apart" aria-pressed="false">
    <span class="parts-guide"></span><span class="parts-guide"></span><span class="parts-guide"></span>
    ${layers.map(([name, draw]) => `<svg class="part part-${name}" viewBox="-10 -92 312 156" aria-hidden="true">${draw()}<text class="part-name" transform="translate(178 29) rotate(-17.9)">${name}</text></svg>`).join('')}
  </button>`;

  const button = holder.firstElementChild;
  const setOpen = isOpen => {
    button.classList.toggle('is-open', isOpen);
    button.setAttribute('aria-pressed', String(isOpen));
  };
  button.addEventListener('click', () => setOpen(!button.classList.contains('is-open')));

  // Pointing at a keycap lights the switch and the LED that sit under it.
  let litKey;
  function lightKey(key) {
    if (key === litKey) return;
    button.querySelectorAll('.is-lit').forEach(part => part.classList.remove('is-lit'));
    if (key !== undefined) button.querySelectorAll(`[data-key="${key}"]`).forEach(part => part.classList.add('is-lit'));
    litKey = key;
  }
  button.addEventListener('pointerover', event => lightKey(event.target.closest('.keycap')?.dataset.key));
  button.addEventListener('pointerleave', () => lightKey());

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => button.classList.toggle('is-offscreen', !entries.at(-1).isIntersecting)).observe(button);
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.whenFirstSeen) setOpen(true);
  else window.whenFirstSeen(button, .55, () => setOpen(true));
}
