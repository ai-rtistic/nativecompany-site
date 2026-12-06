// native company 사이트 공통 동작. 이 파일이 없어도 내용은 모두 보인다(움직임·편의만 더함).

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

// ── 상단 메뉴(폰): 열기·닫기, Esc, 화면이 넓어지면 닫기 ──
const nav = document.querySelector('[data-gnav]')
const btn = nav?.querySelector('.gnav__menu')
const menu = document.getElementById('gmenu')

function setOpen(open) {
  if (!btn || !menu) return
  btn.setAttribute('aria-expanded', String(open))
  btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기')
  nav.classList.toggle('is-open', open)
  document.documentElement.classList.toggle('no-scroll', open)
  document.querySelectorAll('main, .gfoot, .skip').forEach((el) => (el.inert = open))
  if (open) {
    menu.hidden = false
    requestAnimationFrame(() => menu.classList.add('is-in'))
  } else {
    menu.classList.remove('is-in')
    setTimeout(() => {
      if (!nav.classList.contains('is-open')) menu.hidden = true
    }, reduce ? 0 : 280)
  }
}

btn?.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav?.classList.contains('is-open')) {
    setOpen(false)
    btn.focus()
  }
})
matchMedia('(min-width: 834px)').addEventListener('change', (e) => e.matches && setOpen(false))

// ── 첫 문장: 파란 커서가 한 글자씩 쓴다. 다 쓰면 네 번 깜빡이고 멈춘다 ──
// 자바스크립트가 없거나 움직임 줄이기면 문장이 처음부터 다 보인다. 화면 읽기 프로그램은 aria-label로 전체를 읽는다.
const title = document.querySelector('.hero__title[data-type]')
if (title && !reduce && title.firstChild?.nodeType === Node.TEXT_NODE) {
  const textNode = title.firstChild
  const full = textNode.textContent
  const chars = [...full]
  const typed = document.createElement('span')
  typed.className = 'typed'
  typed.setAttribute('aria-hidden', 'true')

  document.fonts.ready.then(() => {
    title.style.width = `${Math.ceil(title.getBoundingClientRect().width)}px` // 다 쓴 폭을 미리 잡아 글자가 밀리지 않게
    title.setAttribute('aria-label', full)
    textNode.replaceWith(typed)
    title.classList.add('is-typing')
    let i = 0
    const step = () => {
      typed.textContent = chars.slice(0, ++i).join('')
      if (i < chars.length) {
        const prev = chars[i - 1]
        setTimeout(step, prev === ' ' ? 150 : prev === '.' ? 0 : 75 + Math.random() * 65)
      } else {
        setTimeout(() => {
          title.classList.remove('is-typing')
          title.style.width = ''
          const cur = title.querySelector('.nc-cursor')
          if (cur) cur.style.animationDelay = '.2s'
        }, 300)
      }
    }
    setTimeout(step, 700)
  })
}

// ── 스크롤하면 장면이 떠오른다 ──
const reveals = document.querySelectorAll('.reveal')
if (reduce || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'))
} else {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in')
          io.unobserve(en.target)
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  reveals.forEach((el) => io.observe(el))
}

// ── 브랜드 페이지 보조 메뉴: 지금 보는 구역 표시 ──
const sublinks = [...document.querySelectorAll('.subnav a[href^="#"]')]
if (sublinks.length && 'IntersectionObserver' in window) {
  const mark = (id) => sublinks.forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  const so = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && mark(en.target.id)),
    { rootMargin: '-45% 0px -50% 0px' },
  )
  sublinks.forEach((a) => {
    const sec = document.querySelector(a.getAttribute('href'))
    if (sec) so.observe(sec)
  })
}

// ── 메일 주소 복사 ──
const live = document.createElement('p')
live.className = 'sr-only'
live.setAttribute('aria-live', 'polite')
document.body.append(live)

document.querySelectorAll('[data-copy]').forEach((b) => {
  const label = b.querySelector('[data-copy-label]')
  const original = label?.textContent
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy)
      b.dataset.state = 'done'
      if (label) label.textContent = '복사했습니다'
      live.textContent = `${b.dataset.copy} 주소를 복사했습니다.`
      setTimeout(() => {
        b.dataset.state = ''
        if (label) label.textContent = original
      }, 1800)
    } catch {
      location.href = `mailto:${b.dataset.copy}`
    }
  })
})

// 인재 채용: 브랜드 칩으로 목록 거르기 (JS가 없으면 칩 없이 전체 목록)
const chips = document.querySelector('.jchips')
if (chips) {
  chips.hidden = false
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-job-filter]')
    if (!b) return
    const id = b.dataset.jobFilter
    chips.querySelectorAll('[data-job-filter]').forEach((c) => c.setAttribute('aria-pressed', String(c === b)))
    document.querySelectorAll('[data-job-group]').forEach((g) => (g.hidden = id !== 'all' && g.dataset.jobGroup !== id))
  })
}
