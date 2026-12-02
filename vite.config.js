import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const contentFile = fileURLToPath(new URL('./src/content.js', import.meta.url))

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const host = (url) => new URL(url).host.replace(/^www\./, '')

// 준비 중인 브랜드(soon: true)는 사이트가 없으니 링크 없이 그린다. 로고가 없으면 이름을 글자로.
function renderSoon(b) {
  return `
        <li>
          <div class="brand brand--soon">
            <span class="nc-chip brand__chip">준비 중</span>
            ${
              b.logo
                ? `<div class="brand__head">${
                    b.symbol
                      ? `<picture class="brand__sym">${
                          b.symbolDark ? `<source srcset="${esc(b.symbolDark)}" media="(prefers-color-scheme: dark)">` : ''
                        }<img src="${esc(b.symbol)}" alt="" width="48" height="48"></picture>`
                      : ''
                  }<picture class="brand__logo">
              <source srcset="${esc(b.logoDark)}" media="(prefers-color-scheme: dark)">
              <img src="${esc(b.logo)}" alt="${esc(b.name)}" height="32">
            </picture></div>`
                : `<span class="brand__name">${esc(b.name)}</span>`
            }
            ${b.what ? `<span class="brand__what">${esc(b.what)}${b.nameKo ? ` · ${esc(b.nameKo)}` : ''}</span>` : ''}
            <span class="brand__note">${esc(b.note)}</span>
          </div>
        </li>`
}

function renderBrands(brands) {
  return brands
    .map((b) =>
      b.soon
        ? renderSoon(b)
        : `
        <li>
          <a class="brand" href="${esc(b.url)}" rel="noopener">
            <picture class="brand__logo">
              <source srcset="${esc(b.logoDark)}" media="(prefers-color-scheme: dark)">
              <img src="${esc(b.logo)}" alt="${esc(b.name)}" height="32">
            </picture>
            <span class="brand__what">${esc(b.what)} · ${esc(b.nameKo)}</span>
            <span class="brand__note">${esc(b.note)}</span>
            <span class="brand__url">${esc(host(b.url))}<span aria-hidden="true"> ↗</span></span>
          </a>
        </li>`,
    )
    .join('')
}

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
