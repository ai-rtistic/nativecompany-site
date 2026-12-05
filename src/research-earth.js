// 연구 페이지 첫 그림(지구): 흑백 지구 사진 한 장을 파랑·흰색 두 색으로 찍는다.
// 규칙은 하나 — 아래는 사진처럼 고운 사선 망점, 위로 갈수록 점이 커지고 듬성듬성해져 맨 위는 큰 사각형 몇 개.
// 현실(사진)이 데이터(픽셀)가 되어 가는 장면. 세상을 잇는 지구.
const BLUE = [43, 91, 255]
const WHITE = [255, 255, 255]
const box = document.querySelector('.rmosaic')
box.classList.add('re')
box.replaceChildren()
const cv = document.createElement('canvas')
cv.setAttribute('role', 'img')
cv.setAttribute('aria-label', '파랑과 흰색 점으로 찍은 지구. 아래는 사진처럼 곱고 위로 갈수록 큰 픽셀로 흩어진다.')
box.appendChild(cv)

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]

// 위(0)에서 아래(1)로: 띠마다 칸 크기(CSS px)와 찍는 방식. 아래로 갈수록 해상도가 높다.
const BANDS = [
  { to: 0.17, cell: 22, mode: 'sq', k: 0.6 },
  { to: 0.31, cell: 12, mode: 'sq', k: 0.66 },
  { to: 0.45, cell: 7, mode: 'sq', k: 0.72 },
  { to: 0.58, cell: 4, mode: 'dither' },
  { to: 0.71, cell: 2.5, mode: 'dither' },
  { to: 1.01, cell: 3.2, mode: 'line' },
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

function render() {
  if (!src.data) return
  const r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1)
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr)
  if (!W || !H) return
  cv.width = W; cv.height = H
  // 사진을 칸에 꽉 차게(cover) 맞추는 좌표
  const sc = Math.max(W / src.w, H / src.h), ox = (W - src.w * sc) / 2, oy = (H - src.h * sc) / 2
  const L = (x, y) => {
    const sx = Math.min(src.w - 1, Math.max(0, Math.floor((x - ox) / sc))), sy = Math.min(src.h - 1, Math.max(0, Math.floor((y - oy) / sc)))
    const v = src.data[(sy * src.w + sx) * 4] / 255
    return Math.min(1, Math.max(0, (v - 0.08) * 1.25)) ** 1.1 // 우주는 깔끔하게 비우고, 구름은 살린다
  }
  const out = new ImageData(W, H), d = out.data
  let b = 0
  for (let y = 0; y < H; y++) {
    const fy = y / H
    while (fy > BANDS[b].to) b++
    const B = BANDS[b], c = B.cell * dpr
    for (let x = 0; x < W; x++) {
      let on = false
      if (B.mode === 'line') {
        const per = c, t = ((x + y) % per) / per
        on = t < L(x, y) * 0.92
      } else {
        const ix = Math.floor(x / c), iy = Math.floor(y / c)
        const v = L((ix + 0.5) * c, (iy + 0.5) * c)
        const th = B.mode === 'sq' ? 0.42 + bayer(ix, iy) * 0.58 : bayer(ix, iy) // 거친 띠일수록 가장 밝은 곳만 남긴다
        if (v > th) {
          if (B.mode === 'dither') on = true
          else { const m = (c * (1 - B.k)) / 2, lx = x - ix * c, ly = y - iy * c; on = lx >= m && lx < c - m && ly >= m && ly < c - m }
        }
      }
      const col = on ? WHITE : BLUE, p = (y * W + x) * 4
      d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255
    }
  }
  cv.getContext('2d').putImageData(out, 0, 0)
}

let tm
new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(render, 120) }).observe(box)
