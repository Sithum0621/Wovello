import { createClient } from 'npm:@supabase/supabase-js@2.57.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type InboxPayload =
  | { action?: 'list' }
  | { action?: 'update_status'; submissionId?: string; status?: string }

const ALLOWED_STATUSES = new Set(['new', 'read', 'replied'])

function getBearerToken(request: Request) {
  const auth = request.headers.get('authorization') || request.headers.get('Authorization') || ''
  if (!auth.startsWith('Bearer ')) return ''
  return auth.slice('Bearer '.length).trim()
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      return new Response(JSON.stringify({ error: 'Supabase server configuration is missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const token = getBearerToken(request)
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing bearer token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Validate caller user from JWT token.
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false },
    })
    const {
      data: { user },
      error: userError,
    } = await authClient.auth.getUser()
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Confirm this user is an admin.
    const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
    const { data: adminById } = await adminClient
      .from('admin_profiles')
      .select('id, email')
      .eq('id', user.id)
      .maybeSingle()
    let isAdmin = Boolean(adminById)
    if (!isAdmin && user.email) {
      const { data: adminByEmail } = await adminClient
        .from('admin_profiles')
        .select('id, email')
        .eq('email', user.email)
        .maybeSingle()
      isAdmin = Boolean(adminByEmail)
    }

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const payload = (await request.json()) as InboxPayload
    const action = payload?.action || 'list'

    if (action === 'list') {
      const { data, error, count } = await adminClient
        .from('contact_submissions')
        .select('id, full_name, email, subject, message, status, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      return new Response(
        JSON.stringify({
          success: true,
          submissions: data ?? [],
          totalCount: count ?? 0,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (action === 'update_status') {
      const submissionId =
        payload.submissionId == null ? '' : String(payload.submissionId).trim()
      const status = typeof payload.status === 'string' ? payload.status : ''
      if (!submissionId || !ALLOWED_STATUSES.has(status)) {
        return new Response(JSON.stringify({ error: 'Invalid status update payload' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // Some projects use stricter enum/check values for contact status.
      // Try requested status first, then fallback values to avoid hard failure.
      const candidates = Array.from(new Set([status, 'read', 'new']))
      let appliedStatus = ''
      let lastError: string | null = null
      for (const candidate of candidates) {
        const { error } = await adminClient
          .from('contact_submissions')
          .update({ status: candidate })
          .eq('id', submissionId)
        if (!error) {
          appliedStatus = candidate
          break
        }
        lastError = error.message
      }

      if (!appliedStatus) {
        return new Response(JSON.stringify({ error: lastError || 'Status update failed' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      return new Response(JSON.stringify({ success: true, appliedStatus }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Inbox function failed' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})

