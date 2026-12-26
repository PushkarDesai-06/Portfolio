export default function initFooterPortal() {
const footer = document.querySelector('#site-footer')
if (!footer || footer.dataset.footerStyle !== 'portal') return

const EMAIL = document.querySelector('.footer-poster-hello').href.slice(7)
const PERSPECTIVE = 1400
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const lite = matchMedia('(max-width: 640px), (pointer: coarse)').matches
const LITE_FRAME_MS = 1000 / 30
const cfg = { minStrikes: 2, maxStrikes: 4, holdMs: 1400, swirl: 1, tilt: 14, block: 40, sound: true, hum: true }

function make(tag, className, parent, attributes = {}) {
  const node = document.createElement(tag)
  if (className) node.className = className
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  parent.append(node)
  return node
}

const caption = make('p', 'portal-caption', footer.querySelector('.footer-statement'), { id: 'portal-caption', 'aria-live': 'polite' })
const stage = make('div', 'portal-stage', footer.querySelector('.footer-feature'))
const backCanvas = make('canvas', 'fx fx-back', stage, { 'aria-hidden': 'true' })
const root = make('div', 'root', make('div', 'world', stage))
const frontCanvas = make('canvas', 'fx fx-front', stage, { 'aria-hidden': 'true' })
const hit = make('button', 'portal-hit', stage, { type: 'button', 'aria-describedby': 'portal-caption' })
const catHit = make('button', 'portal-cat-hit', stage, { type: 'button', 'aria-label': 'Pet the cat' })
const bctx = backCanvas.getContext('2d'), fctx = frontCanvas.getContext('2d')

const flintEl = make('div', 'portal-flint', document.body, { 'aria-hidden': 'true' })
const flintArt = make('canvas', '', flintEl, { width: 16, height: 16 })
const ring = make('div', 'portal-ring', document.body, { 'aria-hidden': 'true' })
ring.innerHTML = '<svg viewBox="0 0 44 44"><circle class="track" cx="22" cy="22" r="18"/><circle class="bar" cx="22" cy="22" r="18"/></svg><span>Hold to step through</span>'
const ringBar = ring.querySelector('.bar'), ringLabel = ring.querySelector('span')
const travelCanvas = make('canvas', 'portal-travel', document.body, { 'aria-hidden': 'true' })
const tctx = travelCanvas.getContext('2d')
const arrival = make('dialog', 'portal-arrival', document.body, { 'aria-label': 'Portal destination' })
const mailLink = make('a', '', arrival, { href: `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portal')}` })
mailLink.textContent = EMAIL
const copyButton = make('button', '', arrival, { type: 'button' })
copyButton.textContent = 'Copy email'
const backButton = make('button', '', arrival, { type: 'button' })
backButton.textContent = 'Go back'
const page = document.querySelector('#portfolio')

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = t => t * t * (3 - 2 * t)
const rand = (a, b) => a + Math.random() * (b - a)
const randInt = (a, b) => Math.floor(rand(a, b + 1))
const pick = list => list[Math.floor(Math.random() * list.length)]

function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- procedural block textures ---------- */

const TILE = 16
const PALETTE = {
  grass: ['#47732a', '#517f2f', '#5b8b35', '#66973b', '#72a343'],
}

function smoothField(r) {
  const raw = Float32Array.from({ length: TILE * TILE }, r)
  const out = new Float32Array(TILE * TILE)
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    let sum = 0, n = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const xx = x + i, yy = y + j
      if (xx < 0 || yy < 0 || xx >= TILE || yy >= TILE) continue
      sum += raw[yy * TILE + xx]; n++
    }
    out[y * TILE + x] = sum / n * 0.7 + raw[y * TILE + x] * 0.3
  }
  let lo = Infinity, hi = -Infinity
  for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v) }
  return out.map(v => (v - lo) / (hi - lo || 1))
}

const shadeOf = (list, v) => list[Math.min(list.length - 1, Math.floor(v * list.length))]

const GRASS_TOP = ['#4f7d2e', '#578733', '#5f9038', '#679a3d']

const SPECKLED = {
  obsidian: {
    base: '#0c0814',
    grain: 'diagonal',
    specks: [
      { color: '#050309', count: 30, length: [2, 5] },
      { color: '#181029', count: 14, length: [2, 6] },
      { color: '#26193d', count: 8, length: [2, 4] },
      { color: '#3a2a5c', count: 4, length: [1, 2] },
      { color: '#5d4a92', count: 2, length: [1, 1] },
    ],
  },
  dirt: {
    base: '#79553a',
    specks: [
      { color: '#5e402b', count: 24, length: [1, 3] },
      { color: '#4c3423', count: 9, length: [1, 2] },
      { color: '#94694a', count: 20, length: [1, 3] },
      { color: '#a57954', count: 8, length: [1, 2] },
    ],
  },
  stone: {
    base: '#7e7e7e',
    grain: 'horizontal',
    specks: [
      { color: '#6f6f6f', count: 16, length: [2, 5] },
      { color: '#646464', count: 9, length: [1, 3] },
      { color: '#8b8b8b', count: 14, length: [1, 4] },
      { color: '#989898', count: 6, length: [1, 2] },
    ],
  },
}

function paintSpeckled(ctx, ox, oy, style, r) {
  ctx.fillStyle = style.base
  ctx.fillRect(ox, oy, TILE, TILE)
  const wrap = v => (v + TILE) % TILE
  for (const speck of style.specks) {
    ctx.fillStyle = speck.color
    for (let n = 0; n < speck.count; n++) {
      let x = Math.floor(r() * TILE), y = Math.floor(r() * TILE)
      const length = speck.length[0] + Math.floor(r() * (speck.length[1] - speck.length[0] + 1))
      for (let i = 0; i < length; i++) {
        ctx.fillRect(ox + x, oy + y, 1, 1)
        if (style.grain === 'diagonal') {
          x = wrap(x + 1)
          if (r() < 0.55) y = wrap(y + 1)
        } else if (style.grain === 'horizontal') {
          x = wrap(x + (r() < 0.5 ? 1 : -1))
          if (r() < 0.25) y = wrap(y + (r() < 0.5 ? 1 : -1))
        } else if (r() < 0.5) x = wrap(x + (r() < 0.5 ? 1 : -1))
        else y = wrap(y + (r() < 0.5 ? 1 : -1))
      }
    }
  }
}

function paintTile(ctx, ox, oy, kind, r) {
  if (kind === 'obsidian') return paintSpeckled(ctx, ox, oy, SPECKLED.obsidian, r)
  if (kind === 'stone') return paintSpeckled(ctx, ox, oy, SPECKLED.stone, r)
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, 1, 1) }
  if (kind === 'grass') {
    const field = smoothField(r)
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) px(x, y, shadeOf(GRASS_TOP, field[y * TILE + x]))
    return
  }
  paintSpeckled(ctx, ox, oy, SPECKLED.dirt, r)
  if (kind === 'grassSide') {
    for (let x = 0; x < TILE; x++) {
      const depth = 3 + (r() < 0.45 ? 1 : 0) + (r() < 0.15 ? 1 : 0)
      for (let y = 0; y < depth; y++) px(x, y, y === depth - 1 ? '#416a25' : shadeOf(PALETTE.grass, r()))
    }
  }
}

const textureCache = new Map()
const parallaxScale = () => clamp(Math.round(cfg.block * (window.devicePixelRatio || 1) / TILE), 2, lite ? 3 : 4)

const facesCamera = faceName => FACE_FRAMES[faceName] && dot3(VIEW, FACE_FRAMES[faceName].n) > 0
const wantsParallax = (kind, faceName) => Boolean(PARALLAX[kind]) && facesCamera(faceName)

function textureKey(kind, cols, rows, seed, faceName, detailed) {
  const scale = detailed && wantsParallax(kind, faceName) ? parallaxScale() : 1
  return { scale, key: `${kind}:${cols}:${rows}:${seed}:${faceName}:${scale}` }
}

function texture(kind, cols, rows, seed, faceName = 'front', detailed = true) {
  const { scale, key } = textureKey(kind, cols, rows, seed, faceName, detailed)
  if (textureCache.has(key)) return textureCache.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(cols * TILE); canvas.height = Math.round(rows * TILE)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const r = seeded(seed * 7919 + kind.length * 131)
  let output = canvas
  if (kind.startsWith('cat:')) {
    paintCat(ctx, kind, canvas.width, canvas.height, r)
    const frame = FACE_FRAMES[faceName]
    if (frame) tintOnly(ctx, canvas.width, canvas.height, dot3(SUN, frame.n))
  } else {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const tileKind = kind === 'grassSide' && j > 0 ? 'dirt' : kind
      paintTile(ctx, i * TILE, j * TILE, tileKind, r)
    }
    const frame = FACE_FRAMES[faceName]
    if (scale > 1) output = bakeParallax(ctx, canvas.width, canvas.height, kind, faceName, scale)
    else if (PARALLAX[kind] && frame) tintOnly(ctx, canvas.width, canvas.height, dot3(SUN, frame.n))
  }
  const url = output.toDataURL()
  textureCache.set(key, url)
  return url
}

/* ---------- parallax occlusion: every texel is a little column with walls and self-shadow ---------- */

const SUN = (() => { const v = [-0.48, -0.82, 0.3], l = Math.hypot(...v); return v.map(c => c / l) })()
const VIEW = (() => {
  const toward = new DOMMatrix().rotateAxisAngle(1, 0, 0, -17).rotateAxisAngle(0, 1, 0, -24).inverse().transformPoint(new DOMPoint(0, 0, 1, 0))
  const l = Math.hypot(toward.x, toward.y, toward.z)
  return [toward.x / l, toward.y / l, toward.z / l]
})()
const FACE_FRAMES = {
  front: { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] },
  back: { u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, -1] },
  right: { u: [0, 0, -1], v: [0, 1, 0], n: [1, 0, 0] },
  left: { u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0] },
  top: { u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] },
  bottom: { u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0] },
}
const PARALLAX = {
  obsidian: { depth: 0.6, levels: 3, seam: 0.6, clump: 0.15 },
  stone: { depth: 0.7, levels: 3, seam: 0.7, clump: 0.15 },
  dirt: { depth: 0.7, levels: 3, seam: 0.7, clump: 0.15 },
  grassSide: { depth: 0.8, levels: 3, seam: 0.7, clump: 0.15 },
  grass: { depth: 0.3, levels: 2, seam: 0.5, clump: 0.8 },
}
const AMBIENT = 0.5
const SELF_SHADOW = 0.8
const CREVICE_DARKEN = 0.16
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const SUN_TINT = [1.09, 1.01, 0.86]
const SKY_TINT = [0.86, 0.94, 1.1]
function faceTint(facing) {
  const target = facing >= 0 ? SUN_TINT : SKY_TINT
  const amount = facing >= 0 ? facing : Math.min(1, 0.35 + -facing)
  return target.map(c => lerp(1, c, amount))
}

