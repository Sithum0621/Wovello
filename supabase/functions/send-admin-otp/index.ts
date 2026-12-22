import { createClient } from 'npm:@supabase/supabase-js@2.57.4'
import { Resend } from 'npm:resend@4.0.0'
import { getAdminOtpFromEmail, getResendConfig } from '../_shared/resendConfig.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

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

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false },
    })
    const {
      data: { user },
      error: userError,
    } = await authClient.auth.getUser()
    if (userError || !user?.email) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
    const { data: adminById } = await adminClient
      .from('admin_profiles')
      .select('id, email, role')
      .eq('id', user.id)
      .maybeSingle()
    let profile = adminById
    if (!profile) {
      const { data: adminByEmail } = await adminClient
        .from('admin_profiles')
        .select('id, email, role')
        .eq('email', user.email)
        .maybeSingle()
      profile = adminByEmail
    }

    const role = String(profile?.role || '').toLowerCase()
    if (!profile || (role !== 'owner' && role !== 'admin')) {
      return new Response(JSON.stringify({ error: 'OTP is only available for owner and admin accounts' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { apiKey: resendApiKey } = getResendConfig()
    const fromEmail = getAdminOtpFromEmail()
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY is not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { subject, code } = await request.json()
    const to = user.email

    if (!code || !/^\d{6}$/.test(String(code))) {
      return new Response(JSON.stringify({ error: 'Invalid payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const resend = new Resend(resendApiKey)
    try {
      const { error } = await resend.emails.send({
        from: fromEmail,
        to: [String(to)],
        subject: String(subject || 'Wovello Admin Verification Code'),
        html: `
          <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;border-radius:12px;max-width:520px;">
            <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#2563eb;">Wovello Security</p>
            <h2 style="margin:0 0 12px 0;font-size:22px;color:#0f172a;">Admin Verification Code</h2>
            <p style="margin:0 0 14px 0;color:#334155;">Use this one-time code to complete your sign in:</p>
            <p style="margin:0 0 12px 0;font-size:32px;font-weight:700;letter-spacing:0.18em;color:#7c3aed;">${String(code)}</p>
            <p style="margin:0;color:#64748b;font-size:12px;">This code is intended for authorized Wovello admin access only.</p>
          </div>
        `,
      })

      if (error) {
        console.error('Resend API error:', error)
        return new Response(
          JSON.stringify({
            error: error.message || 'Resend rejected the request',
            code: error.name ?? 'ResendError',
          }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }
    } catch (error) {
      console.error('Resend send exception:', error)
      return new Response(
        JSON.stringify({
          error: error instanceof Error ? error.message : 'Resend email send failed',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('send-admin-otp failed:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to send OTP email',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
