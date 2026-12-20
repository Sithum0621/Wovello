export const SITE_NAME = 'Wovello'
export const SITE_URL = 'https://www.wovello.com'
export const DEFAULT_SEO = {
  title: 'Custom Software Development Company',
  description:
    'Wovello is a premium software engineering company that builds custom software, business platforms, SaaS products, and AI-powered systems for growing businesses.',
  keywords:
    'custom software development, software development company, business software development, SaaS development, AI software development, Wovello',
  image: `${SITE_URL}/favicon-512x512.png`,
  type: 'website',
}

function upsertMeta(attr, key, content) {
  if (!content) return
  const selector = `meta[${attr}="${key}"]`
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href) {
  if (!href) return
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Upsert a JSON-LD script tag by id.
 * @param {string} id
 * @param {Record<string, unknown>} data
 */
export function upsertJsonLd(id, data) {
  if (typeof document === 'undefined' || !id || !data) return
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = id
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

/**
 * Update document title and meta tags for the current route (SPA SEO / social previews).
 * @param {{
 *   title?: string
 *   description?: string
 *   keywords?: string
 *   image?: string
 *   path?: string
 *   type?: string
 *   noIndex?: boolean
 * }} options
 */
export function applySeo(options = {}) {
  const title = (options.title || DEFAULT_SEO.title).trim()
  const description = (options.description || DEFAULT_SEO.description).trim()
  const keywords = (options.keywords || DEFAULT_SEO.keywords).trim()
  const image = (options.image || DEFAULT_SEO.image).trim()
  const type = options.type || DEFAULT_SEO.type
  const path = options.path || (typeof window !== 'undefined' ? window.location.pathname : '/')
  const url = path.startsWith('http') ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`

  document.title = fullTitle

  upsertMeta('name', 'description', description)
  upsertMeta('name', 'keywords', keywords)
  upsertMeta('name', 'robots', options.noIndex ? 'noindex, nofollow' : 'index, follow')
  upsertMeta('name', 'author', SITE_NAME)

  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:title', fullTitle)
  upsertMeta('property', 'og:description', description)
  upsertMeta('property', 'og:type', type)
  upsertMeta('property', 'og:url', url)
  upsertMeta('property', 'og:image', image)

  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', fullTitle)
  upsertMeta('name', 'twitter:description', description)
  upsertMeta('name', 'twitter:image', image)

  upsertLink('canonical', url)
}

export function resetSeo() {
  applySeo(DEFAULT_SEO)
}
