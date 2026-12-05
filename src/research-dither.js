// 연구 페이지 첫 그림(픽셀 개선판): 한 장의 명암 그림(두 손, '아담의 창조' 구도)을
// 14칸이 저마다 다른 1비트 기법으로 찍는다. 픽셀 크기는 모든 칸이 같다 — 한 화면처럼.
// 가까이선 칸마다 질감이 다른 픽셀 추상화, 멀리서 보면 명암이 이어져 두 손이 떠오른다.
// 색: blue(파란 바탕+흰 점) · black(검정 바탕+파란 점, 가장 밝은 곳은 흰 점) · crt(검정 바탕+번지는 파란 빛)
const VARIANT = new URLSearchParams(location.search).get('v') || 'blue'
const PAL = {
  blue: { bg: '#2b5bff', ink: '#ffffff', hi: '#ffffff' },
  black: { bg: '#0b0b0c', ink: '#2b5bff', hi: '#ffffff' },
  crt: { bg: '#05070f', ink: '#3d6bff', hi: '#c9d5ff' },
}[VARIANT] || { bg: '#2b5bff', ink: '#ffffff', hi: '#ffffff' }
const P = 3 // 논리 픽셀 하나의 CSS 크기(모든 칸 같음)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const box = document.querySelector('.rmosaic')
box.classList.add('dz', 'dz--' + VARIANT)

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]
const hash = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v) }
const PEOPLE = ['.###.', '.###.', '..#..', '#####', '#####', '#####', '.###.', '.#.#.', '.#.#.', '.#.#.']
const GLYPH = {
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'], a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  t: ['.#...', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.'], i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..'], e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'],
}
const WORD = 'native'
const glyphAt = (x, y) => { // 'native ' 반복 글자판의 (x,y) 픽셀
  const cx = ((x % 42) + 42) % 42, row = ((y % 10) + 10) % 10
  const k = Math.floor(cx / 7), gx = cx % 7
  if (k >= 6 || gx > 4 || row > 6) return false
  return GLYPH[WORD[k]][row][gx] === '#'
}

// 명암 그림: 0(어둠)~1(빛)
const tone = { w: 0, h: 0, a: null, mask: null, mw: 0, mh: 0 }
const mimg = new Image()
mimg.onload = () => {
  const cv = document.createElement('canvas'); cv.width = tone.mw = mimg.naturalWidth; cv.height = tone.mh = mimg.naturalHeight
  const c = cv.getContext('2d'); c.drawImage(mimg, 0, 0)
  tone.mask = c.getImageData(0, 0, tone.mw, tone.mh).data
  layout()
}
mimg.src = '/research/hands.png'

function buildTone(MW, MH) {
  const w = Math.ceil(MW / P), h = Math.ceil(MH / P)
  const sc = (MW / tone.mw) * 1.3, ox = (MW - tone.mw * sc) / 2, oy = (MH - tone.mh * sc) / 2
  const m = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const mx = Math.floor((x * P + P / 2 - ox) / sc), my = Math.floor((y * P + P / 2 - oy) / sc)
      m[y * w + x] = mx >= 0 && my >= 0 && mx < tone.mw && my < tone.mh && tone.mask[(my * tone.mw + mx) * 4 + 3] > 128 ? 1 : 0
    }
  // 부드러운 가장자리: 상자 흐림 두 번
  const blur = (src, r) => {
    const t = new Float32Array(w * h), o = new Float32Array(w * h)
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x < w + r; x++) { if (x + r < w) s += src[y * w + Math.min(w - 1, x + r)]; if (x - r - 1 >= 0) s -= src[y * w + x - r - 1]; if (x >= 0 && x < w) t[y * w + x] = s / (2 * r + 1) } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h + r; y++) { if (y + r < h) s += t[Math.min(h - 1, y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0 && y < h) o[y * w + x] = s / (2 * r + 1) } }
    return o
  }
  const hand = blur(blur(m, 2), 2)
  const cx = w / 2, cy = h * 0.52, R = Math.min(w, h) * 0.32
  const a = new Float32Array(w * h)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const bg = 0.17 + 0.13 * (1 - y / h) + 0.06 * Math.sin(x / w * 6.28)
      const d = Math.hypot((x - cx) * 0.8, y - cy) / R
      const glow = 0.55 * Math.exp(-d * d * 2.2)
      a[y * w + x] = Math.min(1, Math.max(bg + glow, hand[y * w + x] * 0.82 + glow * 0.4))
    }
  Object.assign(tone, { w, h, a })
}
const T = (gx, gy) => (gx < 0 || gy < 0 || gx >= tone.w || gy >= tone.h ? 0 : tone.a[gy * tone.w + gx])

