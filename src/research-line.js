// 연구 페이지 첫 그림(선 버전): 칸마다 다른 그라데이션 바탕 + 칸 경계를 넘어 이어지는 두 손 윤곽선.
// 같은 선이 칸마다 옷을 갈아입는다(구슬, 속 빈 구슬, 리본, 실, 점선, 빛, 굵은 관).
// 가까이선 추상화 조각, 멀리서 보면 끊긴 선이 이어져 두 손이 보인다(게슈탈트의 연속성).
import { HANDS } from './research-hands.js'

const box = document.querySelector('.rmosaic')
const NS = 'http://www.w3.org/2000/svg'

// 바탕: 파랑 한 가족의 중간 톤(밝기를 비슷하게 맞춘다)
const BG = [
  'linear-gradient(90deg,#3f63ff 0%,#5d7dff 38%,#c9d5ff 74%,#eef2ff 100%)',
  'repeating-linear-gradient(90deg,rgba(255,255,255,.16) 0 2px,transparent 2px 7px),linear-gradient(180deg,#7d97ff,#5b7fff)',
  'linear-gradient(90deg,#5b7fff 0%,#9fb3ff 45%,#dfe6ff 70%,#7d97ff 100%)',
  'linear-gradient(180deg,#e9eeff 0%,#a9bbff 55%,#6f8cff 100%)',
  'radial-gradient(120% 100% at 30% 110%,#2b5bff,#8fa8ff 58%,#e9eeff)',
  'linear-gradient(90deg,#9aa9cf 0%,#d7deef 48%,#a8b6dd 100%)',
  'linear-gradient(180deg,#2b5bff 0%,#6f8cff 60%,#cfd9ff 100%)',
  'linear-gradient(90deg,#f4f5f7,#c9d5ff 70%,#9fb3ff)',
  'repeating-linear-gradient(90deg,rgba(11,20,64,.10) 0 1px,transparent 1px 5px),linear-gradient(90deg,#c9d5ff,#8fa8ff 60%,#5b7fff)',
  'linear-gradient(180deg,#6f86c9 0%,#4a64c8 100%)',
  'linear-gradient(90deg,#dfe6ff 0%,#aebfff 40%,#5d7dff 100%)',
  'radial-gradient(90% 80% at 70% 20%,#eef2ff,#9fb3ff 55%,#4a6bff)',
  'linear-gradient(180deg,#a8b6dd,#e3e8f5)',
  'linear-gradient(90deg,#4a6bff 0%,#2b5bff 50%,#7d97ff 100%)',
]

// 선의 옷: 레이어 여러 겹(stroke, 굵기, 점선, 끝 모양, 투명도, 빛)
const STYLE = [
  [{ c: '#ffffff', w: 6, dash: '0 11', cap: 'round' }],
  [{ c: '#ffffff', w: 7, dash: '0 13', cap: 'round' }, { c: '#7d97ff', w: 3.5, dash: '0 13', cap: 'round' }],
  [{ c: 'rgba(255,255,255,.35)', w: 20 }, { c: '#ffffff', w: 1.2 }],
  [{ c: '#0b1440', w: 1.4 }],
  [{ c: '#ffffff', w: 3, glow: true }],
  [{ c: '#2b5bff', w: 6, dash: '0 12', cap: 'round' }],
  [{ c: '#ffffff', w: 2, dash: '7 6' }],
  [{ c: '#2b5bff', w: 11, cap: 'round' }, { c: '#ffffff', w: 4, dash: '0 22', cap: 'round' }],
  [{ c: '#0b1440', w: 1.2 }, { c: '#ffffff', w: 5, dash: '0 30', cap: 'round' }],
  [{ c: '#ffffff', w: 6, dash: '2 2' }],
  [{ c: 'rgba(43,91,255,.45)', w: 16 }, { c: '#2b5bff', w: 1.4 }],
  [{ c: '#ffffff', w: 2.4 }],
  [{ c: '#2b5bff', w: 3, glow: true }],
  [{ c: '#ffffff', w: 8, dash: '0 16', cap: 'round' }],
]

