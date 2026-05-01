import supabase from '../supabaseClient'

export const PROJECT_IMAGES_BUCKET = 'projects'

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
  const mime = file.type
  if (mime === 'image/jpeg') return 'jpg'
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  if (mime === 'image/gif') return 'gif'
  return 'img'
}

export function validateProjectImageFile(file) {
  if (!file || !file.type) {
    return 'Could not read image file.'
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Use JPG, PNG, WebP, or GIF.'
  }
  return ''
}

/** Upload to bucket `projects` at covers/<uuid>.<ext>; returns public URL. */
export async function uploadProjectCoverImage(file) {
  const validation = validateProjectImageFile(file)
  if (validation) {
    throw new Error(validation)
  }

  const ext = extensionFromFile(file)
  const path = `covers/${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage.from(PROJECT_IMAGES_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  })

  if (error) {
    throw error
  }

  const { data } = supabase.storage.from(PROJECT_IMAGES_BUCKET).getPublicUrl(path)
  return data.publicUrl
}
