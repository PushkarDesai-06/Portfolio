export default function initDitherShadow() {
  const root = document.documentElement;
  const cats = [...document.querySelectorAll('[data-dither-shadow]')];
  if (!cats.length) return;

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const DOT = 2;
  const PEAK_DENSITY = 0.85;
  const SHADOW_SPREAD = 1;
  const SHADOW_ASPECT = 0.16;
  const SHADOW_LIFT = 0.25;
  const PALETTES = {
    dark: ['#1f1a2e', '#2f2745'],
    light: ['#e4dfec', '#cdc3dd']
  };
  const cache = new Map();

  function shadowImage(cells, rows) {
    const theme = root.dataset.theme === 'light' ? 'light' : 'dark';
    const ratio = window.devicePixelRatio || 1;
    const key = `${cells}x${rows}:${theme}:${ratio}`;
    if (cache.has(key)) return cache.get(key);

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cells * DOT * ratio);
    canvas.height = Math.round(rows * DOT * ratio);
    const context = canvas.getContext('2d');
    const cell = DOT * ratio;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cells; col++) {
        const u = ((col + 0.5) / cells) * 2 - 1;
        const v = ((row + 0.5) / rows) * 2 - 1;
        const density = PEAK_DENSITY * Math.max(0, 1 - (u * u + v * v));
        if (density <= (BAYER[row % 4][col % 4] + 0.5) / 16) continue;
        const x = Math.round(col * cell);
        const y = Math.round(row * cell);
        context.fillStyle = PALETTES[theme][density > 0.55 ? 1 : 0];
        context.fillRect(x, y, Math.round((col + 1) * cell) - x, Math.round((row + 1) * cell) - y);
      }
    }
    const image = `url("${canvas.toDataURL('image/png')}")`;
    cache.set(key, image);
    return image;
  }

  function layout(cat) {
    const [left, right, bottom] = cat.dataset.ditherShadow.split(',').map(Number);
    const width = cat.width;
    const height = cat.height;
    if (!width || !height) return;

    const cells = Math.max(6, Math.round(((right - left) * width * SHADOW_SPREAD) / DOT));
    const rows = Math.max(3, Math.round(cells * SHADOW_ASPECT));
    const shadowWidth = cells * DOT;
    const shadowHeight = rows * DOT;
    const centerX = ((left + right) / 2) * width;
    const centerY = bottom * height - shadowHeight * SHADOW_LIFT;
    const room = Math.max(0, Math.ceil(centerY + shadowHeight / 2 - height));

    cat.style.setProperty('--shadow-image', shadowImage(cells, rows));
    cat.style.setProperty('--shadow-x', `${Math.round(centerX - shadowWidth / 2)}px`);
    cat.style.setProperty('--shadow-y', `${Math.round(centerY - shadowHeight / 2)}px`);
    cat.style.setProperty('--shadow-w', `${shadowWidth}px`);
    cat.style.setProperty('--shadow-h', `${shadowHeight}px`);
    cat.style.setProperty('--shadow-room', `${room}px`);
  }

  const layoutAll = () => cats.forEach(layout);
  const resizeObserver = new ResizeObserver(entries => entries.forEach(entry => layout(entry.target)));
  cats.forEach(cat => resizeObserver.observe(cat));
  new MutationObserver(layoutAll).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener('change', layoutAll);
}
