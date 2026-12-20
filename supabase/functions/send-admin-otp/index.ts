import { Resend } from 'npm:resend@4.0.0'
import { getAdminOtpFromEmail, getResendConfig } from '../_shared/resendConfig.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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
    const { apiKey: resendApiKey } = getResendConfig()
    const fromEmail = getAdminOtpFromEmail()
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY is not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { to, subject, code } = await request.json()

    if (!to || !code || !/^\d{6}$/.test(String(code))) {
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
          <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#030712;color:#e5ecff;padding:24px;border-radius:12px;max-width:520px;">
            <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9fb6dc;">Wovello Security</p>
            <h2 style="margin:0 0 12px 0;font-size:22px;color:#f5f8ff;">Admin Verification Code</h2>
            <p style="margin:0 0 14px 0;color:#c8d3e8;">Use this one-time code to complete your sign in:</p>
            <p style="margin:0 0 12px 0;font-size:32px;font-weight:700;letter-spacing:0.18em;color:#deff9a;">${String(code)}</p>
            <p style="margin:0;color:#8ea2bf;font-size:12px;">This code is intended for authorized Wovello admin access only.</p>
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
