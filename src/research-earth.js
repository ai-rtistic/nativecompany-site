// 연구 페이지 첫 그림(지구): 흑백 지구 사진 한 장을 두 색으로 찍는다.
// 규칙은 하나 — 아래는 인쇄처럼 고운 사선 망점, 위로 갈수록 칸이 두 배씩 커져 맨 위는 큰 사각형 몇 개.
// 현실(사진)이 데이터(픽셀)가 되어 가는 장면. 세상을 잇는 지구.
//
// 품질 원칙: ① 칸은 띠마다 격자에 딱 맞춘다(잘린 칸 없음) ② 칸 크기는 단계마다 두 배
// ③ 바다는 비우고 구름만 남기는 강한 대비 ④ 망점은 크게 그린 뒤 줄여서 매끈하게(계단·일렁임 없음)
// ⑤ 바탕은 깊은 파랑(밝은 원색 위의 흰 점은 눈이 따갑다)
const TONES = { deep: '#1f3fc4', brand: '#2b5bff', navy: '#0b1f66', klein: '#1b2fa6' }
const BG = TONES[new URLSearchParams(location.search).get('c')] || TONES.deep
const box = document.querySelector('.rmosaic')
box.classList.add('re')
box.style.background = BG
box.replaceChildren()
const cv = document.createElement('canvas')
cv.setAttribute('role', 'img')
cv.setAttribute('aria-label', '파랑과 흰색 점으로 찍은 지구. 아래는 사진처럼 곱고 위로 갈수록 큰 픽셀로 흩어진다.')
box.appendChild(cv)

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]

// 위에서 아래로: 띠 높이(비율)와 칸 크기(CSS px). 칸은 두 배씩 작아지고, 맨 아래는 사선 망점.
const BANDS = [
  { h: 0.17, cell: 32, k: 0.56 },
  { h: 0.15, cell: 16, k: 0.6 },
  { h: 0.15, cell: 8, k: 0.66 },
  { h: 0.14, cell: 4, k: 0.72 },
  { h: 1, line: 4.5 },
]

const src = { data: null, w: 0, h: 0 }
const img = new Image()
img.onload = () => {
  const c = document.createElement('canvas')
  c.width = src.w = img.naturalWidth; c.height = src.h = img.naturalHeight
  const x = c.getContext('2d'); x.drawImage(img, 0, 0)
  src.data = x.getImageData(0, 0, src.w, src.h).data
  render()
}
img.src = '/research/earth.jpg'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

function render() {
  if (!src.data) return
  const r = box.getBoundingClientRect()
  const S = Math.min(4, (window.devicePixelRatio || 1) * 2) // 크게 그린 뒤 브라우저가 줄이며 매끈하게
  const W = Math.round(r.width * S), H = Math.round(r.height * S)
  if (!W || !H) return
  cv.width = W; cv.height = H
  const sc = Math.max(W / src.w, H / src.h), ox = (W - src.w * sc) / 2, oy = H - src.h * sc // 아래 기준: 지구의 둥근 가장자리가 늘 보이게
  const L = (x, y) => {
    const sx = Math.min(src.w - 1, Math.max(0, Math.floor((x - ox) / sc))), sy = Math.min(src.h - 1, Math.max(0, Math.floor((y - oy) / sc)))
    return smooth(0.22, 0.86, src.data[(sy * src.w + sx) * 4] / 255) // 바다는 비우고 구름만
  }
  // 띠 경계를 칸 크기의 배수에 맞춘다
  const rows = []
  let y0 = 0
  for (const B of BANDS) {
    if (B.line) { rows.push({ ...B, y0, y1: H }); break }
    const c = B.cell * S
    const y1 = Math.min(H, y0 + Math.max(1, Math.round((B.h * H) / c)) * c)
    rows.push({ ...B, y0, y1, c })
    y0 = y1
  }
  const out = new ImageData(W, H), d = out.data
  const bg = hex(BG)
  for (let i = 0; i < d.length; i += 4) { d[i] = bg[0]; d[i + 1] = bg[1]; d[i + 2] = bg[2]; d[i + 3] = 255 }
  const dot = (x, y) => { const p = (y * W + x) * 4; d[p] = d[p + 1] = d[p + 2] = 255 }
  for (const R of rows) {
    if (R.line) {
      const per = R.line * S
      for (let y = R.y0; y < R.y1; y++)
        for (let x = 0; x < W; x++) {
          const t = ((x + y) % per) / per, v = L(x, y)
          if (Math.abs(t - 0.5) * 2 < v * 0.95) dot(x, y)
        }
      continue
    }
    const c = R.c, m = Math.round((c * (1 - R.k)) / 2)
    for (let cy = R.y0; cy + c <= R.y1; cy += c)
      for (let cx = 0; cx + c <= W; cx += c) {
        const v = L(cx + c / 2, cy + c / 2)
        if (v <= 0.08 + bayer(cx / c, cy / c) * 0.84) continue
        for (let y = cy + m; y < cy + c - m; y++) for (let x = cx + m; x < cx + c - m; x++) dot(x, y)
      }
  }
  cv.getContext('2d').putImageData(out, 0, 0)
}

let tm
new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(render, 150) }).observe(box)
