// 연구 페이지 첫 그림: AI 연구의 기본 개념 다섯 개를 움직이는 그림으로.
// 그림체는 하나 — 파랑 계열 바탕 + 선·점 하나. 화면에 보일 때만 움직이고, 움직임 줄이기면 멈춘 한 장면만 그린다.
const BLUE = '#2b5bff'
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

// 같은 그림이 매번 같게 나오도록 씨앗 있는 난수
const seeded = (seed) => {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const hash = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
}
const rr = (c, x, y, w, h, r) => {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

const scenes = {
  // 에이전트: 각자 움직이다 가까워지면 이어진다 — 관계
  agents: {
    init(w, h) {
      const r = seeded(7)
      const n = Math.max(14, Math.min(34, Math.round((w * h) / 7000)))
      return {
        pts: Array.from({ length: n }, (_, i) => ({
          x: r() * w,
          y: r() * (h - 48),
          a: r() * Math.PI * 2,
          v: 8 + r() * 12,
          lead: i % 7 === 0,
        })),
      }
    },
    draw(c, w, h, t, dt, s) {
      const d = Math.min(w, h) * 0.3
      for (const p of s.pts) {
        p.a += (hash(p.x + t) - 0.5) * 0.6 * dt
        p.x += Math.cos(p.a) * p.v * dt
        p.y += Math.sin(p.a) * p.v * dt
        if (p.x < 8 || p.x > w - 8) p.a = Math.PI - p.a
        if (p.y < 8 || p.y > h - 40) p.a = -p.a
        p.x = Math.max(8, Math.min(w - 8, p.x))
        p.y = Math.max(8, Math.min(h - 40, p.y))
      }
      c.lineWidth = 1
      for (let i = 0; i < s.pts.length; i++)
        for (let j = i + 1; j < s.pts.length; j++) {
          const a = s.pts[i], b = s.pts[j]
          const k = Math.hypot(a.x - b.x, a.y - b.y)
          if (k < d) {
            c.strokeStyle = `rgba(255,255,255,${(1 - k / d) * 0.55})`
            c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke()
          }
        }
      for (const p of s.pts) {
        c.fillStyle = p.lead ? '#fff' : 'rgba(255,255,255,.75)'
        c.beginPath(); c.arc(p.x, p.y, p.lead ? 4 : 2.4, 0, Math.PI * 2); c.fill()
      }
    },
  },

  // 신경망: 층을 지나며 신호가 전해진다 — 학습
  network: {
    init(w, h) {
      const L = [3, 5, 5, 3]
      const px = w * 0.14, py = h * 0.16
      const nodes = L.map((m, i) =>
        Array.from({ length: m }, (_, j) => ({ x: px + (i * (w - 2 * px)) / (L.length - 1), y: py + ((j + 0.5) * (h - 2 * py)) / m })),
      )
      return { nodes }
    },
    draw(c, w, h, t, dt, s) {
      const N = s.nodes
      const cyc = Math.floor(t / 2.2), ph = (t / 2.2) % 1
      const path = N.map((layer, i) => Math.floor(hash(cyc * 31 + i * 7) * layer.length))
      c.lineWidth = 1
      c.strokeStyle = rgba('#0b0b0c', 0.12)
      for (let i = 0; i < N.length - 1; i++)
        for (const a of N[i]) for (const b of N[i + 1]) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke() }
      const seg = ph * (N.length - 1)
      c.strokeStyle = BLUE
      c.lineWidth = 2
      for (let i = 0; i < N.length - 1; i++) {
        const f = Math.max(0, Math.min(1, seg - i))
        if (!f) continue
        const a = N[i][path[i]], b = N[i + 1][path[i + 1]]
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); c.stroke()
      }
      N.forEach((layer, i) =>
        layer.forEach((p, j) => {
          const on = path[i] === j && seg >= i
          c.fillStyle = on ? BLUE : '#fff'
          c.strokeStyle = on ? BLUE : rgba('#0b0b0c', 0.25)
          c.lineWidth = 1.2
          c.beginPath(); c.arc(p.x, p.y, on ? 5 : 4, 0, Math.PI * 2); c.fill(); c.stroke()
        }),
      )
    },
  },

  // 어텐션: 한 단어가 다른 단어들에 얼마나 주목하는지 — 이해
  attention: {
    init() { return {} },
    draw(c, w, h, t) {
      const n = 6, px = w * 0.12
      const gap = (w - 2 * px) / (n - 1)
      const y1 = h * 0.26, y2 = h * 0.7, tw = Math.min(30, gap * 0.62), th = 9
      const q = Math.floor(t / 1.8) % n
      const ease = Math.min(1, ((t / 1.8) % 1) * 3)
      const raw = Array.from({ length: n }, (_, j) => Math.exp(hash(q * 13 + j * 3) * 3.2))
      const sum = raw.reduce((a, b) => a + b, 0)
      const wt = raw.map((v) => v / sum)
      const qx = px + q * gap
      for (let j = 0; j < n; j++) {
        const x = px + j * gap
        c.strokeStyle = `rgba(255,255,255,${(0.15 + wt[j] * 2.2) * ease})`
        c.lineWidth = 0.8 + wt[j] * 9 * ease
        c.beginPath(); c.moveTo(qx, y1 + th); c.bezierCurveTo(qx, (y1 + y2) / 2, x, (y1 + y2) / 2, x, y2); c.stroke()
      }
      for (let j = 0; j < n; j++) {
        const x = px + j * gap - tw / 2
        c.fillStyle = j === q ? '#fff' : 'rgba(255,255,255,.35)'
        rr(c, x, y1, tw, th, 3)
        c.fillStyle = `rgba(255,255,255,${0.3 + Math.min(0.7, wt[j] * 2.5 * ease)})`
        rr(c, x, y2, tw, th, 3)
      }
    },
  },

  // 기억: 쌓이는 기억 가운데 지금 필요한 것을 꺼낸다 — 기억
  memory: {
    init() { return {} },
    draw(c, w, h, t) {
      const rowH = 13, px = w * 0.14
      const off = t * 9
      const first = Math.floor(off / rowH)
      const cyc = Math.floor(t / 3), ph = (t / 3) % 1
      const glow = Math.sin(Math.min(1, ph * 1.4) * Math.PI)
      const bottom = h - 40
      for (let i = -1; i < bottom / rowH + 1; i++) {
        const k = first + i
        const y = i * rowH - (off % rowH) + 6
        if (y > bottom) continue
        const len = (0.3 + hash(k) * 0.65) * (w - 2 * px)
        const recent = Math.max(0, Math.min(1, y / bottom))
        const pick = hash(k * 7 + cyc * 131) < 0.12
        c.fillStyle = pick ? rgba(BLUE, 0.35 + 0.65 * glow) : `rgba(255,255,255,${0.08 + recent * 0.32})`
        rr(c, px, y, len, 4, 2)
      }
    },
  },

  // 생성: 커서가 다음 글자를 하나씩 쓴다 — 생성
  generate: {
    init(w, h) {
      const px = w * 0.1, lh = 20
      const r = seeded(11)
      const words = []
      let x = px, y = h * 0.2
      while (y < h - 34) {
        const ww = 10 + r() * 38
        if (x + ww > w - px) { x = px; y += lh; continue }
        words.push({ x, y, w: ww })
        x += ww + 7
      }
      return { words }
    },
    draw(c, w, h, t, dt, s) {
      const total = s.words.length
      const n = Math.floor((t * 5) % (total + 12))
      c.fillStyle = 'rgba(11,11,12,.16)'
      const shown = Math.min(n, total)
      for (let i = 0; i < shown; i++) { const q = s.words[i]; rr(c, q.x, q.y, q.w, 8, 3) }
      const last = s.words[Math.max(0, shown - 1)]
      const cx = shown ? last.x + last.w + 5 : s.words[0].x
      const cy = shown ? last.y - 3 : s.words[0].y - 3
      if (Math.floor(t / 0.6) % 2 === 0 || n < total) { c.fillStyle = BLUE; rr(c, cx, cy, 8, 14, 1.5) }
    },
  },
}

const items = [...document.querySelectorAll('canvas[data-art]')].map((el) => ({ el, scene: scenes[el.dataset.art], on: false, w: 0, h: 0, s: null }))
const dpr = Math.min(2, window.devicePixelRatio || 1)

function fit(it) {
  const r = it.el.getBoundingClientRect()
  it.w = r.width; it.h = r.height
  it.el.width = Math.round(r.width * dpr); it.el.height = Math.round(r.height * dpr)
  it.s = it.scene.init(it.w, it.h)
}
function paint(it, t, dt) {
  const c = it.el.getContext('2d')
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, it.w, it.h)
  it.scene.draw(c, it.w, it.h, t, dt, it.s)
}

const ro = new ResizeObserver((es) => es.forEach((e) => { const it = items.find((i) => i.el === e.target); fit(it); paint(it, 4, 0) }))
items.forEach((it) => { fit(it); paint(it, 4, 0); ro.observe(it.el) })

if (!reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { items.find((i) => i.el === e.target).on = e.isIntersecting }))
  items.forEach((it) => io.observe(it.el))
  let t0 = performance.now(), prev = t0
  const loop = (now) => {
    const t = (now - t0) / 1000 + 4, dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    for (const it of items) if (it.on) paint(it, t, dt)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
