import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

// 여러 페이지 정적 사이트. 각 페이지 HTML의 {{자리}}를 src/content.js 값으로 빌드 때 채운다.
// 결과물은 순수 정적 HTML이라 자바스크립트가 없어도 내용이 다 보인다.

const root = fileURLToPath(new URL('.', import.meta.url))
const contentFile = resolve(root, 'src/content.js')
const PAGES = ['index.html', 'about/index.html', 'brands/index.html', 'research/index.html', 'careers/index.html', 'newsroom/index.html', 'contact/index.html', '404.html']

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const host = (url) => new URL(url).host.replace(/^www\./, '')
const dot = (d) => d.replaceAll('-', '. ')

const NAV = [
  ['/about/', '회사'],
  ['/brands/', '브랜드'],
  ['/research/', '리서치'],
  ['/careers/', '인재 채용'],
  ['/newsroom/', '소식'],
  ['/contact/', '문의'],
]

// 밝은 바탕용·어두운 바탕용 이미지를 테마에 따라 바꿔 보여 준다.
const pic = (cls, light, dark, alt, attrs) =>
  `<picture class="${cls}"><img src="${esc(light)}" alt="${esc(alt)}" ${attrs}></picture>`
const img = (cls, src, alt, attrs) => `<img${cls ? ` class="${cls}"` : ''} src="${esc(src)}" alt="${esc(alt)}" ${attrs}>`