function depthField(texels, w, h, kind, spec) {
  const lum = new Float32Array(w * h)
  let lo = Infinity, hi = -Infinity
  for (let i = 0; i < w * h; i++) {
    const r = texels[i * 4], g = texels[i * 4 + 1], b = texels[i * 4 + 2]
    let v = 0.3 * r + 0.55 * g + 0.15 * b
    if (kind === 'grassSide' && g > r * 1.15 && g > b * 1.3) v += 60
    lum[i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v)
  }
  const at = (x, y) => lum[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)]
  const depth = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const x = i % w, y = Math.floor(i / w)
    let around = 0
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) around += at(x + k, y + j)
    const clumped = lum[i] * (1 - spec.clump) + around / 9 * spec.clump
    const level = Math.round(clamp((clumped - lo) / (hi - lo || 1) * 1.25 - 0.1) * spec.levels) / spec.levels
    const onSeam = x % TILE === 0 || y % TILE === 0
    depth[i] = Math.max((1 - level) * spec.depth, onSeam ? spec.seam * spec.depth : 0)
  }
  return depth
}

function bakeParallax(ctx, w, h, kind, faceName, scale) {
  const spec = PARALLAX[kind], frame = FACE_FRAMES[faceName]
  const tangent = vec => [dot3(vec, frame.u), dot3(vec, frame.v), dot3(vec, frame.n)]
  const light = tangent(SUN), view = tangent(VIEW)
  const texels = ctx.getImageData(0, 0, w, h).data
  const depth = depthField(texels, w, h, kind, spec)
  const cell = (cx, cy) => clamp(cy, 0, h - 1) * w + clamp(cx, 0, w - 1)
  const depthAt = (cx, cy) => depth[cell(cx, cy)]

  const facing = Math.max(view[2], 0.12)
  const driftX = -view[0] / facing, driftY = -view[1] / facing
  const stepX = Math.sign(driftX), stepY = Math.sign(driftY)

  function march(x, y) {
    let cx = Math.floor(x), cy = Math.floor(y), t = 0
    for (let guard = 0; guard < 24; guard++) {
      const floor = depthAt(cx, cy)
      const toX = driftX ? ((stepX > 0 ? cx + 1 - x : x - cx) / Math.abs(driftX)) : Infinity
      const toY = driftY ? ((stepY > 0 ? cy + 1 - y : y - cy) / Math.abs(driftY)) : Infinity
      const exit = t + Math.min(toX, toY)
      if (floor <= exit) {
        const sink = Math.max(0, floor - t)
        return { cx, cy, x: x + driftX * sink, y: y + driftY * sink, d: Math.max(floor, t), normal: [0, 0, 1] }
      }
      const advance = exit - t
      x += driftX * advance; y += driftY * advance; t = exit
      let normal
      if (toX < toY) { cx += stepX; normal = [-stepX, 0, 0] } else { cy += stepY; normal = [0, -stepY, 0] }
      if (depthAt(cx, cy) <= t) return { cx, cy, x, y, d: t, normal }
    }
    return { cx, cy, x, y, d: depthAt(cx, cy), normal: [0, 0, 1] }
  }

  function shadowed(hit) {
    if (light[2] <= 0.05) return false
    let x = hit.x + hit.normal[0] * 0.02, y = hit.y + hit.normal[1] * 0.02, d = hit.d
    for (let s = 0; s < 16 && d > 0; s++) {
      x += light[0] * 0.3; y += light[1] * 0.3; d -= light[2] * 0.3
      if (x < 0 || y < 0 || x >= w || y >= h) return false
      if (depthAt(Math.floor(x), Math.floor(y)) < d - 0.03) return true
    }
    return false
  }

  const flat = AMBIENT + Math.max(0, light[2])
  const W = w * scale, H = h * scale
  const gains = new Float32Array(W * H), cells = new Int32Array(W * H)
  let mean = 0
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const hit = march((px + 0.5) / scale, (py + 0.5) / scale)
    let k = (AMBIENT + Math.max(0, dot3(hit.normal, light))) / flat
    if (shadowed(hit)) k *= SELF_SHADOW
    k *= 1 - CREVICE_DARKEN * clamp(hit.d / spec.depth)
    const o = py * W + px
    gains[o] = clamp(k, 0.45, 1.15)
    cells[o] = cell(hit.cx, hit.cy)
    mean += gains[o]
  }
  mean /= gains.length
  const tint = faceTint(light[2])
  const out = document.createElement('canvas')
  out.width = W; out.height = H
  const octx = out.getContext('2d', { willReadFrequently: true })
  const img = octx.createImageData(W, H), d = img.data
  for (let o = 0; o < gains.length; o++) {
    const k = gains[o] / mean, c = cells[o] * 4
    d[o * 4] = clamp(texels[c] * k * tint[0], 0, 255)
    d[o * 4 + 1] = clamp(texels[c + 1] * k * tint[1], 0, 255)
    d[o * 4 + 2] = clamp(texels[c + 2] * k * tint[2], 0, 255)
    d[o * 4 + 3] = 255
  }
  octx.putImageData(img, 0, 0)
  return out
}

function tintOnly(ctx, w, h, facing) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data
  const tint = faceTint(facing)
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) d[i + c] = clamp(d[i + c] * tint[c], 0, 255)
  ctx.putImageData(img, 0, 0)
}

/* ---------- cat: an original blocky cat in the site's sticker coat ---------- */

const CAT_INK = {
  C: ['#efe6d4', '#e8dec9', '#f3ebdc'], S: ['#d6c9b0', '#cdbfa5'],
  D: ['#58535e', '#4c4752', '#635e69'], P: ['#d8a2b8'], N: ['#d9869d'], E: ['#a9da6e'], K: ['#2b2731'], W: ['#f8f2e6'],
}
const CAT_FACES = {
  'head:front': ['DDDDDD', 'DDCCDD', 'CECCEC', 'CCCCCC', 'CCCCCC'],
  'muzzle:front': ['CNC', 'CCC'],
  'earL:front': ['DD', 'DP'], 'earR:front': ['DD', 'PD'],
}

function paintCat(ctx, kind, w, h, r) {
  const [, part, face] = kind.split(':')
  const fixed = CAT_FACES[`${part}:${face}`]
  const tone = key => { const list = CAT_INK[key]; return list[Math.floor(r() * list.length)] }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let key = 'C'
    if (fixed) key = fixed[y]?.[x] ?? 'C'
    else if (face === 'bottom') key = 'S'
    else if (part === 'tail') key = Math.floor(((face === 'top' ? y : x)) / 2) % 2 ? 'D' : 'S'
    else if (part === 'leg') key = y === h - 1 ? 'W' : 'C'
    else if (part === 'ear' || part === 'earL' || part === 'earR') key = 'D'
    else if (face === 'top') key = part === 'muzzle' ? 'C' : 'D'
    else if (face === 'back') key = part === 'muzzle' ? 'C' : y < Math.ceil(h * 0.6) ? 'D' : 'C'
    else if (face === 'left' || face === 'right') key = part === 'muzzle' ? 'C' : y < Math.ceil(h * 0.4) ? 'D' : 'C'
    ctx.fillStyle = tone(key)
    ctx.fillRect(x, y, 1, 1)
  }
}

const CAT = { x: -2.85, z: 1.3, ry: 55, scale: 1.55 }
const T = 1 / 16
const PET_REACTIONS = ['nuzzle', 'paw', 'chin']
const CAT_ACTION_MS = { groom: 3400, nuzzle: 1650, paw: 1350, chin: 1900 }
const groomingDelay = () => rand(40, 75)
let cat = null

function catTex(part) {
  return Object.fromEntries(['front', 'back', 'left', 'right', 'top', 'bottom'].map(f => [f, `cat:${part}:${f}`]))
}

function eyeOverlay(parent, B, color) {
  const canvas = document.createElement('canvas')
  canvas.width = 6; canvas.height = 5
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(1, 2, 1, 1); ctx.fillRect(4, 2, 1, 1)
  return el('cat-overlay', parent, {
    width: `${6 * T * B}px`, height: `${5 * T * B}px`, backgroundImage: `url(${canvas.toDataURL()})`,
    transform: `translate3d(0px, ${-2.5 * T * B}px, ${3 * T * B + 0.4}px) translate(-50%, -50%)`,
  })
}

