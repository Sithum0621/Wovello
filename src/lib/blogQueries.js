import supabase from '../supabaseClient'

const BLOG_SELECT =
  'id, title, body_html, image_url_1, description_1, image_url_2, description_2, meta_title, meta_description, meta_keywords, og_image_url, published, created_at'

export function fetchBlogs({ publishedOnly = true } = {}) {
  let query = supabase.from('blogs').select(BLOG_SELECT).order('created_at', { ascending: false })
  if (publishedOnly) {
    query = query.eq('published', true)
  }
  return query
}

export function fetchBlogById(id, { publishedOnly = true } = {}) {
  let query = supabase.from('blogs').select(BLOG_SELECT).eq('id', id)
  if (publishedOnly) {
    query = query.eq('published', true)
  }
  return query.maybeSingle()
}

/** Resolve SEO fields for a blog row (with sensible fallbacks). */
export function getBlogSeo(blog, path) {
  if (!blog) return null
  const title = (blog.meta_title || blog.title || '').trim()
  const description = (blog.meta_description || blog.description_1 || '').trim()
  const keywords = (blog.meta_keywords || '').trim()
  const image = (blog.og_image_url || blog.image_url_1 || '').trim()
  return {
    title,
    description: description || undefined,
    keywords: keywords || undefined,
    image: image || undefined,
    path: path || `/blog/${blog.id}`,
    type: 'article',
  }
}
