import { createClient } from 'npm:@supabase/supabase-js@2.57.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type InboxPayload = {
  action?: string
  submissionId?: string | number
  status?: string
  body?: string
  draftId?: string | number
  format?: string
  scope?: string
}

const ALLOWED_STATUSES = new Set(['new', 'read', 'drafted', 'replied', 'won', 'lost'])
const DRAFT_STATUSES = new Set(['draft', 'approved', 'sent'])

function getBearerToken(request: Request) {
  const auth = request.headers.get('authorization') || request.headers.get('Authorization') || ''
  if (!auth.startsWith('Bearer ')) return ''
  return auth.slice('Bearer '.length).trim()
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

async function resolveAdminProfile(
  adminClient: ReturnType<typeof createClient>,
  user: { id: string; email?: string | null },
) {
  const { data: adminById } = await adminClient
    .from('admin_profiles')
    .select('id, email, role')
    .eq('id', user.id)
    .maybeSingle()
  if (adminById) return adminById
  if (!user.email) return null
  const { data: adminByEmail } = await adminClient
    .from('admin_profiles')
    .select('id, email, role')
    .eq('email', user.email)
    .maybeSingle()
  return adminByEmail
}

async function writeAudit(
  adminClient: ReturnType<typeof createClient>,
  actorId: string,
  role: string,
  action: string,
  entity: string,
  entityId: string | null,
) {
  await adminClient.from('audit_log').insert({
    actor_id: actorId,
    actor_role: role,
    action,
    entity,
    entity_id: entityId,
  })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return json({ error: 'Supabase server configuration is missing' }, 500)
    }

    const token = getBearerToken(request)
    if (!token) {
      return json({ error: 'Missing bearer token' }, 401)
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false },
    })
    const {
      data: { user },
      error: userError,
    } = await authClient.auth.getUser()
    if (userError || !user) {
      return json({ error: 'Unauthorized' }, 401)
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
    const profile = await resolveAdminProfile(adminClient, user)
    const role = String(profile?.role || '').toLowerCase()
    if (!profile || !['owner', 'admin', 'agent'].includes(role)) {
      return json({ error: 'Forbidden' }, 403)
    }

    const payload = (await request.json()) as InboxPayload
    const action = payload?.action || 'list'

    if (action === 'list') {
      const { data, error, count } = await adminClient
        .from('contact_submissions')
        .select('id, full_name, email, subject, message, status, source, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })

      if (error) {
        return json({ error: error.message }, 500)
      }

      return json({
        success: true,
        submissions: data ?? [],
        totalCount: count ?? 0,
        role,
      })
    }

    if (action === 'update_status') {
      const submissionId = payload.submissionId == null ? '' : String(payload.submissionId).trim()
      const status = typeof payload.status === 'string' ? payload.status : ''
      if (!submissionId || !ALLOWED_STATUSES.has(status)) {
        return json({ error: 'Invalid status update payload' }, 400)
      }

      if (role === 'agent' && status !== 'drafted') {
        return json({ error: 'Agent accounts may only set inquiry status to drafted' }, 403)
      }

      const { error } = await adminClient
        .from('contact_submissions')
        .update({ status })
        .eq('id', submissionId)

      if (error) {
        return json({ error: error.message }, 500)
      }

      await writeAudit(adminClient, user.id, role, 'status_change', 'contact_submissions', submissionId)
      return json({ success: true, appliedStatus: status })
    }

    if (action === 'list_drafts') {
      const submissionId = payload.submissionId == null ? '' : String(payload.submissionId).trim()
      if (!submissionId) {
        return json({ error: 'Missing inquiry id' }, 400)
      }

      const { data, error } = await adminClient
        .from('inquiry_drafts')
        .select('id, inquiry_id, body, status, created_by, created_at')
        .eq('inquiry_id', submissionId)
        .order('created_at', { ascending: false })

      if (error) {
        return json({ error: error.message }, 500)
      }

      return json({ success: true, drafts: data ?? [] })
    }

    if (action === 'save_draft') {
      const submissionId = payload.submissionId == null ? '' : String(payload.submissionId).trim()
      const body = typeof payload.body === 'string' ? payload.body.trim() : ''
      if (!submissionId || !body) {
        return json({ error: 'Draft reply requires an inquiry and body' }, 400)
      }

      const { data, error } = await adminClient
        .from('inquiry_drafts')
        .insert({
          inquiry_id: submissionId,
          body,
          status: 'draft',
          created_by: user.id,
        })
        .select('id')
        .maybeSingle()

      if (error) {
        return json({ error: error.message }, 500)
      }

      await writeAudit(
        adminClient,
        user.id,
        role,
        'create',
        'inquiry_drafts',
        data?.id == null ? submissionId : String(data.id),
      )
      return json({ success: true, draftId: data?.id ?? null })
    }

    if (action === 'update_draft_status') {
      if (role === 'agent') {
        return json({ error: 'Agent accounts cannot approve or mark drafts as sent' }, 403)
      }

      const draftId = payload.draftId == null ? '' : String(payload.draftId).trim()
      const status = typeof payload.status === 'string' ? payload.status : ''
      if (!draftId || !DRAFT_STATUSES.has(status) || status === 'draft') {
        return json({ error: 'Invalid draft status payload' }, 400)
      }

      const { error } = await adminClient.from('inquiry_drafts').update({ status }).eq('id', draftId)
      if (error) {
        return json({ error: error.message }, 500)
      }

      await writeAudit(adminClient, user.id, role, 'status_change', 'inquiry_drafts', draftId)
      return json({ success: true, appliedStatus: status })
    }

    if (action === 'log_export') {
      const format = typeof payload.format === 'string' ? payload.format : 'json'
      const scope = typeof payload.scope === 'string' ? payload.scope : 'inquiries'
      await writeAudit(adminClient, user.id, role, 'export', scope, format)
      return json({ success: true })
    }

    return json({ error: 'Invalid action' }, 400)
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : 'Inbox function failed' },
      500,
    )
  }
})