function buildCat(B, ground) {
  const root = el('group', floaty, { transform: `translate3d(${CAT.x * B}px, 0px, ${CAT.z * B}px) rotateY(${CAT.ry}deg) scale3d(${CAT.scale}, ${CAT.scale}, ${CAT.scale})` })
  cuboid(root, { x: 0, y: -2.5 * T, z: -1 * T, w: 6 * T, h: 5 * T, d: 7 * T, tex: catTex('body') })
  cuboid(root, { x: 0, y: -6.5 * T, z: 1.5 * T, w: 5 * T, h: 5 * T, d: 3 * T, tex: catTex('chest') })
  const paw = el('group cat-paw', root, { transform: `translate3d(${-1.5 * T * B}px, ${-5 * T * B}px, ${2.5 * T * B}px)` })
  cuboid(paw, { x: 0, y: 2.5 * T, z: 0, w: 2 * T, h: 5 * T, d: 2 * T, tex: catTex('leg') })
  cuboid(root, { x: 1.5 * T, y: -2.5 * T, z: 2.5 * T, w: 2 * T, h: 5 * T, d: 2 * T, tex: catTex('leg') })

  const tail = el('group', root, { transform: `translate3d(${1.5 * T * B}px, ${-1 * T * B}px, ${-4.5 * T * B}px)` })
  cuboid(tail, { x: 0, y: 0, z: -4.5 * T, w: 2 * T, h: 2 * T, d: 9 * T, tex: catTex('tail') })

  const head = el('group', root)
  cuboid(head, { x: 0, y: -2.5 * T, z: 0.5 * T, w: 6 * T, h: 5 * T, d: 5 * T, tex: catTex('head') })
  cuboid(head, { x: 0, y: -1 * T, z: 3.5 * T, w: 3 * T, h: 2 * T, d: 1 * T, tex: catTex('muzzle') })
  const ears = [-1, 1].map(side => {
    const ear = el('group', head, { transform: `translate3d(${side * 2 * T * B}px, ${-5 * T * B}px, ${0.5 * T * B}px)` })
    cuboid(ear, { x: 0, y: -1 * T, z: 0, w: 2 * T, h: 2 * T, d: 1 * T, tex: catTex(side < 0 ? 'earL' : 'earR') })
    return ear
  })
  const lids = eyeOverlay(head, B, CAT_INK.S[0])
  lids.classList.add('lids')
  eyeOverlay(head, B, '#c792ff').classList.add('shine')

  const W = 8 * B, D = 4 * B
  el('cat-shadow', ground, { width: `${1.3 * B}px`, height: `${0.95 * B}px`, transform: `translate(${CAT.x * B + W / 2 - 0.65 * B + 0.22 * B}px, ${CAT.z * B + D / 2 - 0.47 * B - 0.16 * B}px)` })

  cat = {
    root, head, tail, ears, lids, paw, B,
    action: null, actionAt: 0, groomIn: groomingDelay(), nextPet: randInt(0, PET_REACTIONS.length - 1),
    pawAngle: 0, tilt: 0, lastPurrAt: -Infinity,
    yaw: 0, pitch: 0, tailYaw: 50, tailLift: 0,
    blinkAt: performance.now() + 2500, blinkUntil: 0, earAt: performance.now() + 4000, earUntil: 0, earSide: 0,
  }
}

function catLocalToWorld(lx, ly, lz) {
  const a = CAT.ry * Math.PI / 180, B = cfg.block
  lx *= CAT.scale; ly *= CAT.scale; lz *= CAT.scale
  return [CAT.x * B + lx * Math.cos(a) + lz * Math.sin(a), ly, CAT.z * B - lx * Math.sin(a) + lz * Math.cos(a)]
}

function updateCat(t, dt, now) {
  if (!cat) return
  const B = cfg.block
  const headWorld = catLocalToWorld(0, -11 * T * B, 1.5 * T * B)
  const headScreen = project(headWorld[0], headWorld[1] + bob, headWorld[2])
  let targetYaw = Math.sin(t * 0.37) * 22 + Math.sin(t * 0.13) * 10, targetPitch = Math.sin(t * 0.29) * 5
  const r = stageRect()
  let look = null
  if (pointer.inside && pointer.x >= 0) look = { x: pointer.x - r.left, y: pointer.y - r.top }
  else if (state !== 'unlit') { const q = project(0, -2.5 * B + bob, 0); if (q) look = q }
  if (look && headScreen && !reducedMotion) {
    targetYaw = clamp((look.x - headScreen.x) * 0.16, -75, 75) - CAT.ry
    targetPitch = clamp(-(look.y - headScreen.y) * 0.09, -22, 28)
  }
  if (cat.action && now - cat.actionAt >= CAT_ACTION_MS[cat.action]) cat.action = null
  if (!cat.action && !reducedMotion && stageVisible && travel === 0) {
    cat.groomIn -= dt
    if (cat.groomIn <= 0) playCatAction('groom', now)
  }
  const phase = cat.action ? clamp((now - cat.actionAt) / CAT_ACTION_MS[cat.action]) : 0
  const stroke = Math.sin(phase * Math.PI * 6)
  let tilt = 0, pawAngle = 0, tailLift = 0, tailYaw = 52
  switch (cat.action) {
    case 'groom':
      pawAngle = 136 + 8 * stroke
      targetPitch = -34 - 12 * stroke
      targetYaw = -18
      tilt = -12
      break
    case 'nuzzle':
      tilt = 24 * Math.sin(phase * Math.PI * 2)
      targetYaw = -18 + tilt
      targetPitch = 12
      tailLift = -55
      tailYaw = 20
      break
    case 'paw':
      pawAngle = 95 * Math.sin(phase * Math.PI)
      targetPitch = -9
      tilt = 12
      tailYaw = 35 + 25 * stroke
      break
    case 'chin':
      targetPitch = 32
      targetYaw = -12
      tailLift = -62
      tailYaw = 16
      break
  }
  const ease = 1 - Math.exp(-dt * 6)
  cat.yaw = lerp(cat.yaw, clamp(targetYaw, -70, 70), ease)
  cat.pitch = lerp(cat.pitch, targetPitch, ease)
  cat.tilt = lerp(cat.tilt, reducedMotion ? 0 : tilt, ease)
  cat.head.style.transform = `translate3d(0px, ${-9 * T * B}px, ${1.5 * T * B}px) rotateY(${cat.yaw}deg) rotateX(${cat.pitch}deg) rotateZ(${cat.tilt}deg)`
  if (!reducedMotion && (pawAngle || cat.pawAngle)) {
    cat.pawAngle = lerp(cat.pawAngle, pawAngle, ease)
    if (cat.pawAngle < 0.1) cat.pawAngle = 0
    cat.paw.style.transform = `translate3d(${-1.5 * T * B}px, ${-5 * T * B}px, ${2.5 * T * B}px) rotateX(${cat.pawAngle}deg)`
  }

  const swish = reducedMotion ? 0 : Math.sin(t * 1.15) * 16 + Math.sin(t * 2.9) * 5
  cat.tailYaw = lerp(cat.tailYaw, tailYaw + swish, ease)
  cat.tailLift = lerp(cat.tailLift, tailLift, ease)
  cat.tail.style.transform = `translate3d(${1.5 * T * B}px, ${-1 * T * B}px, ${-4.5 * T * B}px) rotateY(${cat.tailYaw}deg) rotateX(${cat.tailLift}deg)`

  if (now > cat.blinkAt) { cat.blinkUntil = now + 130; cat.blinkAt = now + rand(2600, 6000) }
  cat.lids.classList.toggle('closed', cat.action === 'groom' || cat.action === 'nuzzle' || (cat.action === 'chin' && phase < 0.75) || now < cat.blinkUntil)

  if (now > cat.earAt) { cat.earUntil = now + 160; cat.earSide = Math.random() < 0.5 ? 0 : 1; cat.earAt = now + rand(3500, 8000) }
  cat.ears.forEach((ear, i) => {
    const flick = now < cat.earUntil && i === cat.earSide ? (i ? 22 : -22) : 0
    const side = i ? 1 : -1
    ear.style.transform = `translate3d(${side * 2 * T * B}px, ${-5 * T * B}px, ${0.5 * T * B}px) rotateZ(${flick}deg)`
  })

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const lx of [-3.5, 3.5]) for (const ly of [-16, 0]) for (const lz of [-5, 4.5]) {
    const [x, y, z] = catLocalToWorld(lx * T * B, ly * T * B, lz * T * B)
    const q = project(x, y + bob, z)
    if (!q) continue
    minX = Math.min(minX, q.x); maxX = Math.max(maxX, q.x); minY = Math.min(minY, q.y); maxY = Math.max(maxY, q.y)
  }
  catHit.hidden = travel > 0.05
  catHit.style.transform = `translate(${minX - 6}px, ${minY - 6}px)`
  catHit.style.width = `${maxX - minX + 12}px`
  catHit.style.height = `${maxY - minY + 12}px`
  cat.screen = headScreen
}

const HEART = ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..']
function petCat() {
  if (!cat) return
  const now = performance.now()
  if (cat.action && cat.action !== 'groom' && now - cat.actionAt < 300) return
  playCatAction(PET_REACTIONS[cat.nextPet], now)
  cat.nextPet = (cat.nextPet + 1) % PET_REACTIONS.length
}

function playCatAction(action, now) {
  cat.action = action
  cat.actionAt = now
  cat.groomIn = groomingDelay()
  if (action === 'groom') return
  ensureAudio()
  if (now - cat.lastPurrAt > 1100) {
    sound.purr()
    cat.lastPurrAt = now
  }
  const at = cat.screen
  if (!at) return
  for (let i = 0; i < 3; i++) {
    screenParticles.push({ kind: 'heart', x: at.x + rand(-14, 14), y: at.y - rand(8, 18), vx: rand(-12, 12), vy: rand(-42, -26), life: -i * 0.18, max: 1.3, phase: rand(0, 6.28) })
  }
}

/* ---------- CSS 3D scene ---------- */

const SHADE = { top: 0, front: 0.1, left: 0.15, right: 0.25, back: 0.3, bottom: 0.42 }
const PURPLE = '178 92 255'
const SHEEN = {
  front: 'linear-gradient(128deg, rgb(255 255 255/.07), rgb(255 255 255/0) 34%, rgb(210 190 255/.035) 62%, rgb(255 255 255/0) 78%)',
  top: 'linear-gradient(160deg, rgb(255 255 255/.09), rgb(255 255 255/.02))',
  left: 'linear-gradient(110deg, rgb(255 255 255/.05), rgb(255 255 255/0) 50%)',
}
let faceSeed = 1
let floaty, portalCanvas, pctx, portalImage, revealMap

function el(cls, parent, style = {}) {
  const node = document.createElement('div')
  node.className = cls
  Object.assign(node.style, style)
  parent.append(node)
  return node
}

function face(parent, { w, h, transform, background, glow }) {
  const node = el('face', parent, {
    width: `${w + 1}px`, height: `${h + 1}px`,
    transform: `${transform} translate(-50%, -50%)`,
    background,
  })
  if (glow) {
    const span = document.createElement('span')
    span.className = 'glow'
    span.style.background = glow.bg
    span.style.setProperty('--g', glow.strength ?? 1)
    node.append(span)
  }
  return node
}

const detailQueue = []
let detailScheduled = false
const whenIdle = window.requestIdleCallback ? job => requestIdleCallback(job, { timeout: 400 }) : job => setTimeout(job, 16)

function queueDetail(job) {
  detailQueue.push(job)
  if (detailScheduled) return
  detailScheduled = true
  whenIdle(runDetail)
}

