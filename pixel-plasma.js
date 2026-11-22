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
  const littleEndian = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  const packPixel = ([red, green, blue]) => littleEndian
    ? ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0
    : ((red << 24) | (green << 16) | (blue << 8) | 255) >>> 0;
  let cachedGeometry;
  let cachedPalette;

  function buildGeometry(width, height, cellSize) {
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
    const count = points.length;
    const geometry = {
      key: `${width}:${height}`,
      count,
      points,
      u: new Float64Array(count),
      v: new Float64Array(count),
      z: new Float64Array(count),
      lambert: new Float64Array(count),
      rim: new Float64Array(count),
      threshold: new Float64Array(count),
      levels: new Uint8Array(count),
      // Integer cells map one-to-one onto pixels, so the frame can be written as raw image data.
      pixelOffsets: Number.isInteger(cellSize) ? new Int32Array(count) : null
    };
    points.forEach((point, index) => {
      geometry.u[index] = point.u;
      geometry.v[index] = point.v;
      geometry.z[index] = point.z;
      geometry.lambert[index] = point.lambert;
      geometry.rim[index] = point.rim;
      geometry.threshold[index] = point.threshold;
      if (geometry.pixelOffsets) geometry.pixelOffsets[index] = point.y * width + point.x;
    });
    return geometry;
  }

  function paletteFor(ink, paper) {
    const dark = hexChannels(ink);
    const light = hexChannels(paper);
    const channels = [0, 0.5, 1].map(t => dark.map((channel, i) => Math.round(channel + (light[i] - channel) * t)));
    return {
      key: `${ink}:${paper}`,
      colors: channels.map(rgb => `rgb(${rgb.join(',')})`),
      pixels: Uint32Array.from(channels, packPixel)
    };
  }

  function paintPixels(context, geometry, cellSize) {
    const { width, height } = context.canvas;
    if (geometry.imageData?.width !== width || geometry.imageData?.height !== height) {
      geometry.imageData = context.createImageData(width, height);
      geometry.frame = new Uint32Array(geometry.imageData.data.buffer);
    }
    const { frame, levels, pixelOffsets } = geometry;
    const colors = cachedPalette.pixels;
    frame.fill(0);
    for (let index = 0; index < geometry.count; index++) {
      const color = colors[levels[index]];
      const offset = pixelOffsets[index];
      for (let row = 0; row < cellSize; row++) {
        const start = offset + row * width;
        frame.fill(color, start, start + cellSize);
      }
    }
    context.putImageData(geometry.imageData, 0, 0);
  }

  function paintRects(context, geometry, cellSize) {
    const { width, height } = context.canvas;
    context.clearRect(0, 0, width, height);
    for (let level = 0; level < 3; level++) {
      context.fillStyle = cachedPalette.colors[level];
      for (let index = 0; index < geometry.count; index++) {
        if (geometry.levels[index] !== level) continue;
        const { x, y } = geometry.points[index];
        context.fillRect(x, y, cellSize, cellSize);
      }
    }
  }

  window.drawPixelPlasma = (context, time, ink, paper) => {
    const { width, height } = context.canvas;
    const cellSize = Math.max(Math.min(width, height) / 140, 1);
    if (cachedGeometry?.key !== `${width}:${height}`) cachedGeometry = buildGeometry(width, height, cellSize);
    if (cachedPalette?.key !== `${ink}:${paper}`) cachedPalette = paletteFor(ink, paper);
    const geometry = cachedGeometry;
    const { u: us, v: vs, z: zs, lambert, rim, threshold, levels } = geometry;
    const t = time * 0.5;
    const rotation = time * 0.15;
    const cr = Math.cos(rotation);
    const sr = Math.sin(rotation);
    const sourceX = Math.cos(t * 0.5) * 0.55;
    const sourceY = Math.sin(t * 0.5) * 0.55;
    for (let index = 0; index < geometry.count; index++) {
      const u = us[index];
      const v = vs[index];
      const z = zs[index];
      const sx = u * cr - z * sr;
      const sz = u * sr + z * cr;
      const wave = (
        Math.sin(sx * 1.5 * 3.1 + t)
        + Math.sin((v * 0.85 + sz * 0.4) * 1.5 * 3.6 - t * 1.3)
        + Math.sin((sx + v + sz) * 1.5 * 2.2 + t * 0.7)
        + Math.sin(Math.hypot(u - sourceX, v - sourceY) * 1.5 * 5 - t * 2.2)
      ) * 0.25;
      const luminance = ((0.5 + 0.5 * wave * 0.9) * (0.3 + 0.9 * lambert[index]) + 0.35 * rim[index]) * 0.85;
      levels[index] = Math.min(2, Math.floor(clamp(luminance) ** 1.1 * 2 + threshold[index]));
    }
    if (geometry.pixelOffsets) paintPixels(context, geometry, cellSize);
    else paintRects(context, geometry, cellSize);
  };
})();
