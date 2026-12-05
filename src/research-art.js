// 연구 페이지 첫 그림: 파랑과 흰색 두 색만 쓰는 1비트 픽셀 모자이크.
// 칸마다 AI 연구의 한 장면을 픽셀로(관계를 맺는 사람들, 디더링, 노이즈가 가라앉는 확산, 비트맵 글자 ...).
// 캔버스는 '논리 픽셀' 크기로 그리고 CSS가 계단 그대로 키운다(image-rendering: pixelated).
// 화면에 보일 때만 움직이고, 움직임 줄이기면 멈춘 한 장면만.
const BLUE = '#2b5bff'
const WHITE = '#ffffff'
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

const seeded = (seed) => {
  let s = seed % 2147483647 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]

// 사람 픽셀(5x10) 두 가지
const PEOPLE = [
  ['.###.', '.###.', '..#..', '#####', '#####', '#####', '.###.', '.#.#.', '.#.#.', '.#.#.'],
  ['.###.', '.###.', '..#..', '.###.', '#####', '#####', '#####', '.###.', '.#.#.', '.#.#.'],
]
// 5x7 글자: native
const GLYPH = {
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  t: ['.#...', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.'],
  i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'],
}

function painter(c) {
  const dot = (x, y) => c.fillRect(x | 0, y | 0, 1, 1)
  const sprite = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && dot(x + i, y + j)))
  const line = (x0, y0, x1, y1, gap = 0) => {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
    let e = dx + dy, k = 0
    for (;;) {
      if (!gap || k % gap) dot(x0, y0)
      k++
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * e
      if (e2 >= dy) { e += dy; x0 += sx }
      if (e2 <= dx) { e += dx; y0 += sy }
    }
  }
  const word = (w, x, y) => [...w].forEach((ch, i) => sprite(GLYPH[ch], x + i * 6, y))
  return { dot, sprite, line, word }
}