function runDetail() {
  const until = performance.now() + 10
  while (detailQueue.length && performance.now() < until) detailQueue.shift()()
  if (detailQueue.length) whenIdle(runDetail)
  else detailScheduled = false
}

function cuboid(parent, c) {
  const B = cfg.block
  const W = c.w * B, H = c.h * B, D = c.d * B
  const at = `translate3d(${c.x * B}px, ${c.y * B}px, ${c.z * B}px)`
  const faces = {
    front: { w: W, h: H, rot: '', dist: D / 2, cols: c.w, rows: c.h },
    back: { w: W, h: H, rot: 'rotateY(180deg)', dist: D / 2, cols: c.w, rows: c.h },
    right: { w: D, h: H, rot: 'rotateY(90deg)', dist: W / 2, cols: c.d, rows: c.h },
    left: { w: D, h: H, rot: 'rotateY(-90deg)', dist: W / 2, cols: c.d, rows: c.h },
    top: { w: W, h: D, rot: 'rotateX(90deg)', dist: H / 2, cols: c.w, rows: c.d },
    bottom: { w: W, h: D, rot: 'rotateX(-90deg)', dist: H / 2, cols: c.w, rows: c.d },
  }
  for (const [name, f] of Object.entries(faces)) {
    if (c.skip?.includes(name)) continue
    const kind = c.tex[name] ?? c.tex.side
    const s = SHADE[name]
    const sheen = kind === 'obsidian' && SHEEN[name] ? `${SHEEN[name]}, ` : ''
    const occlusion = c.ao?.[name] ? `${c.ao[name]}, ` : ''
    const layers = url => `${sheen}${occlusion}linear-gradient(rgb(0 0 0/${s}), rgb(0 0 0/${s})), url(${url}) 0 0/100% 100%`
    const seed = faceSeed++
    const ready = !wantsParallax(kind, name) || textureCache.has(textureKey(kind, f.cols, f.rows, seed, name, true).key)
    const node = face(parent, {
      w: f.w, h: f.h,
      transform: `${at} ${f.rot} translateZ(${f.dist}px)`,
      background: layers(texture(kind, f.cols, f.rows, seed, name, ready)),
      glow: c.glow?.[name],
    })
    if (!ready) queueDetail(() => { node.style.background = layers(texture(kind, f.cols, f.rows, seed, name)) })
  }
}

const innerGlow = (direction) => ({ bg: `linear-gradient(${direction}, rgb(${PURPLE}/0) 17%, rgb(${PURPLE}/.8) 30%, rgb(${PURPLE}/.8) 70%, rgb(${PURPLE}/0) 83%)` })
const edgeGlow = (at, size) => ({ bg: `radial-gradient(ellipse ${size} at ${at}, rgb(${PURPLE}/.6), rgb(${PURPLE}/0) 72%)` })
const AO_INK = '6 8 22'
const aoFrom = (side, depth, strength = 0.5) => `linear-gradient(to ${side}, rgb(${AO_INK}/${strength}), rgb(${AO_INK}/0) ${depth}%)`
const aoEnds = (strength = 0.3) => `linear-gradient(to right, rgb(${AO_INK}/${strength}), rgb(${AO_INK}/0) 20%, rgb(${AO_INK}/0) 80%, rgb(${AO_INK}/${strength}))`
const aoUnderLayer = aoFrom('bottom', 34, 0.28)
const aoPillarBase = aoFrom('top', 10, 0.32)
const aoInnerCorners = `linear-gradient(to bottom, rgb(${AO_INK}/0) 20%, rgb(${AO_INK}/.3) 20%, rgb(${AO_INK}/0) 28%, rgb(${AO_INK}/0) 72%, rgb(${AO_INK}/.3) 80%, rgb(${AO_INK}/0) 80%)`
const flatGlow = { bg: `linear-gradient(rgb(${PURPLE}/.72), rgb(${PURPLE}/.72))` }

function buildSteps() {
  const B = cfg.block
  let ground
  return [
    () => {
      faceSeed = 1
      detailQueue.length = 0
      root.replaceChildren()
      root.style.visibility = 'hidden'
      buildIsland(B)
    },
    () => { ground = buildGround(B) },
    () => buildPortal(B),
    () => plantGrass(B, ground),
    () => {
      buildCat(B, ground)
      sizeStage()
      resize()
      drawFlintAndSteel()
      measureStage()
      root.style.visibility = ''
    },
  ]
}

function build() {
  for (const step of buildSteps()) step()
}

function buildIsland(B) {
  el('floor-shadow', root, { width: `${9.5 * B}px`, height: `${5 * B}px`, transform: `translate3d(${0.8 * B}px, ${5.5 * B}px, ${-0.6 * B}px) rotateX(90deg) translate(-50%, -50%)` })
  el('floor-glow', root, { width: `${9 * B}px`, height: `${6 * B}px`, transform: `translate3d(0px, ${5.49 * B}px, 0px) rotateX(90deg) translate(-50%, -50%)` })

  floaty = el('group', root)

  cuboid(floaty, { x: 0, y: 0.5, z: 0, w: 8, h: 1, d: 4, tex: { top: 'grass', side: 'grassSide', bottom: 'dirt' } })
  const underLayer = { front: aoUnderLayer, back: aoUnderLayer, left: aoUnderLayer, right: aoUnderLayer }
  cuboid(floaty, { x: 0, y: 1.5, z: 0, w: 6, h: 1, d: 3, tex: { side: 'dirt', bottom: 'dirt' }, skip: ['top'], ao: underLayer })
  cuboid(floaty, { x: 0.5, y: 2.5, z: 0, w: 4, h: 1, d: 2, tex: { side: 'stone', bottom: 'stone' }, skip: ['top'], ao: underLayer })
  cuboid(floaty, { x: 0, y: 3.5, z: 0.5, w: 2, h: 1, d: 1, tex: { side: 'stone', bottom: 'stone' }, skip: ['top'], ao: underLayer })
}

function buildPortal(B) {
  const obsidian = { side: 'obsidian', top: 'obsidian', bottom: 'obsidian' }
  cuboid(floaty, { x: -1.5, y: -2.5, z: 0, w: 1, h: 5, d: 1, tex: obsidian, ao: { front: aoPillarBase, back: aoPillarBase, left: aoPillarBase, right: aoInnerCorners }, glow: {
    right: innerGlow('to bottom'),
    front: edgeGlow('100% 50%', '130% 42%'),
    back: edgeGlow('0% 50%', '130% 42%'),
  } })
  cuboid(floaty, { x: 1.5, y: -2.5, z: 0, w: 1, h: 5, d: 1, tex: obsidian, ao: { front: aoPillarBase, back: aoPillarBase, right: aoPillarBase, left: aoInnerCorners }, glow: {
    left: innerGlow('to bottom'),
    front: edgeGlow('0% 50%', '130% 42%'),
    back: edgeGlow('100% 50%', '130% 42%'),
  } })
  cuboid(floaty, { x: 0, y: -4.5, z: 0, w: 2, h: 1, d: 1, tex: obsidian, skip: ['left', 'right'], ao: { bottom: aoEnds() }, glow: {
    bottom: flatGlow,
    front: edgeGlow('50% 100%', '70% 130%'),
    back: edgeGlow('50% 100%', '70% 130%'),
  } })
  cuboid(floaty, { x: 0, y: -0.5, z: 0, w: 2, h: 1, d: 1, tex: obsidian, skip: ['left', 'right'], ao: { top: aoEnds(), front: aoFrom('top', 40, 0.3), back: aoFrom('top', 40, 0.3) }, glow: {
    top: flatGlow,
    front: edgeGlow('50% 0%', '70% 130%'),
    back: edgeGlow('50% 0%', '70% 130%'),
  } })

  portalCanvas = document.createElement('canvas')
  portalCanvas.className = 'portal-plane'
  portalCanvas.width = 2 * TILE; portalCanvas.height = 3 * TILE
  Object.assign(portalCanvas.style, { width: `${2 * B}px`, height: `${3 * B}px`, transform: `translate3d(0px, ${-2.5 * B}px, 0px) translate(-50%, -50%)` })
  floaty.append(portalCanvas)
  pctx = portalCanvas.getContext('2d')
  portalImage = pctx.createImageData(portalCanvas.width, portalCanvas.height)
  buildRevealMap()

  for (const side of [1, -1]) {
    el('bloom', floaty, { width: `${7 * B}px`, height: `${7 * B}px`, transform: `translate3d(0px, ${-2.5 * B}px, ${side * (0.5 * B + 2)}px) translate(-50%, -50%)` })
  }
}

const sizeStage = () => { stage.style.height = `${Math.max(340, Math.round(cfg.block * 13.5))}px` }
let built = false, pendingSteps = null

function buildOnce({ urgent = false } = {}) {
  if (built) return
  if (!pendingSteps) {
    pendingSteps = buildSteps()
    if (!urgent) return whenIdle(continueBuild)
  }
  if (urgent) finishBuild()
}

function continueBuild() {
  if (built || !pendingSteps) return
  pendingSteps.shift()()
  if (pendingSteps.length) whenIdle(continueBuild)
  else markBuilt()
}

function finishBuild() {
  while (pendingSteps.length) pendingSteps.shift()()
  markBuilt()
}

function markBuilt() {
  built = true
  pendingSteps = null
  syncRunning()
}

function buildGround(B) {
  const W = 8 * B, D = 4 * B
  const ground = el('ground', floaty, { width: `${W}px`, height: `${D}px`, transform: `translate3d(0px, -0.6px, 0px) rotateX(90deg) translate(-50%, -50%)` })
  el('ground-glow', ground, { width: `${7 * B}px`, height: `${3.6 * B}px`, transform: `translate(${W / 2 - 3.5 * B}px, ${D / 2 - 1.8 * B}px)` })
  const kx = 0.58, kz = -0.36
  for (const reach of ['near', 'far']) {
    const shadows = el(`shadow-wrap ${reach}`, ground)
    for (const zOff of [-0.5 * B, 0.5 * B]) {
      const e = -2 * B + 5 * B * kx + W / 2
      const f = 5 * B * kz + D / 2 + zOff
      el('frame-shadow', shadows, { width: `${4 * B}px`, height: `${5 * B}px`, borderWidth: `${B}px`, transform: `matrix(1, 0, ${-kx}, ${-kz}, ${e}, ${f})` })
    }
  }
  el('ao', ground, { width: `${4.8 * B}px`, height: `${1.8 * B}px`, transform: `translate(${W / 2 - 2.4 * B}px, ${D / 2 - 0.9 * B}px)` })
  return ground
}

