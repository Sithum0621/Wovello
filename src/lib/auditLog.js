import supabase from '../supabaseClient'

export async function writeAuditLog({ action, entity, entityId, actorId, actorRole }) {
  if (!action || !entity) return { error: new Error('Audit action and entity are required.') }

  const { error } = await supabase.from('audit_log').insert({
    actor_id: actorId ?? null,
    actor_role: actorRole ?? null,
    action,
    entity,
    entity_id: entityId == null ? null : String(entityId),
  })

  return { error }
}

export async function fetchAuditLog(limit = 100) {
  return supabase
    .from('audit_log')
    .select('id, actor_id, actor_role, action, entity, entity_id, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)
}