// 칸마다 다른 1비트 기법. on(gx,gy,t,f) → 0(꺼짐) | 1(점) | 2(밝은 점)
const hi = (v) => (v > 0.7 ? 2 : 1)
const TECH = [
  // 사람 픽셀: 밝은 곳에 사람이 서고, 어두운 곳엔 점 하나
  { name: 'people', on(gx, gy) {
    const cw = 8, ch = 13, bx = Math.floor(gx / cw), by = Math.floor(gy / ch), ix = gx - bx * cw - 1, iy = gy - by * ch - 1
    const v = T(bx * cw + 4, by * ch + 6)
    if (v > 0.32) return ix >= 0 && ix < 5 && iy >= 0 && iy < 10 && PEOPLE[iy][ix] === '#' ? hi(v) : 0
    return v > 0.1 && ix === 2 && iy === 5 ? 1 : 0
  } },
  { name: 'bayer', on: (x, y) => { const v = T(x, y); return v > bayer(x, y) ? hi(v) : 0 } },
  { name: 'halftone', on(x, y) { const c = 6, bx = Math.floor(x / c) * c + 3, by = Math.floor(y / c) * c + 3, v = T(bx, by); return Math.hypot(x - bx + 0.5, y - by + 0.5) < 3.4 * Math.sqrt(v) ? hi(v) : 0 } },
  { name: 'type', on: (x, y) => { const v = T(x, y); return glyphAt(x, y) && v > bayer(x >> 1, y >> 1) * 0.9 ? hi(v) : 0 } },
  { name: 'hlines', on: (x, y) => { const v = T(x, y); return (y % 4) < Math.round(v * 4) ? hi(v) : 0 } },
  { name: 'stipple', anim: true, on: (x, y, f) => { const v = T(x, y); return hash(x, y, f) < v * 0.95 ? hi(v) : 0 } },
  { name: 'plus', on(x, y) { const c = 5, bx = Math.floor(x / c) * c + 2, by = Math.floor(y / c) * c + 2, v = T(bx, by), r = Math.round(v * 2.4); return (x === bx && Math.abs(y - by) <= r) || (y === by && Math.abs(x - bx) <= r) ? (v > 0.08 ? hi(v) : 0) : 0 } },
  { name: 'vlines', on: (x, y) => { const v = T(x, y); return x % 3 === 0 && v > bayer(x, y) * 0.95 ? hi(v) : 0 } },
  { name: 'rings', on(x, y) { const d = Math.hypot(x - tone.w / 2, (y - tone.h * 0.52) * 1.2); const v = T(x, y); return ((d / 4) % 1) < v ? hi(v) : 0 } },
  { name: 'blocks', on(x, y) { const bx = Math.floor(x / 3), by = Math.floor(y / 3), v = T(bx * 3 + 1, by * 3 + 1); return v > bayer(bx, by) ? hi(v) : 0 } },
  { name: 'dashes', on: (x, y) => { const v = T(x, y); return y % 3 === 0 && ((x + y * 2) % 7) < v * 7 ? hi(v) : 0 } },
  { name: 'stars', anim: true, on(x, y, f) { const v = T(x, y), h = hash(x, y); if (h < v * v * 0.35) return hi(v); return h > 0.9985 && hash(x, y, f >> 3) > 0.5 ? 2 : 0 } },
  { name: 'diag', on: (x, y) => { const v = T(x, y); return ((x + y) % 4) < Math.round(v * 4) ? hi(v) : 0 } },
  { name: 'ramp', on(x, y) { const c = 3, bx = Math.floor(x / c), by = Math.floor(y / c), v = T(bx * c + 1, by * c + 1), k = Math.round(v * 9), i = (y % c) * c + (x % c); return [4, 0, 8, 2, 6, 1, 7, 3, 5].indexOf(i) < k ? hi(v) : 0 } },
]