/* ---------- tall grass ---------- */

const BLADE_COLORS = ['#2c4f17', '#3a6620', '#4a7e29', '#5c9533', '#71ab40', '#89c450']
const TUFT_VARIANTS = 6
// Parallel cards never intersect, so the compositor sorts them cheaply instead of splitting crossed planes every frame.
const TUFT_FACING = 24

function tuftTexture(variant, tall) {
  const key = `tuft:${variant}:${tall}`
  if (textureCache.has(key)) return textureCache.get(key)
  const W = 16, H = tall ? 26 : 16
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  const r = seeded(900 + variant * 37 + (tall ? 5 : 0))
  const blades = 7 + Math.floor(r() * 4)
  for (let b = 0; b < blades; b++) {
    const baseX = 1.5 + r() * 13
    const height = Math.round(H * (0.4 + r() * 0.6))
    const lean = (r() - 0.5) * 0.7
    const curl = (r() - 0.5) * 0.04
    const thick = r() < 0.35
    for (let dy = 0; dy < height; dy++) {
      const t = dy / height
      const x = Math.round(baseX + lean * dy + curl * dy * dy)
      if (x < 0 || x >= W) break
      const shade = Math.min(BLADE_COLORS.length - 1, Math.floor(t * (BLADE_COLORS.length - 0.2) + (r() - 0.5) * 0.8))
      ctx.fillStyle = BLADE_COLORS[Math.max(0, shade)]
      ctx.fillRect(x, H - 1 - dy, thick && t < 0.5 ? 2 : 1, 1)
    }
  }
  const url = canvas.toDataURL()
  textureCache.set(key, url)
  return url
}

function tuftSpots(B) {
  const r = seeded(77)
  const spots = []
  const add = (x, z, scale, tall = false) => spots.push({ x, z, scale, tall, variant: Math.floor(r() * TUFT_VARIANTS), turn: (r() - 0.5) * 30 })
  for (const side of [1, -1]) {
    for (let x = -2.35; x <= 2.35; x += 0.22 + r() * 0.1) {
      const nearPillar = Math.abs(Math.abs(x) - 1.5) < 0.7
      add(x * B, side * (0.6 + r() * 0.38) * B, 0.62 + r() * 0.4, nearPillar && r() < 0.55)
    }
    for (let i = 0; i < 8; i++) add(side * (2.2 + r() * 0.55) * B, (r() - 0.5) * 1.5 * B, 0.7 + r() * 0.4, r() < 0.4)
  }
  let tries = 0
  while (tries++ < 500 && spots.length < 108) {
    const x = (r() - 0.5) * 7.2 * B, z = (r() - 0.5) * 3.4 * B
    if (Math.abs(x) < 2.6 * B && Math.abs(z) < 1.05 * B) continue
    add(x, z, 0.45 + r() * 0.35)
  }
  return spots
}

function plantGrass(B, ground) {
  const W = 8 * B, D = 4 * B
  const spots = tuftSpots(B).filter((_, i) => !lite || i % 2 === 0)
  for (const spot of spots) {
    if (Math.hypot(spot.x - CAT.x * B, spot.z - CAT.z * B) < 0.85 * B) continue
    const w = B * spot.scale
    const h = w * (spot.tall ? 26 / 16 : 1)
    const url = tuftTexture(spot.variant, spot.tall)
    const portalDist = Math.hypot(Math.max(0, Math.abs(spot.x) - B), spot.z)
    const glow = clamp(1 - portalDist / (2.4 * B)) * 0.32
    el('tuft-spot', ground, { width: `${w * 1.1}px`, height: `${w * 0.7}px`, transform: `translate(${spot.x + W / 2 - w * 0.55 + w * 0.12}px, ${spot.z + D / 2 - w * 0.35 - w * 0.08}px)` })
    const plane = el('tuft', floaty, { width: `${w}px`, height: `${h}px`, transform: `translate3d(${spot.x}px, ${-h / 2 - 0.4}px, ${spot.z}px) rotateY(${TUFT_FACING}deg) translate(-50%, -50%)` })
    const blades = el('tuft-blades', plane, { backgroundImage: `url(${url})` })
    blades.style.setProperty('--dur', `${(2.4 + Math.random() * 1.8).toFixed(2)}s`)
    blades.style.setProperty('--delay', `${(-Math.random() * 4).toFixed(2)}s`)
    blades.style.setProperty('--sway', `${(3 + Math.random() * 4).toFixed(1)}deg`)
    if (glow < 0.04) continue
    const tint = el('tuft-tint', blades)
    tint.style.setProperty('--mask', `url(${url})`)
    tint.style.setProperty('--g', glow.toFixed(2))
  }
}

/* ---------- portal surface ---------- */

const PORTAL_COLORS = [
  [30, 6, 74, 200], [46, 10, 112, 208], [69, 16, 156, 216], [96, 24, 198, 224],
  [124, 46, 230, 232], [154, 82, 245, 240], [189, 133, 255, 248], [227, 196, 255, 255],
]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.5)

function buildRevealMap() {
  const w = portalCanvas.width, h = portalCanvas.height
  const r = seeded(42)
  revealMap = new Float32Array(w * h)
  let hi = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.hypot((x - w / 2) * 1.4, h - y) / h + r() * 0.22
    revealMap[y * w + x] = v; hi = Math.max(hi, v)
  }
  for (let i = 0; i < revealMap.length; i++) revealMap[i] /= hi
}

function portalField(u, v, cu, cv, t) {
  const du = u - cu, dv = v - cv
  const r = Math.hypot(du, dv), a = Math.atan2(dv, du)
  let n = Math.sin(u * 1.9 + t * 1.3 + Math.sin(v * 1.4 - t * 0.8) * 1.7)
  n += Math.sin(v * 2.3 - t * 1.6 + Math.sin(u * 2.1 + t * 0.7) * 1.5)
  n += Math.sin((u + v) * 1.6 + t * 2.1) * 0.55
  n += Math.sin(a * 2 + r * 4.6 - t * 2.7) * 0.95
  return n / 3.6
}

function paintPattern(img, w, h, t, scale, reveal, opaque = false) {
  const d = img.data
  const cu = w / scale / 2, cv = h / scale / 2
  const levels = PORTAL_COLORS.length
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4
    let edge = false
    if (reveal !== undefined && reveal < 1) {
      const gap = reveal * 1.15 - revealMap[i]
      if (gap < 0) { d[o + 3] = 0; continue }
      edge = gap < 0.07
    }
    const n = portalField(x / scale, y / scale, cu, cv, t)
    const level = clamp(Math.floor((n * 0.5 + 0.5) * levels + BAYER[(y & 3) * 4 + (x & 3)] * 0.9), 0, levels - 1)
    const c = edge ? [246, 232, 255, 255] : PORTAL_COLORS[level]
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = opaque ? 255 : c[3]
  }
}

/* ---------- flint and steel pixel art ---------- */

const FLINT_HOTSPOT = { x: 25, y: 27 }
function drawFlintAndSteel() {
  const N = 16
  const grid = Array(N * N).fill(null)
  const flintPoly = [[0.8, 11.2], [3.6, 7.9], [7.6, 8.6], [8.7, 11.6], [6.2, 15.3], [1.8, 15.2]]
  const inPoly = (x, y) => {
    let inside = false
    for (let i = 0, j = flintPoly.length - 1; i < flintPoly.length; j = i++) {
      const [xi, yi] = flintPoly[i], [xj, yj] = flintPoly[j]
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside
    }
    return inside
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const cx = x + 0.5, cy = y + 0.5
    const dx = cx - 10.6, dy = cy - 5.6
    const r = Math.hypot(dx, dy)
    const ang = Math.atan2(dy, dx) * 180 / Math.PI
    if (r >= 2.3 && r <= 4.7 && !(ang > 105 && ang < 168)) {
      const light = (-dx - dy) / r
      grid[y * N + x] = light > 0.95 ? '#f4f6fa' : light > 0.25 ? '#c3c9d2' : light > -0.55 ? '#8b929c' : '#565c66'
    } else if (inPoly(cx, cy)) {
      grid[y * N + x] = cy < 10 ? '#86818a' : cx + cy < 15 ? '#5b575f' : '#3b383e'
    }
  }
  const outlined = grid.slice()
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (grid[y * N + x]) continue
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => {
      const xx = x + i, yy = y + j
      return xx >= 0 && yy >= 0 && xx < N && yy < N && grid[yy * N + xx]
    })
    if (near) outlined[y * N + x] = '#141318'
  }
  const ctx = flintArt.getContext('2d')
  ctx.clearRect(0, 0, N, N)
  outlined.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % N, Math.floor(i / N), 1, 1) } })
}

/* ---------- audio ---------- */

const audio = { ctx: null }
function ensureAudio() {
  if (audio.ctx) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return }
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return
  const ctx = new Ctx()
  const master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination)
  const sfx = ctx.createGain(); sfx.gain.value = cfg.sound ? 1 : 0; sfx.connect(master)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  const humGain = ctx.createGain(); humGain.gain.value = 0
  const humFilter = ctx.createBiquadFilter(); humFilter.type = 'lowpass'; humFilter.frequency.value = 240; humFilter.Q.value = 5
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.35
  const lfoDepth = ctx.createGain(); lfoDepth.gain.value = 70
  lfo.connect(lfoDepth).connect(humFilter.frequency); lfo.start()
  const oscs = [[48, 'sawtooth'], [48.7, 'sawtooth'], [96.4, 'triangle']].map(([f, type]) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(humFilter); o.start(); return o
  })
  humFilter.connect(humGain).connect(master)
  Object.assign(audio, { ctx, master, sfx, noise, humGain, humFilter, oscs })
}

function noiseBurst({ at = 0, duration, filter, freq, q = 1, peak, attack = 0.004, sweepTo }) {
  const { ctx, sfx, noise } = audio
  const t = ctx.currentTime + at
  const src = ctx.createBufferSource(); src.buffer = noise
  const f = ctx.createBiquadFilter(); f.type = filter; f.frequency.setValueAtTime(freq, t); f.Q.value = q
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + duration * 0.55)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  src.connect(f).connect(g).connect(sfx)
  src.start(t, Math.random(), duration + 0.05)
}

