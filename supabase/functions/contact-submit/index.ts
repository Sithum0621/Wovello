import { createClient } from 'npm:@supabase/supabase-js@2.57.4'
import { Resend } from 'npm:resend@4.0.0'
import { getResendConfig } from '../_shared/resendConfig.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const AUTO_REPLY_TEXT =
  'We received your message. One of our representatives will contact you shortly. Thank you for contacting us!'

type ContactSubmitPayload = {
  fullName?: string
  email?: string
  subject?: string
  message?: string
  source?: string
}

const ALLOWED_SOURCES = new Set(['website', 'facebook', 'instagram', 'email', 'other'])

function normalizeSource(value: string | undefined) {
  const source = String(value || '')
    .trim()
    .toLowerCase()
  return ALLOWED_SOURCES.has(source) ? source : 'website'
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const sanitize = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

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
    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Supabase server configuration is missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = (await request.json()) as ContactSubmitPayload
    const fullName = String(body.fullName || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const subject = String(body.subject || '').trim() || 'General Inquiry'
    const message = String(body.message || '').trim()

    if (!fullName || !email || !message) {
      return new Response(JSON.stringify({ error: 'Name, email, and message are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!isEmail(email)) {
      return new Response(JSON.stringify({ error: 'Invalid email address' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)
    const { error: insertError } = await supabaseAdmin.from('contact_submissions').insert([
      {
        full_name: fullName,
        email,
        subject,
        message,
        status: 'new',
        source: normalizeSource(body.source),
      },
    ])
    if (insertError) {
      return new Response(
        JSON.stringify({
          error: `Failed to save message: ${insertError.message}`,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const { apiKey: resendApiKey, fromEmail, notifyEmail } = getResendConfig()
    if (resendApiKey) {
      const resend = new Resend(resendApiKey)

      if (notifyEmail) {
        const { error: notifyError } = await resend.emails.send({
          from: fromEmail,
          to: [notifyEmail],
          subject: `New contact: ${subject}`,
          replyTo: email,
          html: `
            <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#030712;color:#e5ecff;padding:24px;border-radius:12px;max-width:640px;">
              <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9fb6dc;">Wovello Inbox</p>
              <h2 style="margin:0 0 12px 0;font-size:20px;color:#f5f8ff;">New contact submission</h2>
              <p style="margin:0 0 8px 0;color:#c8d3e8;"><strong>Name:</strong> ${sanitize(fullName)}</p>
              <p style="margin:0 0 8px 0;color:#c8d3e8;"><strong>Email:</strong> ${sanitize(email)}</p>
              <p style="margin:0 0 8px 0;color:#c8d3e8;"><strong>Subject:</strong> ${sanitize(subject)}</p>
              <p style="margin:0;color:#d5e0f3;line-height:1.7;white-space:pre-wrap;">${sanitize(message)}</p>
            </div>
          `,
        })
        if (notifyError) {
          console.error('Admin notify email failed:', notifyError)
        }
      }

      const { error: mailError } = await resend.emails.send({
        from: fromEmail,
        to: [email],
        subject: 'We received your message',
        html: `
          <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#030712;color:#e5ecff;padding:24px;border-radius:12px;max-width:580px;">
            <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9fb6dc;">Wovello</p>
            <h2 style="margin:0 0 12px 0;font-size:22px;color:#f5f8ff;">Message Received</h2>
            <p style="margin:0 0 12px 0;color:#c8d3e8;">Hello ${sanitize(fullName)},</p>
            <p style="margin:0 0 16px 0;color:#d5e0f3;line-height:1.7;">${sanitize(AUTO_REPLY_TEXT)}</p>
            <p style="margin:0;color:#8ea2bf;font-size:12px;">This is an automated response from Wovello.</p>
          </div>
        `,
      })

      if (mailError) {
        return new Response(
          JSON.stringify({
            success: true,
            warning: `Message saved, but auto-reply failed: ${mailError.message}`,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          },
        )
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to process contact message',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})