// 글자로 찍는 칸: AI는 결국 숫자 — 0과 1, 아스키 농도, 가중치 행렬. 화면 해상도로 그린다.
const FONT = (px) => `600 ${px}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
const RAMP = ' .,:;i1tfLCG08@'
const TEXT = {
  binary: { anim: true, cell: [8, 12], font: 10, ch(v, x, y, f) { const flip = hash(x, y, f >> 1) > 0.985; return (v > bayer(x, y) * 0.9) !== flip ? '1' : '0' }, alpha: (v) => 0.18 + v * 0.82 },
  ascii: { cell: [7, 11], font: 10, ch: (v) => RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))], alpha: () => 1 },
  weights: { cell: [26, 12], font: 9, ch: (v, x, y) => (v * 0.9 + hash(x, y) * 0.1).toFixed(2), alpha: (v) => 0.22 + v * 0.78 },
}
const ORDER = ['binary', 'bayer', 'weights', 'halftone', 'ascii', 'people', 'stipple', 'type', 'plus', 'hlines', 'binary', 'stars', 'ramp', 'vlines']
const byName = Object.fromEntries(TECH.map((t) => [t.name, t]))
const tiles = [...box.querySelectorAll('canvas[data-art]')].map((el, i) => {
  const name = ORDER[i % ORDER.length]
  return { el, name, text: TEXT[name], tech: byName[name], gx: 0, gy: 0, w: 0, h: 0, cw: 0, ch: 0, on: false }
})
const DPR = Math.min(2, window.devicePixelRatio || 1)

function layout() {
  if (!tone.mask) return
  const M = box.getBoundingClientRect()
  buildTone(M.width, M.height)
  tiles.forEach((t) => {
    const r = t.el.getBoundingClientRect()
    t.gx = Math.round((r.left - M.left) / P); t.gy = Math.round((r.top - M.top) / P)
    t.w = Math.max(1, Math.round(r.width / P)); t.h = Math.max(1, Math.round(r.height / P))
    t.cw = r.width; t.ch = r.height
    if (t.text) { t.el.width = Math.round(r.width * DPR); t.el.height = Math.round(r.height * DPR); t.el.classList.add('dz-text') }
    else { t.el.width = t.w; t.el.height = t.h }
    paint(t, 0)
  })
}

function paintText(t, f) {
  const c = t.el.getContext('2d'), X = t.text
  c.setTransform(DPR, 0, 0, DPR, 0, 0)
  c.fillStyle = PAL.bg; c.fillRect(0, 0, t.cw, t.ch)
  c.font = FONT(X.font); c.textBaseline = 'top'
  const [cw, ch] = X.cell
  const ox = (t.gx * P) % cw, oy = (t.gy * P) % ch // 칸이 달라도 글자 격자가 이어지게
  for (let y = -oy; y < t.ch; y += ch)
    for (let x = -ox; x < t.cw; x += cw) {
      const gxp = Math.floor((t.gx * P + x + cw / 2) / P), gyp = Math.floor((t.gy * P + y + ch / 2) / P)
      const v = T(gxp, gyp), k = X.ch(v, Math.round((t.gx * P + x) / cw), Math.round((t.gy * P + y) / ch), f)
      if (k === ' ') continue
      c.globalAlpha = X.alpha(v)
      c.fillStyle = v > 0.7 ? PAL.hi : PAL.ink
      c.fillText(k, x, y)
    }
  c.globalAlpha = 1
}

function paint(t, f) {
  if (t.text) return paintText(t, f)
  const c = t.el.getContext('2d'), img = c.createImageData(t.w, t.h), d = img.data
  const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
  const B = rgb(PAL.bg), I = rgb(PAL.ink), H = rgb(PAL.hi)
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const v = t.tech.on(t.gx + x, t.gy + y, f), col = v === 2 ? H : v === 1 ? I : B, p = (y * t.w + x) * 4
      d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255
    }
  c.putImageData(img, 0, 0)
}

new ResizeObserver(() => layout()).observe(box)

if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { const t = tiles.find((q) => q.el === e.target); if (t) t.on = e.isIntersecting }))
  tiles.forEach((t) => io.observe(t.el))
  let f = 0, last = 0
  const loop = (now) => {
    if (now - last > 160 && tone.a) { last = now; f++; tiles.forEach((t) => t.on && (t.text || t.tech).anim && paint(t, f)) }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
