import { useState } from 'react'
import supabase from '../supabaseClient'
import './ProjectInquiryForm.css'

const PROJECT_TYPES = [
  'Custom Software',
  'Business Management System',
  'SaaS Product',
  'AI Solution',
  'Web Application',
  'Mobile Application',
  'Other',
]

const INITIAL = {
  fullName: '',
  company: '',
  email: '',
  phone: '',
  projectType: 'Custom Software',
  lookingToBuild: '',
  challenge: '',
  timeline: '',
  budget: '',
}

function buildInquiryMessage(form) {
  const lines = [
    form.lookingToBuild.trim(),
    '',
    `Company: ${form.company.trim() || '—'}`,
    `Phone: ${form.phone.trim() || '—'}`,
    `Project type: ${form.projectType}`,
    `Current challenge: ${form.challenge.trim() || '—'}`,
    `Expected timeline: ${form.timeline.trim() || '—'}`,
    `Estimated budget: ${form.budget.trim() || '—'}`,
  ]
  return lines.join('\n').trim()
}

function ProjectInquiryForm({ idPrefix = 'inquiry', submitLabel = 'Tell Us About Your Project' }) {
  const [formData, setFormData] = useState(INITIAL)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const onChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setStatus({ type: '', message: '' })

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.lookingToBuild.trim()) {
      setStatus({
        type: 'error',
        message: 'Please complete your name, email, and what you want to build.',
      })
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: `${formData.projectType} inquiry${formData.company.trim() ? ` — ${formData.company.trim()}` : ''}`,
        message: buildInquiryMessage(formData),
      }

      const { data, error } = await supabase.functions.invoke('contact-submit', { body: payload })
      if (error) throw error
      if (data?.error) throw new Error(data.error)

      setStatus({
        type: 'success',
        message: 'Thanks — we received your project brief and will respond shortly.',
      })
      setFormData(INITIAL)
    } catch (submitError) {
      setStatus({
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
    <form className="project-inquiry-form" onSubmit={onSubmit} noValidate>
      <div className="project-inquiry-grid">
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-name`}>Name</label>
          <input
            id={`${idPrefix}-name`}
            name="fullName"
            type="text"
            autoComplete="name"
            value={formData.fullName}
            onChange={onChange}
            required
          />
        </div>
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-company`}>Company</label>
          <input
            id={`${idPrefix}-company`}
            name="company"
            type="text"
            autoComplete="organization"
            value={formData.company}
            onChange={onChange}
          />
        </div>
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={onChange}
            required
          />
        </div>
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-phone`}>Phone (optional)</label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            value={formData.phone}
            onChange={onChange}
          />
        </div>
        <div className="project-inquiry-field project-inquiry-field--full">
          <label htmlFor={`${idPrefix}-type`}>Project Type</label>
          <select
            id={`${idPrefix}-type`}
            name="projectType"
            value={formData.projectType}
            onChange={onChange}
          >
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="project-inquiry-field project-inquiry-field--full">
          <label htmlFor={`${idPrefix}-build`}>What are you looking to build?</label>
          <textarea
            id={`${idPrefix}-build`}
            name="lookingToBuild"
            rows={4}
            value={formData.lookingToBuild}
            onChange={onChange}
            required
          />
        </div>
        <div className="project-inquiry-field project-inquiry-field--full">
          <label htmlFor={`${idPrefix}-challenge`}>Current Business Challenge</label>
          <textarea
            id={`${idPrefix}-challenge`}
            name="challenge"
            rows={3}
            value={formData.challenge}
            onChange={onChange}
          />
        </div>
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-timeline`}>Expected Timeline</label>
          <input
            id={`${idPrefix}-timeline`}
            name="timeline"
            type="text"
            placeholder="e.g. 3–6 months"
            value={formData.timeline}
            onChange={onChange}
          />
        </div>
        <div className="project-inquiry-field">
          <label htmlFor={`${idPrefix}-budget`}>Estimated Budget (optional)</label>
          <input
            id={`${idPrefix}-budget`}
            name="budget"
            type="text"
            placeholder="Optional range"
            value={formData.budget}
            onChange={onChange}
          />
        </div>
      </div>

      {status.message ? (
        <p
          className={`project-inquiry-status ${status.type === 'error' ? 'is-error' : 'is-success'}`}
          role="status"
        >
          {status.message}
        </p>
      ) : null}

      <button type="submit" className="project-inquiry-submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : submitLabel}
      </button>
    </form>
  )
}

export default ProjectInquiryForm
