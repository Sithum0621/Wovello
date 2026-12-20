export type ResendConfig = {
  apiKey: string
  fromEmail: string
  notifyEmail: string
}

export function getResendConfig(): ResendConfig {
  return {
    apiKey: Deno.env.get('RESEND_API_KEY') ?? '',
    fromEmail: Deno.env.get('CONTACT_FROM_EMAIL') ?? 'Wovello <info@wovello.com>',
    notifyEmail: Deno.env.get('CONTACT_NOTIFY_EMAIL') ?? 'info@wovello.com',
  }
}

export function getAdminOtpFromEmail(): string {
  return Deno.env.get('ADMIN_OTP_FROM_EMAIL') ?? 'Wovello Admin <admin@wovello.com>'
}