function build() {
  const tiles = [...box.children].filter((el) => el.matches('[class^="m-"]'))
  // 캔버스 대신 바탕 칸으로 바꾼다
  tiles.forEach((el, i) => {
    const d = document.createElement('div')
    d.className = el.className + ' lt'
    d.style.background = BG[i % BG.length]
    el.replaceWith(d)
  })
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', 'lt-lines')
  svg.setAttribute('aria-hidden', 'true')
  box.appendChild(svg)
  const draw = () => {
    const M = box.getBoundingClientRect()
    const sc = (M.width / HANDS.w) * 1.45, tx = (M.width - HANDS.w * sc) / 2, ty = (M.height - HANDS.h * sc) / 2
    svg.setAttribute('viewBox', `0 0 ${M.width} ${M.height}`)
    let html = `<defs><filter id="ltg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    const cells = [...box.querySelectorAll('.lt')].map((el, i) => {
      const r = el.getBoundingClientRect()
      return { i, x: r.left - M.left, y: r.top - M.top, w: r.width, h: r.height, show: r.width > 0 }
    })
    cells.forEach((c) => { html += `<clipPath id="ltc${c.i}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}"/></clipPath>` })
    html += '</defs>'
    const d = HANDS.paths.join(' ')
    cells.filter((c) => c.show).forEach((c) => {
      html += `<g clip-path="url(#ltc${c.i})"><g transform="translate(${tx} ${ty}) scale(${sc})">`
      for (const L of STYLE[c.i % STYLE.length])
        html += `<path d="${d}" fill="none" stroke="${L.c}" stroke-width="${L.w}" vector-effect="non-scaling-stroke"${L.dash ? ` stroke-dasharray="${L.dash}"` : ''} stroke-linecap="${L.cap || 'butt'}" stroke-linejoin="round"${L.glow ? ' filter="url(#ltg)"' : ''}/>`
      html += '</g></g>'
    })
    // 손이 지나가지 않는 칸에도 작은 모티프 하나씩(칸 안 좌표)
    const deco = {
      t3: (c) => [0.3, 0.5, 0.7].map((k) => `<circle cx="${c.x + c.w * 0.22}" cy="${c.y + c.h * k}" r="5" fill="#fff" filter="url(#ltg)"/>`).join(''),
      s4: (c) => `<path d="M${c.x + c.w * 0.6} ${c.y} C ${c.x + c.w * 0.3} ${c.y + c.h * 0.35}, ${c.x + c.w * 0.85} ${c.y + c.h * 0.6}, ${c.x + c.w * 0.45} ${c.y + c.h}" fill="none" stroke="#2b5bff" stroke-width="3"/>`,
      s6: (c) => Array.from({ length: 12 }, (_, k) => `<circle cx="${c.x + c.w * (0.15 + (k % 4) * 0.23)}" cy="${c.y + c.h * (0.25 + Math.floor(k / 4) * 0.25)}" r="1.6" fill="#fff"/>`).join(''),
      t6: (c) => `<path d="M${c.x - c.w * 0.1} ${c.y + c.h} A ${c.w * 0.9} ${c.w * 0.9} 0 0 1 ${c.x + c.w * 0.95} ${c.y - 2}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="0 13" stroke-linecap="round"/><path d="M${c.x - c.w * 0.1} ${c.y + c.h} A ${c.w * 0.9} ${c.w * 0.9} 0 0 1 ${c.x + c.w * 0.95} ${c.y - 2}" fill="none" stroke="#9fb3ff" stroke-width="3.5" stroke-dasharray="0 13" stroke-linecap="round"/>`,
      t8: (c) => `<path d="M${c.x + c.w * 0.5} ${c.y} c 14 ${c.h * 0.15} -14 ${c.h * 0.3} 0 ${c.h * 0.45} s 14 ${c.h * 0.3} 0 ${c.h * 0.55}" fill="none" stroke="#0b1440" stroke-width="1.4"/>`,
      s5: (c) => [0.25, 0.45, 0.65].map((k) => `<circle cx="${c.x + c.w * 0.5}" cy="${c.y + c.h * k}" r="3" fill="#fff"/>`).join(''),
      t5: (c) => Array.from({ length: 6 }, (_, k) => `<circle cx="${c.x + c.w * (0.08 + k * 0.03)}" cy="${c.y + c.h * (0.2 + k * 0.12)}" r="2" fill="#fff"/>`).join(''),
    }
    let extra = ''
    box.querySelectorAll('.lt').forEach((el, i) => {
      const key = el.className.match(/m-([a-z0-9]+)/)[1], f = deco[key]
      if (!f) return
      const r = el.getBoundingClientRect()
      if (r.width) extra += `<g clip-path="url(#ltc${i})">${f({ x: r.left - M.left, y: r.top - M.top, w: r.width, h: r.height })}</g>`
    })
    svg.innerHTML = html + extra
  }
  draw()
  new ResizeObserver(draw).observe(box)
}

build()
