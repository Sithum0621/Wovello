import supabase from '../supabaseClient'
import { normalizeAdminRole } from './adminRoles'

export async function fetchAdminProfile(user) {
  if (!user) return { profile: null, error: null }

  const { data: byId, error: byIdError } = await supabase
    .from('admin_profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .maybeSingle()

  if (byIdError) {
    return { profile: null, error: byIdError }
  }
  if (byId) {
    return { profile: { ...byId, role: normalizeAdminRole(byId.role) }, error: null }
  }

  if (!user.email) {
    return { profile: null, error: null }
  }

  const { data: byEmail, error: byEmailError } = await supabase
    .from('admin_profiles')
    .select('id, email, full_name, role')
    .eq('email', user.email)
    .maybeSingle()

  if (byEmailError) {
    return { profile: null, error: byEmailError }
  }
  if (!byEmail) {
    return { profile: null, error: null }
  }

  return { profile: { ...byEmail, role: normalizeAdminRole(byEmail.role) }, error: null }
}
