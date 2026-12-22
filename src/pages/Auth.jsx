import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import supabase from '../supabaseClient.js'
import { setAdminVerifiedSession } from '../auth/adminSession'
import { fetchAdminProfile } from '../lib/adminProfile'
import {
  AGENT_SKIPS_EMAIL_OTP,
  MIN_AGENT_PASSWORD_LENGTH,
  isAdminAgent,
  isAdminManager,
} from '../lib/adminRoles'
import { useSeo } from '../hooks/useSeo'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import './Auth.css'

const RESEND_WAIT_SECONDS = 15

function Auth() {
  useSeo({
    title: 'Admin Login',
    description: 'Secure admin access for Wovello.',
    path: '/login',
    noIndex: true,
  })

  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState('credentials')
  const [otpCode, setOtpCode] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [otpInfo, setOtpInfo] = useState('')
  const [otpReceiverEmail, setOtpReceiverEmail] = useState('')

  const canResend = useMemo(() => countdown === 0 && step === 'otp' && !loading, [countdown, step, loading])
  const motionProps = reduceMotion
    ? { initial: false, animate: { opacity: 1, y: 0 }, exit: { opacity: 1, y: 0 } }
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
        transition: { duration: 0.24 },
      }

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

  const rejectAccess = async (message) => {
    await supabase.auth.signOut()
    setError(message)
    setLoading(false)
  }

  const sendOtp = async (code, toEmail) => {
    if (!toEmail) {
      throw new Error('Secure login is temporarily unavailable. Please contact support.')
    }

    const { data, error: invokeError } = await supabase.functions.invoke('send-admin-otp', {
      body: {
        to: toEmail,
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

  const moveToOtpStep = async (receiverEmail) => {
    const generated = generateOtp()
    await sendOtp(generated, receiverEmail)
    setOtpReceiverEmail(receiverEmail)
    setOtpCode(generated)
    setOtpInput('')
    setStep('otp')
    setCountdown(RESEND_WAIT_SECONDS)
    setOtpInfo(`Verification code sent to ${receiverEmail}.`)
  }

  const finishLogin = () => {
    setAdminVerifiedSession()
    setLoading(false)
    navigate('/admin', { replace: true })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setOtpInfo('')

    try {
      if (step === 'credentials') {
        const normalizedEmail = email.trim().toLowerCase()

        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        })

        if (authError || !data?.user) {
          setError('Invalid email or password.')
          setLoading(false)
          return
        }

        const { profile, error: profileError } = await fetchAdminProfile(data.user)
        if (profileError) {
          await rejectAccess('Admin profile lookup failed. Please try again or contact the owner.')
          return
        }
        if (!profile || !profile.role) {
          await rejectAccess('No admin profile found for this account. Access denied.')
          return
        }

        if (isAdminAgent(profile.role)) {
          if (password.length < MIN_AGENT_PASSWORD_LENGTH) {
            await rejectAccess(
              `Agent accounts must use a password of at least ${MIN_AGENT_PASSWORD_LENGTH} characters.`,
            )
            return
          }
          if (AGENT_SKIPS_EMAIL_OTP) {
            finishLogin()
            return
          }
        }

        if (!isAdminManager(profile.role) && !isAdminAgent(profile.role)) {
          await rejectAccess('This account does not have a supported admin role.')
          return
        }

        await moveToOtpStep(data.user.email || normalizedEmail)
        setLoading(false)
        return
      }

      if (otpInput.trim() !== otpCode) {
        setError('Invalid verification code.')
        setLoading(false)
        return
      }

      finishLogin()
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
      await sendOtp(generated, otpReceiverEmail)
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
          <img src={wovelloLogoLight} alt="Wovello" className="auth-logo" width={150} height={34} />
          <span className="auth-tag">Admin portal</span>
        </div>

        <h1>Admin Sign In</h1>
        <p className="auth-caption">
          Owner and admin accounts use email verification. Agent accounts sign in with a long password.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {step === 'credentials' ? (
              <motion.div key="credentials-step" className="auth-step" {...motionProps}>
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
                  {loading ? 'Checking credentials...' : 'Continue'}
                </button>
              </motion.div>
            ) : (
              <motion.div key="otp-step" className="auth-step" {...motionProps}>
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
