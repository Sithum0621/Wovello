import supabase from '../supabaseClient'

/** Columns only — avoids nested embed so anon reads succeed even when category FK embed fails under RLS. */
const PROJECT_SELECT_PUBLIC = `
  id,
  category_id,
  slug,
  title,
  tagline,
  card_description,
  image_url,
  live_link,
  details_link,
  tags,
  tech_stack,
  client_label,
  problem,
  solution,
  features,
  architecture,
  results,
  walkthrough_media,
  status,
  published,
  sort_order
`

const PROJECT_SELECT = `
  ${PROJECT_SELECT_PUBLIC.trim()},
  category:project_categories ( id, slug, name )
`

async function enrichRowsWithCategory(rows) {
  if (!rows?.length) return rows ?? []
  const ids = [...new Set(rows.map((r) => r.category_id).filter((id) => id != null))]
  if (!ids.length) {
    return rows.map((row) => ({ ...row, category: null }))
  }
  const { data: cats } = await supabase.from('project_categories').select('id,name').in('id', ids)
  const nameById = new Map((cats ?? []).map((c) => [c.id, c.name]))
  return rows.map((row) => ({
    ...row,
    category:
      row.category_id != null && nameById.has(row.category_id)
        ? { name: nameById.get(row.category_id) }
        : null,
  }))
}

/**
 * Published projects for the marketing home page.
 * @param {{ status?: 'ongoing' | 'completed'; limit?: number | null }} options
 */
export async function fetchPublishedProjects(options = {}) {
  const { status = 'ongoing', limit = null } = options

  let query = supabase
    .from('projects')
    .select(PROJECT_SELECT_PUBLIC)
    .eq('status', status)
    .eq('published', true)

  if (status === 'completed') {
    query = query.order('updated_at', { ascending: false })
  } else {
    query = query.order('sort_order', { ascending: true })
  }

  if (limit != null && Number.isFinite(limit) && limit > 0) {
    query = query.limit(limit)
  }

  const res = await query

  if (res.error) return res
  const data = await enrichRowsWithCategory(res.data ?? [])
  return { ...res, data }
}

export async function fetchPublishedProjectBySlug(slug) {
  const res = await supabase
    .from('projects')
    .select(PROJECT_SELECT_PUBLIC)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()

  if (res.error || !res.data) return res
  const [enriched] = await enrichRowsWithCategory([res.data])
  return { data: enriched, error: null }
}

export async function fetchAllProjectsAdmin() {
  return supabase.from('projects').select(PROJECT_SELECT).order('sort_order', { ascending: true })
}

export async function fetchCategories() {
  return supabase.from('project_categories').select('id, slug, name, sort_order').order('sort_order', { ascending: true })
}

/** True when `live_link` should open an external URL (non-empty after trim). */
export function hasUsableLiveLink(liveLink) {
  if (liveLink == null) return false
  return String(liveLink).trim().length > 0
}

export function mapProjectForHomeCard(row) {
  return {
    key: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category?.name ?? 'Project',
    cardDescription: row.card_description ?? row.tagline ?? '',
    tagline: row.tagline ?? '',
    previewImage: row.image_url ?? '',
    image: row.image_url ?? '',
    techStack: Array.isArray(row.tags) && row.tags.length > 0 ? row.tags : row.tech_stack ?? [],
    liveLink: row.live_link ?? '',
    status: row.status === 'completed' ? 'completed' : 'ongoing',
    sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 999,
  }
}

/**
 * Homepage showcase: merge published ongoing + completed (no empty-state filler).
 * @param {{ completedLimit?: number | null }} [options]
 */
export async function fetchHomeFeaturedProjects(options = {}) {
  const { completedLimit = null } = options
  const [ongoingRes, completedRes] = await Promise.all([
    fetchPublishedProjects({ status: 'ongoing' }),
    fetchPublishedProjects({ status: 'completed', limit: completedLimit }),
  ])

  if (ongoingRes.error && completedRes.error) {
    return { data: [], error: ongoingRes.error }
  }

  const ongoing = (ongoingRes.data ?? []).map(mapProjectForHomeCard)
  const completed = (completedRes.data ?? []).map(mapProjectForHomeCard)
  const data = [...ongoing, ...completed].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'ongoing' ? -1 : 1
    return (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
  })

  return { data, error: ongoingRes.error || completedRes.error || null }
}

export function mapProjectForDetailPage(row) {
  return {
    id: row.slug,
    title: row.title,
    tagline: row.tagline ?? '',
    category: row.category?.name ?? 'Project',
    image: row.image_url ?? '',
    problem: row.problem ?? '',
    solution: row.solution ?? '',
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    clientLabel: row.client_label ?? 'our client',
    features: Array.isArray(row.features) ? row.features : [],
    architecture: Array.isArray(row.architecture) ? row.architecture : [],
    results: Array.isArray(row.results) ? row.results : [],
    walkthroughMedia:
      row.walkthrough_media && typeof row.walkthrough_media === 'object'
        ? row.walkthrough_media
        : { type: 'video', title: '', summary: '' },
    liveLink: row.live_link ?? '',
    detailsLink: row.details_link ?? '',
  }
}

export function commaSeparatedToArray(value) {
  if (!value || typeof value !== 'string') return []
  return value.split(',').map((v) => v.trim()).filter(Boolean)
}

export function newlineSeparatedToArray(value) {
  if (!value || typeof value !== 'string') return []
  return value.split('\n').map((v) => v.trim()).filter(Boolean)
}

/** URL-safe slug from a title or label (categories, projects). */
export function slugifySlug(text) {
  if (!text || typeof text !== 'string') return ''
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-_]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
