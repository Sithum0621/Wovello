import supabase from '../supabaseClient'

export async function fetchBlogs() {
  return supabase
    .from('blogs')
    .select('id, title, body_html, image_url_1, description_1, image_url_2, description_2, created_at')
    .order('created_at', { ascending: false })
}