function makeRender({ site, pages, company, brands, news, research = [], jobs = [] }, path) {
  const mail = (subject) => `mailto:${company.email}${subject ? `?subject=${encodeURIComponent(`[${subject}] `)}` : ''}`
  const page = pages[path] || pages['/']

  const head = () => {
    const url = path === '/404' ? site.url + '/' : site.url + path
    return `<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(site.url)}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="모든 것을 AI로. native company">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="ko_KR">${path === '/404' ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/Pretendard-subset.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="/src/style.css">
<script type="module" src="/src/site.js"></script>`
  }

  const cur = (href) => (path === href ? ' aria-current="page"' : '')

  const nav = () => `<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="gnav" data-gnav>
  <nav class="gnav__in" aria-label="주 메뉴">
    <a class="gnav__logo" href="/" aria-label="native company 홈"${cur('/')}>${img('', '/logos/native-company-white.svg', '', 'width="132" height="17"')}</a>
    <ul class="gnav__links">${NAV.map(([h, l]) => `<li><a href="${h}"${cur(h)}>${l}</a></li>`).join('')}</ul>
    <button class="gnav__menu" type="button" aria-expanded="false" aria-controls="gmenu" aria-label="메뉴 열기"><span></span><span></span></button>
  </nav>
</header>
<!-- 상단 메뉴 밖에 둔다: backdrop-filter가 fixed 자식의 기준 상자가 되어 메뉴가 잘린다 -->
<div class="gmenu" id="gmenu" hidden>
  <ul>${NAV.map(([h, l], i) => `<li style="--i:${i}"><a href="${h}"${cur(h)}>${l}</a></li>`).join('')}</ul>
</div>`

  const bizLine = () => {
    const name = company.formerName ? `${esc(company.name)}(구 ${esc(company.formerName)})` : esc(company.name)
    return [
      `상호 ${name}`,
      `대표 ${esc(company.ceo)}`,
      `사업자등록번호 ${esc(company.bizId)}`,
      esc(company.address),
      `<a href="${mail('')}">${esc(company.email)}</a>`,
    ]
      .map((s) => `<span>${s}</span>`)
      .join('')
  }

  const footer = () => `<footer class="gfoot">
  <div class="wrap">
    <div class="gfoot__top">
      <a href="/" class="gfoot__logo" aria-label="native company 홈">${pic('', '/logos/native-company.svg', '/logos/native-company-white.svg', '', 'width="140" height="18"')}</a>
      <p class="gfoot__motto">모든 것을 AI로.</p>
    </div>
    <div class="gfoot__cols">
      <div><h2>회사</h2><ul><li><a href="/about/">회사 소개</a></li><li><a href="/research/">리서치</a></li><li><a href="/careers/">인재 채용</a></li><li><a href="/newsroom/">소식</a></li><li><a href="/newsroom/#kit">로고 자료</a></li></ul></div>
      <div><h2>브랜드</h2><ul>${brands
        .map((b) =>
          b.soon || !b.url
            ? `<li><a href="/brands/#${b.id}">${esc(b.name)}</a> <span class="gfoot__soon">준비 중</span></li>`
            : `<li><a href="${esc(b.url)}" rel="noopener">${esc(b.name)}<span aria-hidden="true"> ↗</span></a></li>`,
        )
        .join('')}</ul></div>
      <div><h2>문의</h2><ul><li><a href="/contact/">용건별 문의</a></li><li><a href="${mail('')}">${esc(company.email)}</a></li></ul></div>
    </div>
    <div class="gfoot__biz">${bizLine()}</div>
    <p class="gfoot__copy">© ${new Date().getFullYear()} ${esc(company.name)}</p>
  </div>
</footer>`

  // 홈의 브랜드 칸: 모든 브랜드가 같은 종이 칸(가족은 같은 옷). 맨 끝에 '다음 브랜드' 칸 — native 뒤에서 커서가 다음 이름을 기다린다.
  const brandTiles = () =>
    brands
      .map((b) => {
        const ext =
          b.url && !b.soon
            ? `<a class="more" href="${esc(b.url)}" rel="noopener">${esc(host(b.url))}<span aria-hidden="true"> ↗</span></a>`
            : `<span class="soon">준비 중</span>`
        return `
      <article class="ptile reveal" id="tile-${b.id}">
        <div class="ptile__head">${pic('ptile__sym', b.symbol, b.symbolDark, '', 'width="64" height="64"')}</div>
        ${pic('ptile__word', b.logo, b.logoDark, b.name, 'height="40"')}
        <p class="ptile__what">${esc(b.what)}</p>
        <p class="ptile__line">${esc(b.line)}</p>
        <p class="ptile__links"><a class="more" href="/brands/#${b.id}">자세히 보기<span aria-hidden="true"> ›</span></a>${ext}</p>
      </article>`
      })
      .join('') +
    `
      <article class="ptile ptile--next reveal" aria-label="다음 브랜드">
        <div class="ptile__head"><span class="ptile__slot" aria-hidden="true"></span></div>
        ${pic('ptile__word', '/logos/native-next.svg', '/logos/native-next-white.svg', 'native, 다음 이름', 'height="40"')}
        <p class="ptile__what">다음 브랜드</p>
        <p class="ptile__line">다음 이름을 쓰고 있습니다.</p>
        <p class="ptile__links"><a class="more" href="/careers/">함께 만들기<span aria-hidden="true"> ›</span></a></p>
      </article>`

  const facts = () => {
    const base = `${esc(company.name)} (${esc(company.nameEn)})`
    const rows = [
      ['상호', company.formerName ? `${base} <span class="former">구 ${esc(company.formerName)}</span>` : base],
      ['대표자', esc(company.ceo)],
      ['사업자등록번호', esc(company.bizId)],
      ['주소', esc(company.address)],
      ['메일', `<a href="${mail('')}">${esc(company.email)}</a>`],
    ]
    return `<ul class="nc-facts facts">${rows.map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('')}</ul>`
  }

  const newsList = (limit) =>
    `<ol class="news">${news
      .slice(0, limit || news.length)
      .map(
        (n) => `
      <li class="news__item reveal" id="n-${n.date}">
        <p class="news__meta"><time datetime="${n.date}">${dot(n.date)}</time><span>${esc(n.tag)}</span></p>
        <h3 class="news__title">${esc(n.title)}</h3>
        <p class="news__body">${esc(n.body)}</p>
      </li>`,
      )
      .join('')}
    </ol>`

  // 채용 목록(Linear·당근 식): 브랜드 칩으로 거르고, 브랜드별로 묶은 줄을 누르면 하는 일·보낼 것이 펼쳐진다.
  const jobList = () => {
    const owners = [
      { id: 'company', nameKo: company.name, logo: '/logos/native-company.svg', alt: site.name },
      ...brands.map((b) => ({ id: b.id, nameKo: b.nameKo, logo: b.logo, alt: b.name, what: b.what })),
    ]
    const groups = owners.map((o) => ({ ...o, items: jobs.filter((j) => j.brand === o.id) })).filter((g) => g.items.length)
    if (!groups.length) return `<p class="status">지금 열린 자리는 없습니다. 함께하고 싶다면 먼저 연락 주세요.</p>`
    const chip = (id, label, n, on) =>
      `<button class="jchip" type="button" data-job-filter="${id}" aria-pressed="${on}">${esc(label)}<span>${n}</span></button>`
    const li = (items) => `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
    const row = (j, g) => `
        <details class="job">
          <summary>
            <span class="job__t"><b>${esc(j.title)}</b><span>${esc(j.line)}</span></span>
            <span class="job__m">${esc(j.type)}<span aria-hidden="true">·</span>${esc(j.where)}</span>
            <span class="job__x" aria-hidden="true"></span>
          </summary>
          <div class="job__body">
            <div><p class="job__k">하는 일</p>${li(j.does)}</div>
            <div><p class="job__k">메일에 적어 주세요</p>${li(j.send)}</div>
            <a class="btn btn--blue job__go" href="${mail(`지원 · ${g.nameKo} ${j.title}`)}">지원하기</a>
          </div>
        </details>`
    return `<div class="jobs">
      <div class="jchips" role="group" aria-label="브랜드로 거르기" hidden>
        ${chip('all', '전체', jobs.length, true)}${groups.map((g) => chip(g.id, g.nameKo, g.items.length, false)).join('')}
      </div>
      ${groups
        .map(
          (g) => `
      <section class="jgroup reveal" data-job-group="${g.id}" aria-label="${esc(g.nameKo)}">
        <h3 class="jgroup__h">${img('', g.logo, g.alt, 'height="22"')}${g.what ? `<span>${esc(g.what)}</span>` : ''}</h3>
        ${g.items.map((j) => row(j, g)).join('')}
      </section>`,
        )
        .join('')}
    </div>`
  }

  // 연구 목록(OpenAI Research 식 색인): 날짜 · 제목 · 구분
  const researchList = () => {
    const head = `<li class="pubs__head" aria-hidden="true"><span>날짜</span><span>제목</span><span>구분</span></li>`
    if (!research.length)
      return `<ol class="pubs">${head}<li class="pubs__row pubs__row--empty"><span class="pubs__date">—</span><span class="pubs__title">첫 논문을 쓰고 있습니다.</span><span class="pubs__kind">준비 중</span></li></ol>`
    return `<ol class="pubs">${head}${research
      .map((r) => {
        const by = [r.authors, r.venue].filter(Boolean).map(esc).join(' · ')
        return `<li class="pubs__row reveal"><time class="pubs__date" datetime="${r.date}">${dot(r.date)}</time><a class="pubs__title" href="${esc(r.url)}" rel="noopener">${esc(r.title)}${by ? `<small>${by}</small>` : ''}</a><span class="pubs__kind">${esc(r.kind)}</span></li>`
      })
      .join('')}</ol>`
  }

  // 스크롤하면 단어가 차례로 켜지는 문장
  // ' / ' = 줄바꿈, '~' = 붙여 두는 띄어쓰기(그 사이에서는 줄이 안 바뀐다)
  const words = (text) =>
    text
      .split(' / ')
      .map((line) =>
        line
          .split(' ')
          .map((g) => `<span class="ph">${g.split('~').map((w) => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`)
          .join(' ')
      )
      .join('<br>')

  const jsonld = () => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: company.nameEn,
      alternateName: [company.name, company.formerName].filter(Boolean),
      legalName: company.name,
      url: site.url,
      logo: site.url + '/icon-512.png',
      email: company.email,
      taxID: company.bizId,
      founder: { '@type': 'Person', name: company.ceo },
      address: { '@type': 'PostalAddress', addressCountry: 'KR', streetAddress: company.address },
      brand: brands.filter((b) => !b.soon).map((b) => ({ '@type': 'Brand', name: b.name, url: b.url })),
    }
    return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
  }

  return {
    HEAD: head,
    NAV: nav,
    FOOTER: footer,
    BRAND_TILES: brandTiles,
    FACTS: facts,
    NEWS: (n) => newsList(n ? Number(n) : 0),
    RESEARCH: researchList,
    JOBS: jobList,
    WORDS: words,
    MAIL: (s) => mail(s),
    EMAIL: () => esc(company.email),
    ADDRESS: () => esc(company.address),
    JSONLD: jsonld,
  }
}

function pathOf(ctxPath) {
  let p = ctxPath.split('?')[0].replace(/index\.html$/, '')
  if (p.endsWith('404.html')) return '/404'
  if (!p.endsWith('/')) p += '/'
  return p
}

function contentPlugin() {
  return {
    name: 'nc-content',
    // order: 'pre' — Vite가 <link>·<script>를 묶기 전에 자리를 채워야 빌드 결과가 /assets/를 가리킨다
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const data = await import(`${contentFile}?t=${Date.now()}`)
        const r = makeRender(data, pathOf(ctx.path))
        return html.replace(/\{\{(\w+)(?::([^}]*))?\}\}/g, (m, k, arg) => {
          if (!(k in r)) throw new Error(`${ctx.path}: 모르는 자리 ${m}`)
          return r[k](arg)
        })
      },
    },
    handleHotUpdate({ file, server }) {
      if (file === contentFile || file.endsWith('.html')) server.ws.send({ type: 'full-reload' })
    },
  }
}

export default defineConfig({
  appType: 'mpa', // 여러 페이지: 없는 주소를 홈으로 돌리지 않는다
  plugins: [contentPlugin()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(PAGES.map((p) => [p.replace(/\/?index\.html$|\.html$/, '') || 'home', resolve(root, p)])),
    },
  },
})