function tone({ at = 0, type = 'sine', from, to, duration, peak }) {
  const { ctx, sfx } = audio
  const t = ctx.currentTime + at
  const o = ctx.createOscillator(); o.type = type
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + duration)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  o.connect(g).connect(sfx); o.start(t); o.stop(t + duration + 0.05)
}

const sound = {
  menuClick() {
    ensureAudio()
    if (!audio.ctx) return
    noiseBurst({ duration: 0.055, filter: 'bandpass', freq: 1600, sweepTo: 620, q: 0.9, peak: 0.23, attack: 0.002 })
    tone({ type: 'triangle', from: 420, to: 145, duration: 0.065, peak: 0.16 })
  },
  strike() {
    if (!audio.ctx) return
    noiseBurst({ duration: 0.09, filter: 'bandpass', freq: rand(2600, 4800), q: 1.1, peak: 0.55 })
    noiseBurst({ at: 0.012, duration: 0.05, filter: 'highpass', freq: 6000, peak: 0.25 })
    tone({ type: 'triangle', from: rand(2000, 2600), to: 700, duration: 0.035, peak: 0.12 })
  },
  fizzle() {
    if (!audio.ctx) return
    noiseBurst({ at: 0.05, duration: 0.35, filter: 'lowpass', freq: 1800, sweepTo: 500, peak: 0.08, attack: 0.03 })
  },
  ignite() {
    if (!audio.ctx) return
    noiseBurst({ duration: 2.2, filter: 'lowpass', freq: 300, sweepTo: 5200, q: 0.8, peak: 0.45, attack: 0.12 })
    tone({ from: 95, to: 38, duration: 1.2, peak: 0.4 })
    tone({ at: 0.45, type: 'triangle', from: 320, to: 640, duration: 1.5, peak: 0.05 })
  },
  purr() {
    if (!audio.ctx) return
    const { ctx, sfx, noise } = audio
    const t = ctx.currentTime
    const src = ctx.createBufferSource(); src.buffer = noise
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 340; lp.Q.value = 1.2
    const amp = ctx.createGain(); amp.gain.value = 0.55
    const lfo = ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 26
    const depth = ctx.createGain(); depth.gain.value = 0.45
    lfo.connect(depth).connect(amp.gain)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(0.5, t + 0.15)
    env.gain.setValueAtTime(0.5, t + 1.1)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.6)
    src.connect(lp).connect(amp).connect(env).connect(sfx)
    src.start(t, Math.random(), 1.7); lfo.start(t); lfo.stop(t + 1.7)
  },
  travel() {
    if (!audio.ctx) return
    noiseBurst({ duration: 1.4, filter: 'bandpass', freq: 400, sweepTo: 3000, q: 2, peak: 0.3, attack: 0.2 })
    tone({ type: 'sine', from: 180, to: 720, duration: 1.2, peak: 0.12 })
  },
}

function updateAudio(nearness, travel) {
  if (!audio.ctx) return
  const t = audio.ctx.currentTime
  const lit = state === 'lit' || state === 'igniting'
  const target = cfg.hum && lit ? lerp(0.025, 0.075, nearness) * litLevel + travel * 0.08 : 0
  audio.humGain.gain.setTargetAtTime(target, t, 0.25)
  audio.humFilter.frequency.setTargetAtTime(240 + travel * 1400, t, 0.1)
  audio.oscs.forEach((o, i) => o.frequency.setTargetAtTime([48, 48.7, 96.4][i] * (1 + travel * 0.9), t, 0.1))
  audio.sfx.gain.setTargetAtTime(cfg.sound ? 1 : 0, t, 0.02)
}

/* ---------- state ---------- */

let state = 'unlit'
let strikes = 0, strikesNeeded = 0
const IGNITE = { duration: 2, delay: 0.35, flames: 1.45, flameRate: 75 }
let litLevel = 0, reveal = 0, igniteAt = 0
let travel = 0, holding = false, traveled = false
let holdStartedAt = 0, travelAtHoldStart = 0
const returnDurationMs = reducedMotion ? 160 : 800
let returnStartedAt = null
let pointer = { x: -1, y: -1, inside: false, type: 'mouse' }
let inZone = false, nearness = 0
const cam = { rx: -17, ry: -24 }
let M = new DOMMatrix(), bob = 0, stageW = 0, stageH = 0, dpr = 1
const worldParticles = [], screenParticles = []

const FAIL_LINES = [
  'Sparks, but nothing caught. Again?',
  'Almost. Give it another strike.',
  'The obsidian is stubborn. Once more.',
]

function rollStrikes() {
  const lo = Math.min(cfg.minStrikes, cfg.maxStrikes), hi = Math.max(cfg.minStrikes, cfg.maxStrikes)
  strikesNeeded = randInt(lo, hi)
}

const CAPTION_FADE_MS = 220
let captionPending = null, captionTimer = 0

function setCaption(html, { instant = false } = {}) {
  if (instant) { clearTimeout(captionTimer); captionPending = null; caption.innerHTML = html; caption.classList.remove('is-swapping'); return }
  if (captionPending === null && caption.innerHTML === html) return
  captionPending = html
  if (captionTimer) return
  caption.classList.add('is-swapping')
  captionTimer = setTimeout(() => {
    caption.innerHTML = captionPending
    captionPending = null
    captionTimer = 0
    caption.classList.remove('is-swapping')
  }, CAPTION_FADE_MS)
}

function setState(next) {
  state = next
  hit.classList.toggle('is-lit', state === 'lit')
  hit.setAttribute('aria-label', state === 'lit'
    ? 'Lit portal. Press and hold Enter to step through and email Pushkar.'
    : 'Unlit portal. Press Enter to strike the flint and steel.')
  updateCursorVisibility()
}

/* ---------- projection ---------- */

function computeMatrix() {
  const B = cfg.block
  const k = smooth(clamp(travel))
  const zoom = reducedMotion ? 0 : k
  M = new DOMMatrix()
    .translate(0, lerp(0.15 * B, 0, zoom), zoom * 980)
    .rotateAxisAngle(1, 0, 0, lerp(cam.rx, -3, zoom))
    .rotateAxisAngle(0, 1, 0, lerp(cam.ry, 0, zoom))
    .translate(0, 2.5 * B * zoom, 0)
  root.style.transform = M.toString()
  floaty.style.transform = `translate3d(0px, ${bob}px, 0px)`
}

function project(x, y, z) {
  const p = M.transformPoint(new DOMPoint(x, y, z))
  const depth = PERSPECTIVE - p.z
  if (depth <= 1) return null
  const s = PERSPECTIVE / depth
  return { x: stageW / 2 + p.x * s, y: stageH / 2 + p.y * s, s }
}

function updateHitbox() {
  const B = cfg.block
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const x of [-2 * B, 2 * B]) for (const y of [-5 * B, 0]) for (const z of [-0.5 * B, 0.5 * B]) {
    const p = project(x, y + bob, z)
    if (!p) continue
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  }
  const pad = 46
  const left = clamp(minX - pad, 0, stageW), top = clamp(minY - pad, 0, stageH)
  const right = clamp(maxX + pad, 0, stageW), bottom = clamp(maxY + pad, 0, stageH)
  const box = `${Math.round(left)},${Math.round(top)},${Math.round(right - left)},${Math.round(bottom - top)}`
  if (box === updateHitbox.last) return
  updateHitbox.last = box
  hit.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
  hit.style.width = `${Math.round(right - left)}px`
  hit.style.height = `${Math.round(bottom - top)}px`
}

/* ---------- particles ---------- */

const PORTAL_PARTICLE_COLORS = ['#b26bff', '#9447ff', '#d4a6ff', '#7a2ee0', '#e7cfff']
const FLAME_COLORS = ['#fff4c2', '#ffd35c', '#ff9d2e', '#ff6a1f', '#d63d12']
const MOTE_COUNT = lite ? 20 : 46
const MOTE_COLORS = { dark: ['#fff2cf', '#ffe6ad', '#ece6ff', '#d6ecff'], light: ['#6e5c3c', '#5d5574', '#7a6c50', '#55664b'] }
const MOTE_PORTAL_COLOR = { dark: '#c99dff', light: '#7a3fd0' }

function spawnMote(anywhere = false) {
  const B = cfg.block
  const max = rand(7, 13)
  worldParticles.push({
    kind: 'mote', x: rand(-5.5, 5.5) * B, y: rand(-7, 3) * B, z: rand(-3, 3) * B,
    vx: 0, vy: 0, vz: 0, life: anywhere ? rand(0, max * 0.8) : 0, max,
    size: rand(2.2, 4.2), tone: Math.floor(rand(0, 4)), phase: rand(0, 6.28), twinkle: rand(1.2, 3.4), base: rand(0.5, 1),
  })
}

function spawnPortalParticle(burst = false) {
  const B = cfg.block
  const inward = !burst && Math.random() < 0.35
  const sx = rand(-B, B), sy = rand(-4 * B, -B), sz = rand(-0.08, 0.08) * B
  if (inward) {
    const a = rand(0, Math.PI * 2), r = rand(1.4, 2.6) * B
    worldParticles.push({ kind: 'in', x: sx + Math.cos(a) * r, y: sy + Math.sin(a) * r * 0.7, z: rand(-1.6, 1.6) * B, tx: sx, ty: sy, tz: sz, life: 0, max: rand(1.1, 1.9), size: rand(2, 3.4), color: pick(PORTAL_PARTICLE_COLORS) })
    const p = worldParticles[worldParticles.length - 1]; p.ox = p.x; p.oy = p.y; p.oz = p.z
    return
  }
  const speed = burst ? rand(40, 150) : rand(8, 34)
  const side = Math.random() < 0.5 ? -1 : 1
  worldParticles.push({ kind: 'out', x: sx, y: sy, z: sz, vx: rand(-0.4, 0.4) * speed, vy: rand(-0.6, 0.2) * speed - 6, vz: side * speed, life: 0, max: burst ? rand(0.6, 1.2) : rand(1.2, 2.4), size: rand(2, burst ? 4.5 : 3.6), color: pick(PORTAL_PARTICLE_COLORS), phase: rand(0, 6.28) })
}

