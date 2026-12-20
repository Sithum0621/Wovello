/** Standard mobile viewport width used for scaled iframe previews. */
export const MOBILE_EMBED_VIEWPORT_W = 390

/**
 * Append embed flags so the loaded site can hide chrome and adapt inside demo frames.
 * @param {string} baseUrl
 * @param {'desktop' | 'mobile'} device
 */
export function buildDemoEmbedUrl(baseUrl, device) {
  if (!baseUrl?.trim()) return ''
  try {
    const url = new URL(baseUrl.trim())
    url.searchParams.set('embed', '1')
    url.searchParams.set('device', device)
    return url.toString()
  } catch {
    const join = baseUrl.includes('?') ? '&' : '?'
    return `${baseUrl.trim()}${join}embed=1&device=${device}`
  }
}
