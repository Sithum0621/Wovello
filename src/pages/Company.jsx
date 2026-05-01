import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import supabase from '../supabaseClient'
import './Company.css'

const sectionIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

function Company() {
  const location = useLocation()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState({ type: '', message: '' })

  useEffect(() => {
    const id = location.hash?.replace('#', '')
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash])

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitStatus({ type: '', message: '' })

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
      setSubmitStatus({
        type: 'error',
        message: 'Please complete your name, email, and project brief before sending.',
      })
      return
    }

    if (!isValidEmail(formData.email)) {
      setSubmitStatus({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim() || 'General Inquiry',
        message: formData.message.trim(),
      }

      const { data, error } = await supabase.functions.invoke('contact-submit', {
        body: payload,
      })

      if (error) throw error
      if (data?.error) throw new Error(data.error)

      setSubmitStatus({
        type: 'success',
        message: 'Message sent successfully. Our team will contact you shortly.',
      })
      setFormData({ fullName: '', email: '', subject: '', message: '' })
    } catch (submitError) {
      setSubmitStatus({
        type: 'error',
        message:
          submitError instanceof Error
            ? submitError.message
            : 'Unable to send right now. Please try again in a moment.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="company-page">
      <div className="company-mesh company-mesh-blue" aria-hidden="true" />
      <div className="company-mesh company-mesh-lime" aria-hidden="true" />

      <Navbar />

      <section id="about" className="company-section company-about">
        <motion.div
          className="company-intro glass-company"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
        >
          <p className="company-kicker">Company</p>
          <h1>About Wovello</h1>
          <p>
            Wovello is a high-end software engineering firm building secure digital platforms,
            AI-powered systems, and cloud-native products for ambitious organizations.
          </p>
        </motion.div>

        <div className="company-about-grid">
          <motion.article
            className="company-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Vision</h3>
            <p>
              To lead the next generation of software solutions by setting the standard for premium
              digital engineering and product excellence.
            </p>
          </motion.article>
          <motion.article
            className="company-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Mission</h3>
            <p>
              Deliver premium, secure, and high-performance software experiences that drive
              measurable growth and long-term resilience for every client.
            </p>
          </motion.article>
          <motion.article
            className="company-card company-visual-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Innovation Visual</h3>
            <div className="company-visual-orb" aria-hidden="true" />
            <p>Abstract 3D-inspired system visualization placeholder.</p>
          </motion.article>
        </div>
      </section>

      <section id="contact" className="company-section company-contact">
        <motion.div
          className="glass-company company-contact-wrap"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <h2>Contact Us</h2>
          <p>Share your product brief and our team will respond with a strategic next step.</p>
          <form className="company-contact-form" onSubmit={handleSubmit}>
            <label htmlFor="company-name">Name</label>
            <input
              id="company-name"
              name="fullName"
              type="text"
              placeholder="Your name"
              value={formData.fullName}
              onChange={handleInputChange}
              required
            />
            <label htmlFor="company-email">Email</label>
            <input
              id="company-email"
              name="email"
              type="email"
              placeholder="you@company.com"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
            <label htmlFor="company-subject">Subject</label>
            <input
              id="company-subject"
              name="subject"
              type="text"
              placeholder="What would you like to discuss?"
              value={formData.subject}
              onChange={handleInputChange}
            />
            <label htmlFor="company-brief">Project Brief</label>
            <textarea
              id="company-brief"
              name="message"
              placeholder="Describe goals, scope, and timeline..."
              value={formData.message}
              onChange={handleInputChange}
              required
            />
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
            {submitStatus.message ? (
              <p
                className={`company-form-feedback ${
                  submitStatus.type === 'success' ? 'company-form-feedback-success' : 'company-form-feedback-error'
                }`}
                role="status"
                aria-live="polite"
              >
                {submitStatus.message}
              </p>
            ) : null}
          </form>
        </motion.div>
      </section>

      <section id="legal" className="company-section company-legal">
        <motion.article
          className="glass-company company-legal-wrap"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <h2>Privacy & Policies</h2>
          <div className="company-legal-content">
            <h3>Privacy Policy</h3>
            <p>
              Wovello protects client and user data with encryption, access controls, and monitored
              infrastructure practices. We collect only the information required to deliver contracted
              services and maintain reliable software operations.
            </p>
            <p>
              We maintain strict confidentiality on project assets, source code, architecture, and
              proprietary business logic. No confidential material is disclosed outside authorized
              delivery workflows.
            </p>
            <h3>Terms of Service</h3>
            <p>
              Upon full payment and unless otherwise agreed in writing, final custom software
              deliverables are transferred to the client. Wovello retains ownership of pre-existing
              internal frameworks and reusable non-client-specific tooling.
            </p>
            <p>
              We may use secure third-party cloud providers, including platforms such as Supabase,
              Vercel, and comparable enterprise vendors, to host and operate production systems under
              industry-standard security controls.
            </p>
          </div>
        </motion.article>
      </section>

      <Footer />
    </main>
  )
}

export default Company