function spawnFlame() {
  const B = cfg.block
  worldParticles.push({ kind: 'flame', x: rand(-0.95, 0.95) * B, y: -B - 1, z: rand(-0.35, 0.35) * B, vx: rand(-6, 6), vy: rand(-95, -40), vz: rand(-4, 4), life: 0, max: rand(0.3, 0.65), size: rand(5, 10) })
}

function spawnSparks(x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = rand(-Math.PI * 0.95, -Math.PI * 0.05) + (Math.random() < 0.5 ? Math.PI * 0.4 : 0)
    const speed = rand(120, 520)
    screenParticles.push({ kind: 'spark', x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.8, life: 0, max: rand(0.18, 0.55), color: pick(['#fffbe0', '#ffe08a', '#ffb347', '#ff8a2b']) })
  }
}

function spawnSmoke(x, y) {
  for (let i = 0; i < 5; i++) {
    screenParticles.push({ kind: 'smoke', x: x + rand(-6, 6), y: y + rand(-4, 4), vx: rand(-14, 14), vy: rand(-38, -16), life: 0, max: rand(0.6, 1.1), r: rand(3, 6) })
  }
}

function stepParticles(dt, t) {
  for (let i = worldParticles.length - 1; i >= 0; i--) {
    const p = worldParticles[i]
    p.life += dt
    if (p.life >= p.max) { worldParticles.splice(i, 1); continue }
    if (p.kind === 'mote') {
      const B = cfg.block
      p.vx = Math.sin(t * 0.31 + p.phase) * 7 + Math.sin(t * 0.13 + p.phase * 2) * 4
      p.vy = -3.5 + Math.cos(t * 0.27 + p.phase) * 3
      p.vz = Math.cos(t * 0.21 + p.phase * 1.7) * 5
      if (litLevel > 0) {
        const dx = -p.x, dy = -2.5 * B - p.y, dz = -p.z
        const dist = Math.hypot(dx, dy, dz)
        p.near = clamp(1 - dist / (3.2 * B)) * litLevel
        const pull = p.near * 22 * (1 + travel * 4)
        p.vx += dx / dist * pull; p.vy += dy / dist * pull; p.vz += dz / dist * pull
      } else p.near = 0
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
      continue
    }
    if (p.kind === 'in') {
      const e = smooth(p.life / p.max)
      p.x = lerp(p.ox, p.tx, e) + Math.sin(p.life * 6 + p.ox) * 3
      p.y = lerp(p.oy, p.ty, e)
      p.z = lerp(p.oz, p.tz, e)
    } else if (p.kind === 'out') {
      p.vx += Math.sin(t * 2 + p.phase) * 14 * dt
      p.vy -= 6 * dt
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
      p.vz *= 1 - 0.6 * dt
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
      p.vx += rand(-40, 40) * dt
    }
  }
  for (let i = screenParticles.length - 1; i >= 0; i--) {
    const p = screenParticles[i]
    p.life += dt
    if (p.life >= p.max) { screenParticles.splice(i, 1); continue }
    if (p.life < 0) continue
    p.px = p.x; p.py = p.y
    if (p.kind === 'heart') { p.vx = Math.sin(p.life * 5 + p.phase) * 14 }
    else if (p.kind === 'spark') { p.vy += 1500 * dt; p.vx *= 1 - 1.2 * dt }
    else { p.vx *= 1 - 1.5 * dt; p.r += 14 * dt }
    p.x += p.vx * dt; p.y += p.vy * dt
  }
}

function drawParticles() {
  const light = document.documentElement.dataset.theme === 'light'
  const now = performance.now() / 1000
  for (const ctx of [bctx, fctx]) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, stageW, stageH)
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
  }
  for (const p of worldParticles) {
    const q = project(p.x, p.y + bob, p.z)
    if (!q) continue
    const ctx = p.z < 0 ? bctx : fctx
    const life = p.life / p.max
    let color = p.color, alpha, size = p.size * q.s
    if (p.kind === 'mote') {
      const palette = light ? 'light' : 'dark'
      color = p.near > 0.35 ? MOTE_PORTAL_COLOR[palette] : MOTE_COLORS[palette][p.tone]
      const fade = Math.min(1, life * 6, (1 - life) * 6)
      alpha = fade * p.base * (0.6 + 0.4 * Math.sin(now * p.twinkle + p.phase)) * (light ? 0.8 : 1)
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
      if (!light && size > 3.4) {
        const halo = size * 3
        ctx.globalAlpha = alpha * 0.05
        ctx.fillStyle = color
        ctx.fillRect(Math.round(q.x - halo / 2), Math.round(q.y - halo / 2), Math.round(halo), Math.round(halo))
      }
    } else if (p.kind === 'flame') {
      color = FLAME_COLORS[Math.min(FLAME_COLORS.length - 1, Math.floor(life * FLAME_COLORS.length))]
      alpha = 1 - life * 0.7
      size *= 1 - life * 0.6
    } else {
      alpha = Math.min(1, life * 5) * (1 - life) * (light ? 1 : 0.95)
    }
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(Math.round(q.x - size / 2), Math.round(q.y - size / 2), Math.max(1, Math.round(size)), Math.max(1, Math.round(size)))
  }
  for (const p of screenParticles) {
    const life = p.life / p.max
    if (p.kind === 'heart') {
      if (p.life < 0) continue
      fctx.globalCompositeOperation = 'source-over'
      fctx.globalAlpha = Math.min(1, life * 8) * (1 - life * life)
      const cell = 2.4
      HEART.forEach((row, y) => [...row].forEach((c, x) => {
        if (c !== 'X') return
        fctx.fillStyle = y === 1 && x === 1 ? '#ffe1ec' : light ? '#d9467f' : '#ff8fb8'
        fctx.fillRect(Math.round(p.x + (x - 2.5) * cell), Math.round(p.y + (y - 2.5) * cell), Math.ceil(cell), Math.ceil(cell))
      }))
      continue
    }
    if (p.kind === 'spark') {
      fctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
      fctx.globalAlpha = 1 - life
      fctx.strokeStyle = p.color
      fctx.lineWidth = 1.6
      fctx.beginPath(); fctx.moveTo(p.px ?? p.x, p.py ?? p.y); fctx.lineTo(p.x, p.y); fctx.stroke()
      fctx.fillStyle = p.color
      fctx.fillRect(p.x - 1, p.y - 1, 2, 2)
    } else {
      fctx.globalCompositeOperation = 'source-over'
      fctx.globalAlpha = 0.28 * (1 - life)
      fctx.fillStyle = light ? '#8a8790' : '#9a97a3'
      fctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)
    }
  }
  bctx.globalAlpha = fctx.globalAlpha = 1
}

/* ---------- interactions ---------- */

const stageBox = { left: 0, top: 0, width: 0, height: 0 }

function measureStage() {
  const box = stage.getBoundingClientRect()
  stageBox.left = box.left + scrollX
  stageBox.top = box.top + scrollY
  stageBox.width = box.width
  stageBox.height = box.height
}

function stageRect() {
  const left = stageBox.left - scrollX, top = stageBox.top - scrollY
  return { left, top, width: stageBox.width, height: stageBox.height, right: left + stageBox.width, bottom: top + stageBox.height }
}

function updateCursorVisibility() {
  const mouse = pointer.type === 'mouse'
  const showFlint = inZone && mouse && (state === 'unlit' || state === 'igniting')
  flintEl.classList.toggle('show', showFlint)
  ring.classList.toggle('show', inZone && mouse && state === 'lit' && !arrival.open)
}

function placeCursor(x, y) {
  flintEl.style.transform = `translate(${x - FLINT_HOTSPOT.x}px, ${y - FLINT_HOTSPOT.y}px)`
  ring.style.transform = `translate(${x}px, ${y}px)`
}

function swing() {
  flintArt.animate([
    { transform: 'rotate(0deg)' },
    { transform: 'rotate(-34deg) translate(-2px, 1px)', offset: 0.35, easing: 'cubic-bezier(.3,1.6,.6,1)' },
    { transform: 'rotate(8deg)', offset: 0.72 },
    { transform: 'rotate(0deg)' },
  ], { duration: 230, easing: 'ease-out' })
}

function strike(x, y) {
  if (state !== 'unlit') return
  strikes++
  swing()
  const r = stageRect()
  setTimeout(() => {
    spawnSparks(x - r.left, y - r.top, randInt(12, 22))
    sound.strike()
    if (strikes >= strikesNeeded) {
      setTimeout(ignite, 110)
    } else {
      spawnSmoke(x - r.left, y - r.top)
      sound.fizzle()
      setCaption(FAIL_LINES[(strikes - 1) % FAIL_LINES.length])
    }
  }, 70)
}

function ignite() {
  setState('igniting')
  igniteAt = performance.now()
  reveal = 0
  portalCanvas.classList.add('on')
  sound.ignite()
  setCaption('It caught&hellip;')
}

function finishTravel() {
  traveled = true
  holding = false
  sound.travel()
  audio.humGain?.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.1)
  arrival.style.setProperty('--menu-stone', `url(${texture('stone', 4, 2, 12, 'front', false)})`)
  setCaption('Portal crossed.')
  document.body.style.setProperty('--scrollbar-width', `${innerWidth - document.documentElement.clientWidth}px`)
  arrival.showModal()
  updateCursorVisibility()
  window.location.href = mailLink.href
}

addEventListener('pointermove', e => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.type = e.pointerType
  const r = stageRect()
  pointer.inside = e.clientY >= r.top && e.clientY <= r.bottom
  placeCursor(e.clientX, e.clientY)
}, { passive: true })

hit.addEventListener('pointerenter', e => { inZone = true; pointer.type = e.pointerType; updateCursorVisibility() })
hit.addEventListener('pointerleave', () => { inZone = false; holding = false; updateCursorVisibility() })
hit.addEventListener('contextmenu', e => e.preventDefault())
hit.addEventListener('pointerdown', e => {
  if (e.button !== 0) return
  e.preventDefault()
  pointer.type = e.pointerType
  ensureAudio()
  placeCursor(e.clientX, e.clientY)
  if (state === 'unlit') {
    if (e.pointerType !== 'mouse') {
      flintEl.classList.add('show')
      clearTimeout(hit.touchTimer)
      hit.touchTimer = setTimeout(() => flintEl.classList.remove('show'), 700)
    }
    strike(e.clientX, e.clientY)
  } else if (state === 'lit' && !traveled) {
    startHold()
    hit.setPointerCapture(e.pointerId)
  }
})
function startHold() {
  holding = true
  holdStartedAt = performance.now()
  travelAtHoldStart = travel
}