// 칸마다: bg(바탕색), px(논리 픽셀 하나의 CSS 크기), anim(움직이는지), init, draw
const scenes = {
  // 에이전트: 사람들이 하나씩 관계를 맺는다
  people: {
    bg: BLUE, px: 3, anim: true,
    init(w, h) {
      const r = seeded(5), pts = []
      for (let tries = 0; pts.length < Math.round((w * h) / 520) && tries < 3000; tries++) {
        const p = { x: 3 + r() * (w - 10), y: 3 + r() * (h - 14), v: r() < 0.5 ? 0 : 1 }
        if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 14)) pts.push(p)
      }
      const edges = []
      pts.forEach((p, i) => {
        const near = pts.map((q, j) => [Math.hypot(q.x - p.x, q.y - p.y), j]).sort((a, b) => a[0] - b[0])
        near.slice(1, 3 + (r() < 0.3 ? 2 : 0)).forEach(([, j]) => j > i && edges.push([i, j]))
        if (r() < 0.25) edges.push([i, (r() * pts.length) | 0])
      })
      return { pts, edges: edges.sort(() => r() - 0.5) }
    },
    draw(c, w, h, t, s, P) {
      c.fillStyle = WHITE
      const n = reduce ? s.edges.length : Math.floor(t * 4) % (s.edges.length + 24)
      s.edges.slice(0, n).forEach(([i, j]) => { const a = s.pts[i], b = s.pts[j]; P.line(a.x + 2, a.y + 4, b.x + 2, b.y + 4, 5) })
      c.fillStyle = BLUE
      s.pts.forEach((p) => c.fillRect(p.x - 1, p.y - 1, 7, 12))
      c.fillStyle = WHITE
      s.pts.forEach((p) => P.sprite(PEOPLE[p.v], p.x, p.y))
    },
  },
  // 디더링: 빛이 대각선으로 번진다 (어텐션)
  dither: {
    bg: BLUE, px: 4, anim: true,
    init() { return {} },
    draw(c, w, h, t) {
      c.fillStyle = WHITE
      const ph = reduce ? 0 : Math.sin(t * 0.4) * 0.08
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const d = (x / w + (1 - y / h)) / 2
          const v = Math.max(0, 1 - Math.abs(d - 0.62 - ph) * 3.2) ** 1.6
          if (v > bayer(x, y)) c.fillRect(x, y, 1, 1)
        }
    },
  },
  // 확산: 노이즈가 가라앉아 원이 된다
  diffusion: {
    bg: BLUE, px: 4, anim: true,
    init() { return {} },
    draw(c, w, h, t) {
      c.fillStyle = WHITE
      const r = seeded(1 + (reduce ? 0 : Math.floor(t * 8)))
      const cx = w * 0.72, cy = h / 2, R = h * 0.3
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const k = Math.min(1, x / (w * 0.6))
          const inside = Math.hypot(x - cx, y - cy) < R ? 1 : 0
          if (r() < 0.5 * (1 - k) + inside * k * k) c.fillRect(x, y, 1, 1)
        }
    },
  },
  // 글자: native 비트맵 줄, 몇 줄은 뒤집혀 있다
  type: {
    bg: BLUE, px: 3, anim: true,
    init() { return {} },
    draw(c, w, h, t, s, P) {
      const shift = reduce ? 0 : Math.floor(t * 3)
      for (let row = 0, y = 2; y < h; row++, y += 10) {
        const inv = (row * 7 + shift) % 5 === 0
        if (inv) { c.fillStyle = WHITE; c.fillRect(0, y - 1, w, 9); c.fillStyle = BLUE } else c.fillStyle = WHITE
        const off = -((row * 13 + (row % 2 ? shift : 0)) % 36)
        for (let x = off; x < w; x += 38) P.word('native', x, y)
      }
    },
  },
  // 큰 글자 하나: 'n'을 크게 잘라 낸 것
  glyph: {
    bg: WHITE, px: 10, anim: false,
    init() { return {} },
    draw(c, w, h, t, s, P) { c.fillStyle = BLUE; P.sprite(GLYPH.n, Math.round(w / 2 - 2.5), Math.round(h / 2 - 4)) },
  },
  // 합성곱: 작아지며 물러나는 사각형
  conv: {
    bg: WHITE, px: 3, anim: false,
    init() { return {} },
    draw(c, w, h) {
      c.fillStyle = BLUE
      let x = w * 0.12, y = h * 0.2, s = Math.min(w, h) * 0.55
      for (let i = 0; i < 6; i++) {
        c.fillRect(x | 0, y | 0, s | 0, 1); c.fillRect(x | 0, (y + s) | 0, s | 0, 1)
        c.fillRect(x | 0, y | 0, 1, s | 0); c.fillRect((x + s) | 0, y | 0, 1, (s + 1) | 0)
        x += s * 0.62; y += s * 0.18; s *= 0.62
      }
      c.fillRect((w * 0.12 + 3) | 0, (h * 0.2 + 3) | 0, 4, 4)
    },
  },
  // 순환: 세로 점 기둥을 따라 내려가는 맥박
  pulse: {
    bg: BLUE, px: 4, anim: true,
    init() { return {} },
    draw(c, w, h, t) {
      c.fillStyle = WHITE
      const cx = (w / 2) | 0, head = reduce ? h * 0.5 : ((t * 10) % (h + 20)) - 10
      for (let y = 1; y < h; y += 2) {
        c.fillRect(cx, y, 1, 1)
        const d = Math.abs(y - head)
        if (d < 6) for (let k = 1; k <= 3 - (d >> 1); k++) { c.fillRect(cx - k * 2, y, 1, 1); c.fillRect(cx + k * 2, y, 1, 1) }
      }
    },
  },
  // 전문가 혼합: 한 점에서 갈라지는 선
  fan: {
    bg: WHITE, px: 3, anim: false,
    init() { return {} },
    draw(c, w, h, t, s, P) {
      c.fillStyle = BLUE
      const x0 = w * 0.15, y0 = h / 2
      for (let i = 0; i < 7; i++) { const y = h * (0.15 + i * 0.7 / 6); P.line(x0, y0, w * 0.85, y, i === 2 || i === 5 ? 0 : 3); c.fillRect((w * 0.85) | 0, (y - 1) | 0, 3, 3) }
      c.fillRect((x0 - 1) | 0, (y0 - 1) | 0, 3, 3)
    },
  },
  // 임베딩 공간: 몇 무리로 모인 점
  clusters: {
    bg: BLUE, px: 3, anim: true,
    init(w, h) {
      const r = seeded(9), pts = []
      const C = [[0.25, 0.35], [0.6, 0.65], [0.8, 0.25]]
      C.forEach(([cx, cy]) => { for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = (r() + r() + r()) / 3 * 0.22 * Math.min(w, h); pts.push({ x: cx * w + Math.cos(a) * d * 1.4, y: cy * h + Math.sin(a) * d, ph: r() * 6 }) } })
      return { pts }
    },
    draw(c, w, h, t, s) {
      c.fillStyle = WHITE
      s.pts.forEach((p) => { if (reduce || Math.sin(t * 2 + p.ph) > -0.6) c.fillRect(p.x | 0, p.y | 0, 1, 1) })
    },
  },
  // 인코더·디코더: 좁아졌다 넓어지는 막대
  hourglass: {
    bg: BLUE, px: 4, anim: false,
    init() { return {} },
    draw(c, w, h) {
      c.fillStyle = WHITE
      const n = 9
      for (let i = 0; i < n; i++) {
        const k = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)
        const bh = Math.max(2, h * (0.15 + 0.6 * k))
        c.fillRect((w * (0.14 + i * 0.72 / (n - 1))) | 0, ((h - bh) / 2) | 0, 1, bh | 0)
      }
    },
  },
  // 그래프: 작은 점과 선
  graph: {
    bg: WHITE, px: 3, anim: false,
    init(w, h) { const r = seeded(21); return { p: Array.from({ length: 9 }, () => [w * (0.15 + r() * 0.7), h * (0.15 + r() * 0.7)]) } },
    draw(c, w, h, t, s, P) {
      c.fillStyle = BLUE
      s.p.forEach((a, i) => s.p.forEach((b, j) => j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < Math.min(w, h) * 0.45 && P.line(a[0], a[1], b[0], b[1], 2)))
      s.p.forEach(([x, y]) => c.fillRect((x - 1) | 0, (y - 1) | 0, 3, 3))
    },
  },
  // 강화학습: 픽셀 고리 위를 도는 점
  ring: {
    bg: BLUE, px: 3, anim: true,
    init() { return {} },
    draw(c, w, h, t) {
      c.fillStyle = WHITE
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.3
      for (let a = 0; a < 6.283; a += 0.05) c.fillRect((cx + Math.cos(a) * R) | 0, (cy + Math.sin(a) * R) | 0, 1, 1)
      const a = reduce ? 0.6 : t * 1.2
      c.fillRect((cx + Math.cos(a) * R - 1) | 0, (cy + Math.sin(a) * R - 1) | 0, 3, 3)
    },
  },
  // 줄무늬: 밀도가 다른 가로 띠 (게이트)
  bands: {
    bg: BLUE, px: 4, anim: false,
    init() { return {} },
    draw(c, w, h) {
      c.fillStyle = WHITE
      for (let y = 0; y < h; y++) { const v = (Math.sin(y * 0.45) + 1) / 2 * 0.8; for (let x = 0; x < w; x++) if (v > bayer(x, y)) c.fillRect(x, y, 1, 1) }
    },
  },
}

