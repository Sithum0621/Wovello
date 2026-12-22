export const INQUIRY_SOURCES = ['website', 'facebook', 'instagram', 'email', 'other']

const SOURCE_LABELS = {
  website: 'Website form',
  facebook: 'Facebook',
  instagram: 'Instagram',
  email: 'Email',
  other: 'Other',
}

export function normalizeInquirySource(value) {
  const source = String(value || '')
    .trim()
    .toLowerCase()
  if (!source) return 'website'
  return INQUIRY_SOURCES.includes(source) ? source : 'other'
}

export function inquirySourceLabel(value) {
  return SOURCE_LABELS[normalizeInquirySource(value)]
}

export function countInquiriesBySource(rows) {
  const counts = Object.fromEntries(INQUIRY_SOURCES.map((source) => [source, 0]))
  for (const row of rows) {
    counts[normalizeInquirySource(row?.source)] += 1
  }
  return counts
}
