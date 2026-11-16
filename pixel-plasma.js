/*
 * Shader by XorDev (https://x.com/XorDev), ported for Orbkit with the author's
 * permission. Non-commercial use only, with attribution to XorDev; keep this
 * notice with the file. shadercn's runtime (renderer.ts) is MIT-licensed.
 * Canvas 2D adaptation of shadercn ORB-14:
 * https://github.com/shadcn-labs/shadercn/tree/main/registry/components/orbs/orb-14
 */
(() => {
  const clamp = value => Math.max(0, Math.min(1, value));
  const bayer2 = (x, y) => {
    const value = Math.floor(x) / 2 + Math.floor(y) ** 2 * 0.75;
    return value - Math.floor(value);
  };
  const bayer8 = (x, y) => bayer2(x / 4, y / 4) / 16 + bayer2(x / 2, y / 2) / 4 + bayer2(x, y);
  const hexChannels = hex => hex.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16));
  let cachedGeometry;
  let cachedPalette;

  window.drawPixelPlasma = (context, time, ink, paper) => {
    const { width, height } = context.canvas;
    const cellSize = Math.max(Math.min(width, height) / 140, 1);
    const key = `${width}:${height}`;
    if (cachedGeometry?.key !== key) {
      const points = [];
      const lightLength = Math.hypot(-0.45, 0.55, 0.7);
      for (let y = 0; y < height; y += cellSize) {
        for (let x = 0; x < width; x += cellSize) {
          const u = (2 * (x + cellSize / 2) - width) / Math.min(width, height) / 0.9;
          const v = (height - 2 * (y + cellSize / 2)) / Math.min(width, height) / 0.9;
          if (u * u + v * v >= 1) continue;
          const z = Math.sqrt(1 - u * u - v * v);
          const lambert = clamp((-0.45 * u + 0.55 * v + 0.7 * z) / lightLength);
          points.push({ x, y, u, v, z, lambert, rim: (1 - z) ** 2, threshold: bayer8(x / cellSize, y / cellSize) });
        }
      }
      cachedGeometry = { key, points };
    }
    if (cachedPalette?.key !== `${ink}:${paper}`) {
      const dark = hexChannels(ink);
      const light = hexChannels(paper);
      cachedPalette = {
        key: `${ink}:${paper}`,
        colors: [0, 0.5, 1].map(t => `rgb(${dark.map((channel, i) => Math.round(channel + (light[i] - channel) * t)).join(',')})`)
      };
    }
    context.clearRect(0, 0, width, height);
    const t = time * 0.5;
    const rotation = time * 0.15;
    const cr = Math.cos(rotation);
    const sr = Math.sin(rotation);
    const sourceX = Math.cos(t * 0.5) * 0.55;
    const sourceY = Math.sin(t * 0.5) * 0.55;
    const bands = [[], [], []];
    for (const point of cachedGeometry.points) {
      const { u, v, z } = point;
      const sx = u * cr - z * sr;
      const sz = u * sr + z * cr;
      const wave = (
        Math.sin(sx * 1.5 * 3.1 + t)
        + Math.sin((v * 0.85 + sz * 0.4) * 1.5 * 3.6 - t * 1.3)
        + Math.sin((sx + v + sz) * 1.5 * 2.2 + t * 0.7)
        + Math.sin(Math.hypot(u - sourceX, v - sourceY) * 1.5 * 5 - t * 2.2)
      ) * 0.25;
      const luminance = ((0.5 + 0.5 * wave * 0.9) * (0.3 + 0.9 * point.lambert) + 0.35 * point.rim) * 0.85;
      const level = Math.floor(clamp(luminance) ** 1.1 * 2 + point.threshold);
      bands[Math.min(2, level)].push(point);
    }
    bands.forEach((points, level) => {
      context.fillStyle = cachedPalette.colors[level];
      for (const { x, y } of points) context.fillRect(x, y, cellSize, cellSize);
    });
  };
})();
