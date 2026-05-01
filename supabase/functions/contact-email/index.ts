import { Resend } from 'npm:resend@4.0.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const AUTO_REPLY_TEXT =
  'We received your message. One of our representatives will contact you shortly. Thank you for contacting us!'

type ContactEmailPayload = {
  type?: 'auto_responder' | 'reply'
  to?: string
  senderName?: string
  subject?: string
  message?: string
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
    const resendApiKey = Deno.env.get('RESEND_API_KEY') || Deno.env.get('VITE_RESEND_API_KEY')
    const fromEmail = Deno.env.get('CONTACT_FROM_EMAIL') || 'Wovello <admin@wovello.com>'
    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: 'RESEND_API_KEY is not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const payload = (await request.json()) as ContactEmailPayload
    const type = payload.type
    const to = String(payload.to || '').trim().toLowerCase()
    if (!to || !isEmail(to)) {
      return new Response(JSON.stringify({ error: 'Valid recipient email is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (type !== 'auto_responder' && type !== 'reply') {
      return new Response(JSON.stringify({ error: 'Invalid email type' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const resend = new Resend(resendApiKey)

    let subject = ''
    let html = ''
    if (type === 'auto_responder') {
      const senderName = String(payload.senderName || '').trim()
      subject = 'We received your message'
      html = `
        <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#030712;color:#e5ecff;padding:24px;border-radius:12px;max-width:580px;">
          <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9fb6dc;">Wovello</p>
          <h2 style="margin:0 0 12px 0;font-size:22px;color:#f5f8ff;">Message Received</h2>
          <p style="margin:0 0 12px 0;color:#c8d3e8;">Hello ${sanitize(senderName || 'there')},</p>
          <p style="margin:0 0 16px 0;color:#d5e0f3;line-height:1.7;">${sanitize(AUTO_REPLY_TEXT)}</p>
          <p style="margin:0;color:#8ea2bf;font-size:12px;">This is an automated response from Wovello.</p>
        </div>
      `
    } else {
      const customSubject = String(payload.subject || '').trim()
      const customMessage = String(payload.message || '').trim()
      if (!customSubject || !customMessage) {
        return new Response(JSON.stringify({ error: 'Reply subject and message are required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      subject = customSubject
      html = `
        <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#030712;color:#e5ecff;padding:24px;border-radius:12px;max-width:640px;">
          <p style="margin:0 0 12px 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#9fb6dc;">Wovello Support</p>
          <div style="margin:0;color:#d5e0f3;line-height:1.75;white-space:pre-wrap;">${sanitize(customMessage)}</div>
        </div>
      `
    }

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject,
      html,
    })

    if (error) {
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

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to send contact email',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})

