/** Minimal escaping when importing legacy plain-text rows into the HTML editor. */
export function escapeHtml(text) {
  if (text == null) return ''
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Build HTML from legacy blogs columns so older posts load into the editor. */
export function legacyBlogToHtml(row) {
  const chunks = []
  if (row.description_1?.trim()) {
    chunks.push(`<p>${escapeHtml(row.description_1).replace(/\r\n|\r|\n/g, '<br />')}</p>`)
  }
  if (row.image_url_1?.trim()) {
    chunks.push(`<figure><img src="${escapeHtml(row.image_url_1)}" alt="" /></figure>`)
  }
  if (row.description_2?.trim()) {
    chunks.push(`<p>${escapeHtml(row.description_2).replace(/\r\n|\r|\n/g, '<br />')}</p>`)
  }
  if (row.image_url_2?.trim()) {
    chunks.push(`<figure><img src="${escapeHtml(row.image_url_2)}" alt="" /></figure>`)
  }
  return chunks.join('')
}

export function richHtmlIsEmpty(html) {
  if (!html?.trim()) return true
  const text = html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
  return text.length === 0
}