const release = () => { holding = false }
hit.addEventListener('pointerup', release)
hit.addEventListener('pointercancel', release)

const isActivateKey = e => e.key === 'Enter' || e.key === ' '
hit.addEventListener('keydown', e => {
  if (!isActivateKey(e)) return
  e.preventDefault()
  if (e.repeat) return
  ensureAudio()
  if (state === 'unlit') {
    const r = hit.getBoundingClientRect()
    strike(r.left + r.width / 2, r.top + r.height * 0.82)
  } else if (state === 'lit' && !traveled) startHold()
})
hit.addEventListener('keyup', e => { if (isActivateKey(e)) { e.preventDefault(); release() } })
hit.addEventListener('blur', release)

catHit.addEventListener('click', petCat)

arrival.addEventListener('keydown', e => {
  if (e.repeat && isActivateKey(e)) e.preventDefault()
})
arrival.addEventListener('click', e => {
  if (e.target.closest('button, a')) sound.menuClick()
}, { capture: true })
function returnToFooter() {
  if (!traveled) return
  returnStartedAt = performance.now()
  traveled = false
  arrival.inert = true
  setCaption('Hold the portal to email me.')
  syncRunning()
}

backButton.addEventListener('click', returnToFooter)
arrival.addEventListener('cancel', e => {
  e.preventDefault()
  returnToFooter()
})

copyButton.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(EMAIL); copyButton.textContent = 'Copied' }
  catch { copyButton.textContent = 'Copy failed' }
  setTimeout(() => { copyButton.textContent = 'Copy email' }, 1600)
})

/* ---------- loop ---------- */

const blockForWidth = () => clamp(Math.round(stage.clientWidth / 24), 24, 40)

function rebuildForWidth() {
  const block = blockForWidth()
  if (block === cfg.block) return resize()
  cfg.block = block
  if (!built) return sizeStage()
  const open = state !== 'unlit'
  build()
  if (open) portalCanvas.classList.add('on')
}

function resize() {
  dpr = Math.min(2, devicePixelRatio || 1)
  stageW = stage.clientWidth; stageH = stage.clientHeight
  for (const c of [backCanvas, frontCanvas]) { c.width = Math.round(stageW * dpr); c.height = Math.round(stageH * dpr) }
  travelCanvas.width = Math.ceil(innerWidth / 9); travelCanvas.height = Math.ceil(innerHeight / 9)
  travelImage = tctx.createImageData(travelCanvas.width, travelCanvas.height)
  if (traveled) drawTravelPattern()
}
let travelImage
let resizeFrame = null
addEventListener('resize', () => {
  if (resizeFrame === null) resizeFrame = requestAnimationFrame(() => { resizeFrame = null; rebuildForWidth() })
})

let primed = false
let last = performance.now(), portalClock = 0, portalTick = 0, spawnDebt = 0
let running = false, stageVisible = false
function syncRunning() {
  const shouldRun = built && !document.hidden && (traveled ? !reducedMotion : stageVisible || travel > 0)
  stage.classList.toggle('is-running', shouldRun && !traveled)
  if (shouldRun === running) return
  running = shouldRun
  if (running) { last = performance.now(); scheduleFrame() }
}

let frameQueued = false

function scheduleFrame() {
  if (frameQueued) return
  frameQueued = true
  const frameMs = traveled ? 1000 / 24 : lite ? LITE_FRAME_MS : 0
  const wait = frameMs - (performance.now() - last) - 4
  if (wait > 1) setTimeout(() => requestAnimationFrame(frame), wait)
  else requestAnimationFrame(frame)
}

let litWritten = ''

function writeLit(value) {
  const text = value.toFixed(2)
  if (text === litWritten) return
  litWritten = text
  root.style.setProperty('--lit', text)
}

function frame(now) {
  frameQueued = false
  if (!running) return
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const t = now / 1000
  if (traveled) {
    portalClock += dt * cfg.swirl
    drawTravelPattern()
    scheduleFrame()
    return
  }

  const r = stageRect()
  let tx = Math.sin(t * 0.35) * 0.18, ty = 0
  if (pointer.inside && pointer.x >= 0) {
    tx = clamp((pointer.x - r.left) / r.width - 0.5, -0.5, 0.5) * 2
    ty = clamp((pointer.y - r.top) / r.height - 0.5, -0.5, 0.5) * 2
  }
  const follow = reducedMotion ? 0 : cfg.tilt
  const ease = 1 - Math.exp(-dt * 4)
  cam.ry = lerp(cam.ry, -24 + tx * follow, ease)
  cam.rx = lerp(cam.rx, clamp(-17 - ty * follow * 0.35, -28, -8), ease)
  bob = reducedMotion ? 0 : Math.sin(t * 1.1) * 5

  if (state === 'igniting') {
    const e = (now - igniteAt) / 1000
    if (e < IGNITE.flames) { spawnDebt += dt * IGNITE.flameRate; while (spawnDebt > 1) { spawnFlame(); spawnDebt-- } }
    reveal = clamp((e - IGNITE.delay) / (IGNITE.duration - IGNITE.delay))
    litLevel = smooth(reveal)
    if (reveal > 0.02 && !ignite.burst) { ignite.burst = true; for (let i = 0; i < 46; i++) spawnPortalParticle(true) }
    if (reveal >= 1) { ignite.burst = false; setState('lit'); setCaption('It&rsquo;s open. Press and hold the portal to step through.') }
  }
  if (state === 'lit') {
    litLevel = lerp(litLevel, 1, ease)
    spawnDebt += dt * (26 + travel * 60) * (lite ? 0.5 : 1)
    while (spawnDebt > 1) { spawnPortalParticle(); spawnDebt-- }
  }

  if (returnStartedAt !== null) {
    travel = 1 - clamp((now - returnStartedAt) / returnDurationMs)
    if (travel === 0) {
      returnStartedAt = null
      arrival.close()
      arrival.inert = false
      hit.focus({ preventScroll: true })
    }
  } else if (state === 'lit' && holding && !traveled) {
    travel = clamp(travelAtHoldStart + Math.max(0, now - holdStartedAt) / cfg.holdMs)
    if (travel >= 1) finishTravel()
  } else if (!traveled) {
    travel = clamp(travel - dt * 2.2)
  }

  writeLit(state === 'lit' ? 1 : litLevel)
  stage.classList.toggle('is-lit', state === 'lit')
  computeMatrix()
  updateHitbox()

  if (state !== 'unlit') {
    portalClock += dt * cfg.swirl * (returnStartedAt === null ? 1 + travel * 3.5 : 1)
    portalTick += dt
    if (portalTick > 1 / 24 || state === 'igniting') {
      portalTick = 0
      paintPattern(portalImage, portalCanvas.width, portalCanvas.height, portalClock, 10, state === 'igniting' ? reveal : undefined)
      pctx.putImageData(portalImage, 0, 0)
    }
  }

  const k = smooth(travel)
  const lightTheme = document.documentElement.dataset.theme === 'light'
  travelCanvas.style.opacity = (lightTheme ? Math.min(1, k * 1.15) : k).toFixed(3)
  if (k > 0.001) {
    drawTravelPattern(lightTheme)
    if (!reducedMotion) {
      const w = k * k
      page.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`
      page.style.transform = `perspective(900px) rotateX(${Math.sin(t * 3.1) * 2.4 * w}deg) rotateY(${Math.cos(t * 2.3) * 3 * w}deg) scale(${1 + 0.05 * w}) skewX(${Math.sin(t * 2.7) * 2 * w}deg)`
      page.style.filter = `saturate(${1 + k}) hue-rotate(${-12 * k}deg)${lightTheme ? ` brightness(${1 - 0.45 * k})` : ''}`
    }
  } else if (page.style.transform) {
    page.style.transform = ''; page.style.filter = ''
  }

  ringBar.style.strokeDashoffset = (113.1 * (1 - travel)).toFixed(1)
  ringLabel.style.opacity = travel > 0.05 ? 0 : 1
  ring.classList.toggle('show', inZone && pointer.type === 'mouse' && state === 'lit' && !arrival.open)

  nearness = lerp(nearness, inZone ? 1 : 0, ease)
  if (traveled) {
    syncRunning()
    if (running) scheduleFrame()
    return
  }
  updateAudio(nearness, k)
  updateCat(t, dt, now)

  if (!reducedMotion) {
    let motes = 0
    for (const p of worldParticles) if (p.kind === 'mote') motes++
    while (motes++ < MOTE_COUNT) spawnMote(!primed)
    primed = true
  }
  stepParticles(dt, t)
  drawParticles()
  if (travel === 0 && !(stageVisible && !document.hidden)) { running = false; stage.classList.remove('is-running'); return }
  scheduleFrame()
}

function drawTravelPattern(lightTheme = document.documentElement.dataset.theme === 'light') {
  paintPattern(travelImage, travelCanvas.width, travelCanvas.height, portalClock * 0.8, 7, undefined, lightTheme)
  tctx.putImageData(travelImage, 0, 0)
}

cfg.block = blockForWidth()
sizeStage()
stage.classList.toggle('is-lite', lite)
rollStrikes()
setState('unlit')
setCaption('An unlit portal. Maybe strike it?', { instant: true })

if ('IntersectionObserver' in window) {
  const approaching = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { buildOnce(); approaching.disconnect() } }, { rootMargin: '1500px 0px' })
  approaching.observe(stage)
  new IntersectionObserver(([entry]) => {
    stageVisible = entry.isIntersecting
    measureStage()
    if (stageVisible) buildOnce({ urgent: true })
    syncRunning()
  }, { rootMargin: '120px 0px' }).observe(stage)
} else {
  buildOnce({ urgent: true })
  stageVisible = true
}
document.addEventListener('visibilitychange', syncRunning)
if ('ResizeObserver' in window) new ResizeObserver(measureStage).observe(document.body)
else addEventListener('resize', measureStage)
syncRunning()
}
