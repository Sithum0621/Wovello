import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import supabase from '../supabaseClient.js'
import { setAdminVerifiedSession } from '../auth/adminSession'
import { useSeo } from '../hooks/useSeo'
import './Auth.css'

const RESEND_WAIT_SECONDS = 15
const AUTHORIZED_ADMIN_EMAIL = 'sithumpriyashan12@gmail.com'

function Auth() {
  useSeo({
    title: 'Admin Login',
    description: 'Secure admin access for Wovello.',
    path: '/login',
    noIndex: true,
  })

  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState('credentials')
  const [otpCode, setOtpCode] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [otpInfo, setOtpInfo] = useState('')
  const otpReceiverEmail = 'sithumpriyashan12@gmail.com'

  const canResend = useMemo(() => countdown === 0 && step === 'otp' && !loading, [countdown, step, loading])

  useEffect(() => {
    if (countdown <= 0) {
      return
    }
    const timer = window.setInterval(() => {
      setCountdown((previous) => (previous <= 1 ? 0 : previous - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [countdown])

  const generateOtp = () => `${Math.floor(100000 + Math.random() * 900000)}`

  const sendOtp = async (code) => {
    if (!otpReceiverEmail) {
      throw new Error('Secure login is temporarily unavailable. Please contact support.')
    }

    const { data, error: invokeError } = await supabase.functions.invoke('send-admin-otp', {
      body: {
        to: otpReceiverEmail,
        subject: 'Wovello Admin Verification Code',
        code,
      },
    })
    if (invokeError) {
      const status = invokeError?.context?.status
      if (status === 404) {
        throw new Error(
          'The Edge Function "send-admin-otp" was not found for this Supabase project URL. Deploy the function to this project or update VITE_SUPABASE_URL.',
        )
      }
      if (status === 401 || status === 403) {
        throw new Error('Edge Function authorization failed. Check your Supabase anon key configuration.')
      }
      const backendReason =
        data?.error ||
        invokeError?.context?.statusText ||
        invokeError?.message ||
        'We could not send your verification code right now. Please try again shortly.'
      throw new Error(backendReason)
    }
  }

  const moveToOtpStep = async () => {
    const generated = generateOtp()
    await sendOtp(generated)
    setOtpCode(generated)
    setOtpInput('')
    setStep('otp')
    setCountdown(RESEND_WAIT_SECONDS)
    setOtpInfo(`Verification code sent to ${otpReceiverEmail}.`)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setOtpInfo('')

    try {
      if (step === 'credentials') {
        const normalizedEmail = email.trim().toLowerCase()
        if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
          setError('Unauthorized admin account.')
          setLoading(false)
          return
        }

        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        })

        if (authError || !data?.user) {
          setError('Invalid email or password.')
          setLoading(false)
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('admin_profiles')
          .select('id, email, role')
          .eq('email', AUTHORIZED_ADMIN_EMAIL)
          .maybeSingle()

        if (profileError || !profile) {
          console.error('Admin profile lookup failed:', {
            table: 'admin_profiles',
            expectedEmail: AUTHORIZED_ADMIN_EMAIL,
            authUserId: data?.user?.id ?? null,
            authUserEmail: data?.user?.email ?? null,
            profileError,
            profile,
          })

          // Temporary testing bypass requested by user:
          // allow OTP flow for the authorized admin identity even if profile fetch is flaky.
          if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
            await supabase.auth.signOut()
            setError('Admin profile not found. Please contact support.')
            setLoading(false)
            return
          }
        }

        await moveToOtpStep()
        setLoading(false)
        return
      }

      if (otpInput.trim() !== otpCode) {
        setError('Invalid verification code.')
        setLoading(false)
        return
      }

      setAdminVerifiedSession()
      setLoading(false)
      navigate('/admin', { replace: true })
    } catch (submissionError) {
      setError(submissionError?.message || 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!canResend) return
    setLoading(true)
    setError('')
    setOtpInfo('')
    try {
      const generated = generateOtp()
      await sendOtp(generated)
      setOtpCode(generated)
      setCountdown(RESEND_WAIT_SECONDS)
      setOtpInfo(`New verification code sent to ${otpReceiverEmail}.`)
    } catch (resendError) {
      setError(resendError?.message || 'Unable to resend code right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-label="Wovello Authentication">
        <div className="auth-header">
          <p className="auth-brand">WOVELLO</p>
          <span className="auth-tag">Software Company Portal</span>
        </div>

        <h1>Admin Sign In</h1>
        <p className="auth-caption">
          Secure two-step verification for authorized Wovello administrators only.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {step === 'credentials' ? (
              <motion.div
                key="credentials-step"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="auth-step"
              >
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@wovello.com"
                  required
                />

                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? 'Checking credentials...' : 'Continue to Verification'}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="otp-step"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="auth-step"
              >
                <label htmlFor="otp-code">Verification Code</label>
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otpInput}
                  onChange={(event) =>
                    setOtpInput(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="Enter 6-digit code"
                  required
                />

                <button type="submit" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify & Access Dashboard'}
                </button>

                <button type="button" className="auth-resend-btn" onClick={handleResend} disabled={!canResend}>
                  {countdown > 0 ? `Resend Code in ${countdown}s` : 'Resend Code'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {otpInfo ? <p className="auth-notice auth-success">{otpInfo}</p> : null}
        {error ? <p className="auth-notice auth-error">{error}</p> : null}
      </section>
    </main>
  )
}

export default Auth
