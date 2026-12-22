import { useCallback, useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import { isAdminAgent, isAdminManager } from '../lib/adminRoles'

const emptyForm = {
  title: '',
  channel: 'facebook',
  caption: '',
  imageUrl: '',
  scheduledFor: '',
}

function formatDate(dateValue) {
  return dateValue
    ? new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(dateValue))
    : '-'
}

function AdminContentQueuePanel({ role, actorId }) {
  const manager = isAdminManager(role)
  const agent = isAdminAgent(role)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('content_queue')
      .select('id, title, channel, caption, image_url, status, scheduled_for, created_by, created_at')
      .order('created_at', { ascending: false })
    if (fetchError) {
      setError(fetchError.message)
      setRows([])
    } else {
      setError('')
      setRows(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const createDraft = async (event) => {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) {
      setError('Please enter a title.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    const { error: insertError } = await supabase.from('content_queue').insert({
      title,
      channel: form.channel,
      caption: form.caption.trim() || null,
      image_url: form.imageUrl.trim() || null,
      status: 'draft',
      scheduled_for: form.scheduledFor ? new Date(form.scheduledFor).toISOString() : null,
      created_by: actorId || null,
    })
    setSaving(false)
    if (insertError) {
      setError(insertError.message)
      return
    }
    setForm(emptyForm)
    setSuccess('Draft queue item saved. It is not posted automatically.')
    load()
  }

  const updateStatus = async (row, status) => {
    if (!manager) {
      setError('Only owner or admin can approve or mark queue items as posted.')
      return
    }
    const { error: updateError } = await supabase.from('content_queue').update({ status }).eq('id', row.id)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setSuccess(`Queue item marked ${status}. Nothing was posted automatically.`)
    load()
  }

  const deleteItem = async (row) => {
    if (!manager) {
      setError('Your role cannot delete queue items.')
      return
    }
    const ok = window.confirm(`Delete “${row.title}”? This cannot be undone.`)
    if (!ok) return
    const { error: deleteError } = await supabase.from('content_queue').delete().eq('id', row.id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setSuccess(`Deleted “${row.title}”.`)
    load()
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header">
        <h2>Content calendar</h2>
        <p>
          {agent
            ? 'Create draft Facebook, Instagram, or blog items for approval.'
            : 'Approve drafts and mark items posted after you publish them yourself.'}
        </p>
      </div>

      <div className="dashboard-add-panel">
        <h3>New draft</h3>
        <form className="dashboard-add-form" onSubmit={createDraft}>
          <div className="dashboard-form-grid">
            <div className="dashboard-field">
              <label htmlFor="queue-title">Title</label>
              <input
                id="queue-title"
                value={form.title}
                onChange={(event) => setField('title', event.target.value)}
                required
              />
            </div>
            <div className="dashboard-field">
              <label htmlFor="queue-channel">Channel</label>
              <select
                id="queue-channel"
                value={form.channel}
                onChange={(event) => setField('channel', event.target.value)}
              >
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="blog">Blog</option>
              </select>
            </div>
            <div className="dashboard-field dashboard-field-span-2">
              <label htmlFor="queue-caption">Caption / body</label>
              <textarea
                id="queue-caption"
                rows={4}
                value={form.caption}
                onChange={(event) => setField('caption', event.target.value)}
              />
            </div>
            <div className="dashboard-field">
              <label htmlFor="queue-image">Image URL</label>
              <input
                id="queue-image"
                type="url"
                value={form.imageUrl}
                onChange={(event) => setField('imageUrl', event.target.value)}
              />
            </div>
            <div className="dashboard-field">
              <label htmlFor="queue-scheduled">Scheduled for</label>
              <input
                id="queue-scheduled"
                type="datetime-local"
                value={form.scheduledFor}
                onChange={(event) => setField('scheduledFor', event.target.value)}
              />
            </div>
            <div className="dashboard-form-actions dashboard-field-span-2">
              <button type="submit" className="dashboard-primary-btn" disabled={saving}>
                {saving ? 'Saving…' : 'Save draft'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}
      {success ? <p className="dashboard-feedback-success">{success}</p> : null}

      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Channel</th>
              <th>Status</th>
              <th>Scheduled</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="dashboard-cell-muted">
                  Loading content queue...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="dashboard-cell-muted">
                  No queue items yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.channel}</td>
                  <td>{row.status}</td>
                  <td>{formatDate(row.scheduled_for)}</td>
                  <td>{formatDate(row.created_at)}</td>
                  <td className="dashboard-table-actions-cell">
                    {manager ? (
                      <div className="dashboard-table-actions">
                        <button
                          type="button"
                          className="menu-item"
                          onClick={() => updateStatus(row, 'approved')}
                          disabled={row.status !== 'draft'}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="menu-item"
                          onClick={() => updateStatus(row, 'posted')}
                          disabled={row.status === 'posted'}
                        >
                          Mark posted
                        </button>
                        <button
                          type="button"
                          className="menu-item dashboard-action-delete"
                          onClick={() => deleteItem(row)}
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="dashboard-cell-muted">Draft only</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminContentQueuePanel
