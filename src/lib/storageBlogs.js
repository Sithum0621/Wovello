import supabase from '../supabaseClient'

const BLOG_IMAGES_BUCKET = 'blog-images'
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

function extensionFromFile(file) {
  const name = file.name ?? ''
  const dot = name.lastIndexOf('.')
  if (dot >= 0) {
    const ext = name
      .slice(dot + 1)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
    if (ext) return ext.slice(0, 12)
  }
  if (file.type === 'image/jpeg') return 'jpg'
  if (file.type === 'image/png') return 'png'
  if (file.type === 'image/webp') return 'webp'
  if (file.type === 'image/gif') return 'gif'
  return 'img'
}

export async function uploadBlogImage(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Use JPG, PNG, WebP, or GIF.')
  }

  const ext = extensionFromFile(file)
  const path = `posts/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(BLOG_IMAGES_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  })
  if (error) throw error
  const { data } = supabase.storage.from(BLOG_IMAGES_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

