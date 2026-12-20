import { useState } from 'react'
import supabase from '../supabaseClient'
import { downloadTextFile } from '../lib/exportData'
import { writeAuditLog } from '../lib/auditLog'

function AdminExportPanel({ role, actorId, submissions }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const exportAll = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    const [projectsRes, blogsRes, queueRes, draftsRes, settingsRes] = await Promise.all([
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('blogs').select('*').order('created_at', { ascending: false }),
      supabase.from('content_queue').select('*').order('created_at', { ascending: false }),
      supabase.from('inquiry_drafts').select('id, inquiry_id, body, status, created_by, created_at'),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ])

    const firstError =
      projectsRes.error || blogsRes.error || queueRes.error || draftsRes.error || settingsRes.error
    if (firstError) {
      setError(firstError.message)
      setLoading(false)
      return
    }

    const payload = {
      exported_at: new Date().toISOString(),
      headline_stats: {
        inquiries: submissions.length,
        projects: (projectsRes.data ?? []).length,
        blogs: (blogsRes.data ?? []).length,
        content_queue: (queueRes.data ?? []).length,
        inquiry_drafts: (draftsRes.data ?? []).length,
      },
      inquiries: submissions.map((row) => ({
        id: row.id,
        name: row.full_name,
        email: row.email,
        subject: row.subject,
        message: row.message,
        date: row.created_at,
        status: row.status || 'new',
        source: row.source || 'website',
      })),
      inquiry_drafts: draftsRes.data ?? [],
      projects: projectsRes.data ?? [],
      blogs: blogsRes.data ?? [],
      content_queue: queueRes.data ?? [],
      settings: settingsRes.data
        ? {
            contact_email: settingsRes.data.contact_email,
            social_facebook: settingsRes.data.social_facebook,
            social_instagram: settingsRes.data.social_instagram,
            facebook_followers: settingsRes.data.facebook_followers,
            instagram_followers: settingsRes.data.instagram_followers,
            facebook_last_post_date: settingsRes.data.facebook_last_post_date,
            instagram_last_post_date: settingsRes.data.instagram_last_post_date,
            logo_url: settingsRes.data.logo_url,
            cover_url: settingsRes.data.cover_url,
          }
        : null,
    }

    downloadTextFile(
      `wovello-export-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json',
    )

    await writeAuditLog({
      action: 'export',
      entity: 'all_data',
      entityId: 'json',
      actorId,
      actorRole: role,
    })
    await supabase.functions.invoke('contact-inbox-admin', {
      body: { action: 'log_export', format: 'json', scope: 'all_data' },
    })

    setSuccess('Export downloaded. No secrets or environment values are included.')
    setLoading(false)
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header">
        <h2>Data export</h2>
        <p>Download inquiries, projects, blogs, content queue, and headline stats as JSON.</p>
      </div>
      <div className="dashboard-toolbar">
        <button type="button" className="dashboard-primary-btn" onClick={exportAll} disabled={loading}>
          {loading ? 'Preparing export…' : 'Export all data (JSON)'}
        </button>
      </div>
      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}
      {success ? <p className="dashboard-feedback-success">{success}</p> : null}
    </section>
  )
}

export default AdminExportPanel
