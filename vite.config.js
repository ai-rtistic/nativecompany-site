import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const contentFile = fileURLToPath(new URL('./src/content.js', import.meta.url))

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const host = (url) => new URL(url).host.replace(/^www\./, '')

// 브랜드 칸 하나. 열린 브랜드와 준비 중인 브랜드(soon: true)가 같은 짜임을 쓴다:
// 심볼 + 워드마크 → 꼬리표 → 설명 → 맨 아래 줄(사이트 링크, 또는 '준비 중'). 그래서 칸끼리 높이가 맞는다.
const pic = (cls, src, dark, alt, size) =>
  `<picture class="${cls}">${dark ? `<source srcset="${esc(dark)}" media="(prefers-color-scheme: dark)">` : ''}` +
  `<img src="${esc(src)}" alt="${esc(alt)}" ${size}></picture>`

function renderBrand(b) {
  const head = b.logo
    ? `<div class="brand__head">${b.symbol ? pic('brand__sym', b.symbol, b.symbolDark, '', 'width="48" height="48"') : ''}${pic(
        'brand__logo', b.logo, b.logoDark, b.name, 'height="32"')}</div>`
    : `<span class="brand__name">${esc(b.name)}</span>`
  const what = b.what ? `<span class="brand__what">${esc(b.what)}${b.nameKo ? ` · ${esc(b.nameKo)}` : ''}</span>` : ''
  const foot = b.soon
    ? `<span class="brand__foot brand__soon">준비 중</span>`
    : `<span class="brand__foot brand__url">${esc(host(b.url))}<span aria-hidden="true"> ↗</span></span>`
  const inner = `${head}${what}<span class="brand__note">${esc(b.note)}</span>${foot}`
  return b.soon || !b.url
    ? `\n        <li><div class="brand brand--soon">${inner}</div></li>`
    : `\n        <li><a class="brand" href="${esc(b.url)}" rel="noopener">${inner}</a></li>`
}

const renderBrands = (brands) => brands.map(renderBrand).join('')

function renderFacts(c) {
  const base = `${esc(c.name)} (${esc(c.nameEn)})`
  const name = c.formerName ? `${base} <span class="former">구 ${esc(c.formerName)}</span>` : base
  const rows = [
    ['상호', name],
    ['대표자', esc(c.ceo)],
    ['사업자등록번호', esc(c.bizId)],
    ['주소', esc(c.address)],
    ['메일', `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`],
  ]
  return rows.map(([k, v]) => `\n          <li><span>${k}</span><span>${v}</span></li>`).join('')
}

function renderJsonLd(site, c, brands) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: c.nameEn,
    alternateName: [c.name, c.formerName].filter(Boolean),
    legalName: c.name,
    url: site.url,
    logo: new URL('/icon-512.png', site.url).href,
    email: c.email,
    taxID: c.bizId,
    founder: { '@type': 'Person', name: c.ceo },
    address: { '@type': 'PostalAddress', addressCountry: 'KR', streetAddress: c.address },
    brand: brands.filter((b) => !b.soon).map((b) => ({ '@type': 'Brand', name: b.name, url: b.url })),
  }
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

// content.js의 값을 index.html의 {{자리}}에 채운다. 결과물은 순수 정적 HTML.
function contentPlugin() {
  return {
    name: 'nc-content',
    async transformIndexHtml(html) {
      const { site, company, brands } = await import(`${contentFile}?t=${Date.now()}`)
      const fill = {
        TITLE: esc(site.title),
        DESCRIPTION: esc(site.description),
        URL: esc(site.url),
        BRANDS: renderBrands(brands),
        FACTS: renderFacts(company),
        JSONLD: renderJsonLd(site, company, brands),
        NAME: esc(company.name),
        YEAR: String(new Date().getFullYear()),
      }
      return html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
        if (!(k in fill)) throw new Error(`index.html에 모르는 자리 ${m}`)
        return fill[k]
      })
    },
    handleHotUpdate({ file, server }) {
      if (file === contentFile) server.ws.send({ type: 'full-reload' })
    },
  }
}

export default defineConfig({
  plugins: [contentPlugin()],
})
