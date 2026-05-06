import supabase from '../supabaseClient'

const BLOG_SELECT = 'id, title, body_html, image_url_1, description_1, image_url_2, description_2, created_at'

export async function fetchBlogs() {
  return supabase.from('blogs').select(BLOG_SELECT).order('created_at', { ascending: false })
}

export async function fetchBlogById(id) {
  return supabase.from('blogs').select(BLOG_SELECT).eq('id', id).maybeSingle()
}
