import { createClient } from '@supabase/supabase-js'

const supabaseUrl = (
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ??
  import.meta.env.VITE_SUPABASE_URL ??
  ''
).trim()
const supabaseKey =
  (
    import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    import.meta.env.VITE_SUPABASE_ANON_KEY ??
    ''
  ).trim()

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase environment variables are missing. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
}

try {
  new URL(supabaseUrl)
} catch (_error) {
  throw new Error(`Invalid Supabase URL: ${supabaseUrl}`)
}

const supabase = createClient(supabaseUrl, supabaseKey)

export { supabase }
export default supabase