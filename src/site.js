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