const items = [...document.querySelectorAll('canvas[data-art]')].map((el) => ({ el, sc: scenes[el.dataset.art], s: null, w: 0, h: 0, on: false, edge: null }))

// 숨은 그림: 모자이크 전체에 두 손(미켈란젤로 '아담의 창조' 구도)이 지나간다.
// 칸은 제각각이지만 손 실루엣 안쪽의 픽셀만 색을 뒤집는다(파랑<->흰색). 가까이선 무늬, 멀리서 보면 두 손이 보인다.
const mask = { data: null, w: 0, h: 0 }
const mimg = new Image()
mimg.onload = () => {
  const cv = document.createElement('canvas')
  cv.width = mask.w = mimg.naturalWidth; cv.height = mask.h = mimg.naturalHeight
  const c = cv.getContext('2d'); c.drawImage(mimg, 0, 0)
  mask.data = c.getImageData(0, 0, mask.w, mask.h).data
  items.forEach((it) => { edges(it); paint(it, 6) })
}
mimg.src = '/research/hands.png'

function edges(it) {
  it.edge = null
  if (!mask.data) return
  const M = it.el.parentElement.getBoundingClientRect(), r = it.el.getBoundingClientRect()
  const sc = (M.width / mask.w) * 1.2 // 너비 기준(팔 끝만 조금 잘림) — 가로·세로 화면 모두 두 손이 다 보이게
  const ox = (M.width - mask.w * sc) / 2, oy = (M.height - mask.h * sc) / 2
  const cw = r.width / it.w, ch = r.height / it.h, tx = r.left - M.left, ty = r.top - M.top
  const inside = (i, j) => {
    const mx = Math.floor((tx + (i + 0.5) * cw - ox) / sc), my = Math.floor((ty + (j + 0.5) * ch - oy) / sc)
    return mx >= 0 && my >= 0 && mx < mask.w && my < mask.h && mask.data[(my * mask.w + mx) * 4 + 3] > 128
  }
  const out = []
  for (let j = 0; j < it.h; j++)
    for (let i = 0; i < it.w; i++)
      if (inside(i, j)) out.push(j * it.w + i)
  it.edge = out
}

function fit(it) {
  const r = it.el.getBoundingClientRect()
  it.w = Math.max(8, Math.round(r.width / it.sc.px))
  it.h = Math.max(8, Math.round(r.height / it.sc.px))
  it.el.width = it.w; it.el.height = it.h
  it.s = it.sc.init(it.w, it.h)
  edges(it)
}
function paint(it, t) {
  const c = it.el.getContext('2d')
  c.fillStyle = it.sc.bg
  c.fillRect(0, 0, it.w, it.h)
  it.sc.draw(c, it.w, it.h, t, it.s, painter(c))
  if (it.edge && it.edge.length) {
    const img = c.getImageData(0, 0, it.w, it.h), d = img.data
    for (const k of it.edge) {
      const p = k * 4, blue = d[p] < 128 // 흰색은 R이 255, 파랑은 R이 43
      d[p] = blue ? 255 : 43; d[p + 1] = blue ? 255 : 91; d[p + 2] = 255; d[p + 3] = 255
    }
    c.putImageData(img, 0, 0)
  }
}

const ro = new ResizeObserver((es) => es.forEach((e) => { const it = items.find((i) => i.el === e.target); fit(it); paint(it, 6) }))
items.forEach((it) => { fit(it); paint(it, 6); ro.observe(it.el) })

if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { items.find((i) => i.el === e.target).on = e.isIntersecting }))
  items.forEach((it) => io.observe(it.el))
  const t0 = performance.now()
  let last = 0
  const loop = (now) => {
    if (now - last > 80) { // 픽셀 그림이라 12fps면 충분하다
      last = now
      const t = (now - t0) / 1000 + 6
      for (const it of items) if (it.on && it.sc.anim) paint(it, t)
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
