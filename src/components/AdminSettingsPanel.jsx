import { useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { canManageSettings } from '../lib/adminRoles'
import { uploadProjectCoverImage } from '../lib/storageProjects'

const emptySettings = {
  contact_email: '',
  social_facebook: '',
  social_instagram: '',
  facebook_followers: '',
  instagram_followers: '',
  facebook_last_post_date: '',
  instagram_last_post_date: '',
  logo_url: '',
  cover_url: '',
}

function AdminSettingsPanel({ role }) {
  const canEdit = canManageSettings(role)
  const [form, setForm] = useState(emptySettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const { data, error: fetchError } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
      if (fetchError) {
        setError(fetchError.message)
      } else if (data) {
        setForm({
          contact_email: data.contact_email ?? '',
          social_facebook: data.social_facebook ?? '',
          social_instagram: data.social_instagram ?? '',
          facebook_followers: data.facebook_followers ?? '',
          instagram_followers: data.instagram_followers ?? '',
          facebook_last_post_date: data.facebook_last_post_date ?? '',
          instagram_last_post_date: data.instagram_last_post_date ?? '',
          logo_url: data.logo_url ?? '',
          cover_url: data.cover_url ?? '',
        })
        setError('')
      }
      setLoading(false)
    }
    load()
  }, [])

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const uploadAsset = async (key, file) => {
    if (!canEdit || !file) return
    setError('')
    try {
      const url = await uploadProjectCoverImage(file)
      setField(key, url)
    } catch (uploadError) {
      setError(uploadError?.message || 'Image upload failed.')
    }
  }

  const save = async (event) => {
    event.preventDefault()
    if (!canEdit) {
      setError('Only the owner can change settings.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    const payload = {
      id: 1,
      contact_email: form.contact_email.trim() || null,
      social_facebook: form.social_facebook.trim() || null,
      social_instagram: form.social_instagram.trim() || null,
      facebook_followers: form.facebook_followers === '' ? null : Number(form.facebook_followers),
      instagram_followers: form.instagram_followers === '' ? null : Number(form.instagram_followers),
      facebook_last_post_date: form.facebook_last_post_date || null,
      instagram_last_post_date: form.instagram_last_post_date || null,
      logo_url: form.logo_url.trim() || null,
      cover_url: form.cover_url.trim() || null,
      updated_at: new Date().toISOString(),
    }
    const { error: upsertError } = await supabase.from('site_settings').upsert(payload)
    setSaving(false)
    if (upsertError) {
      setError(upsertError.message)
      return
    }
    setSuccess('Settings saved.')
  }

  if (loading) {
    return (
      <section className="dashboard-table-section">
        <p className="dashboard-cell-muted">Loading settings...</p>
      </section>
    )
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header">
        <h2>Settings</h2>
        <p>
          {canEdit
            ? 'Owner-only site settings. Social snapshot numbers are entered manually.'
            : 'Settings are visible for reference. Only the owner can edit them.'}
        </p>
      </div>

      <form className="dashboard-add-form" onSubmit={save}>
        <div className="dashboard-form-grid">
          <div className="dashboard-field dashboard-field-span-2">
            <label htmlFor="settings-email">Contact email</label>
            <input
              id="settings-email"
              type="email"
              value={form.contact_email}
              onChange={(event) => setField('contact_email', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-facebook">Facebook link</label>
            <input
              id="settings-facebook"
              type="url"
              value={form.social_facebook}
              onChange={(event) => setField('social_facebook', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-instagram">Instagram link</label>
            <input
              id="settings-instagram"
              type="url"
              value={form.social_instagram}
              onChange={(event) => setField('social_instagram', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-fb-followers">Facebook followers (manual)</label>
            <input
              id="settings-fb-followers"
              type="number"
              min="0"
              value={form.facebook_followers}
              onChange={(event) => setField('facebook_followers', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-ig-followers">Instagram followers (manual)</label>
            <input
              id="settings-ig-followers"
              type="number"
              min="0"
              value={form.instagram_followers}
              onChange={(event) => setField('instagram_followers', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-fb-date">Facebook last post date (manual)</label>
            <input
              id="settings-fb-date"
              type="date"
              value={form.facebook_last_post_date}
              onChange={(event) => setField('facebook_last_post_date', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field">
            <label htmlFor="settings-ig-date">Instagram last post date (manual)</label>
            <input
              id="settings-ig-date"
              type="date"
              value={form.instagram_last_post_date}
              onChange={(event) => setField('instagram_last_post_date', event.target.value)}
              disabled={!canEdit}
            />
          </div>
          <div className="dashboard-field dashboard-field-span-2">
            <label htmlFor="settings-logo">Logo upload URL</label>
            <input
              id="settings-logo"
              type="url"
              value={form.logo_url}
              onChange={(event) => setField('logo_url', event.target.value)}
              disabled={!canEdit}
              placeholder="https://…"
            />
            {canEdit ? (
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => uploadAsset('logo_url', event.target.files?.[0])}
              />
            ) : null}
          </div>
          <div className="dashboard-field dashboard-field-span-2">
            <label htmlFor="settings-cover">Cover upload URL</label>
            <input
              id="settings-cover"
              type="url"
              value={form.cover_url}
              onChange={(event) => setField('cover_url', event.target.value)}
              disabled={!canEdit}
              placeholder="https://…"
            />
            {canEdit ? (
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => uploadAsset('cover_url', event.target.files?.[0])}
              />
            ) : null}
          </div>
          {canEdit ? (
            <div className="dashboard-form-actions dashboard-field-span-2">
              <button type="submit" className="dashboard-primary-btn" disabled={saving}>
                {saving ? 'Saving…' : 'Save settings'}
              </button>
            </div>
          ) : null}
        </div>
      </form>

      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}
      {success ? <p className="dashboard-feedback-success">{success}</p> : null}
    </section>
  )
}

export default AdminSettingsPanel
