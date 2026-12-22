import { useMemo, useState } from 'react'
import supabase from '../supabaseClient'
import { allowedInquiryStatuses, isAdminAgent, isAdminManager } from '../lib/adminRoles'
import { inquirySourceLabel } from '../lib/inquirySources'
import { downloadTextFile, toCsv } from '../lib/exportData'
import { writeAuditLog } from '../lib/auditLog'

const INQUIRY_COLUMNS = [
  { label: 'Name', value: (row) => row.full_name },
  { label: 'Email', value: (row) => row.email },
  { label: 'Subject', value: (row) => row.subject },
  { label: 'Message', value: (row) => row.message },
  { label: 'Date', value: (row) => row.created_at },
  { label: 'Status', value: (row) => row.status || 'new' },
  { label: 'Source', value: (row) => inquirySourceLabel(row.source) },
]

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

function AdminInquiriesPanel({
  role,
  actorId,
  submissions,
  loading,
  error,
  onRefresh,
  onStatusChange,
  statusSavingId,
}) {
  const manager = isAdminManager(role)
  const agent = isAdminAgent(role)
  const statuses = allowedInquiryStatuses(role)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [draftInquiry, setDraftInquiry] = useState(null)
  const [draftBody, setDraftBody] = useState('')
  const [drafts, setDrafts] = useState([])
  const [draftError, setDraftError] = useState('')
  const [draftSuccess, setDraftSuccess] = useState('')
  const [savingDraft, setSavingDraft] = useState(false)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return submissions.filter((item) => {
      const status = item.status || 'new'
      if (filter !== 'all' && status !== filter) return false
      if (!query) return true
      return [item.full_name, item.email]
        .map((value) => String(value || '').toLowerCase())
        .some((value) => value.includes(query))
    })
  }, [submissions, filter, search])

  const openDraftEditor = async (submission) => {
    setDraftInquiry(submission)
    setDraftBody('')
    setDraftError('')
    setDraftSuccess('')
    const { data, error: invokeError } = await supabase.functions.invoke('contact-inbox-admin', {
      body: { action: 'list_drafts', submissionId: submission.id },
    })
    if (invokeError || data?.error) {
      setDrafts([])
      setDraftError(data?.error || invokeError?.message || 'Unable to load draft replies.')
      return
    }
    setDrafts(data?.drafts ?? [])
    const latest = (data?.drafts ?? [])[0]
    if (latest?.body) setDraftBody(latest.body)
  }

  const saveDraft = async (event) => {
    event.preventDefault()
    if (!draftInquiry) return
    const body = draftBody.trim()
    if (!body) {
      setDraftError('Write a draft reply before saving.')
      return
    }
    setSavingDraft(true)
    setDraftError('')
    setDraftSuccess('')
    const { data, error: invokeError } = await supabase.functions.invoke('contact-inbox-admin', {
      body: {
        action: 'save_draft',
        submissionId: draftInquiry.id,
        body,
      },
    })
    setSavingDraft(false)
    if (invokeError || data?.error) {
      setDraftError(data?.error || invokeError?.message || 'Unable to save draft reply.')
      return
    }
    setDraftSuccess('Draft reply saved. This does not send email.')
    if (agent && (draftInquiry.status || 'new') !== 'drafted') {
      await onStatusChange(draftInquiry, 'drafted')
    }
    await openDraftEditor(draftInquiry)
    onRefresh?.()
  }

  const updateDraftStatus = async (draft, nextStatus) => {
    if (!manager) {
      setDraftError('Only owner or admin can approve or mark a draft as sent.')
      return
    }
    const { data, error: invokeError } = await supabase.functions.invoke('contact-inbox-admin', {
      body: {
        action: 'update_draft_status',
        draftId: draft.id,
        status: nextStatus,
      },
    })
    if (invokeError || data?.error) {
      setDraftError(data?.error || invokeError?.message || 'Unable to update draft status.')
      return
    }
    setDraftSuccess(
      nextStatus === 'sent'
        ? 'Marked as sent. Send the email from your own mailbox first.'
        : 'Draft status updated.',
    )
    await openDraftEditor(draftInquiry)
  }

  const exportInquiries = async (format) => {
    const stamp = new Date().toISOString().slice(0, 10)
    if (format === 'csv') {
      downloadTextFile(`wovello-inquiries-${stamp}.csv`, toCsv(filtered, INQUIRY_COLUMNS), 'text/csv;charset=utf-8')
    } else {
      downloadTextFile(
        `wovello-inquiries-${stamp}.json`,
        JSON.stringify(
          filtered.map((row) => ({
            id: row.id,
            name: row.full_name,
            email: row.email,
            subject: row.subject,
            message: row.message,
            date: row.created_at,
            status: row.status || 'new',
            source: inquirySourceLabel(row.source),
          })),
          null,
          2,
        ),
        'application/json',
      )
    }

    await writeAuditLog({
      action: 'export',
      entity: 'contact_submissions',
      entityId: format,
      actorId,
      actorRole: role,
    })
    await supabase.functions.invoke('contact-inbox-admin', {
      body: { action: 'log_export', format, scope: 'inquiries' },
    })
  }

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header dashboard-table-header-with-action">
        <div>
          <h2>Inquiries</h2>
          <p>Filter by status, search by name or email, and save draft replies without sending mail.</p>
        </div>
        <div className="dashboard-toolbar">
          <button type="button" className="menu-item" onClick={() => exportInquiries('csv')}>
            Export CSV
          </button>
          <button type="button" className="menu-item" onClick={() => exportInquiries('json')}>
            Export JSON
          </button>
        </div>
      </div>

      <div className="dashboard-toolbar">
        <input
          className="dashboard-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or email"
          aria-label="Search inquiries by name or email"
        />
        <div className="dashboard-inbox-filters" role="tablist" aria-label="Inquiry status filters">
          {['all', 'new', 'read', 'drafted', 'replied', 'won', 'lost'].map((status) => (
            <button
              key={status}
              type="button"
              className={`menu-item${filter === status ? ' menu-item-active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status === 'all' ? 'All' : status[0].toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}

      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Source</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="dashboard-cell-muted">
                  Loading inquiries...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="dashboard-cell-muted">
                  No inquiries match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((submission) => (
                <tr key={submission.id}>
                  <td>{submission.full_name ?? '-'}</td>
                  <td>{submission.email ?? '-'}</td>
                  <td>{submission.subject ?? '-'}</td>
                  <td className="dashboard-message-cell">{submission.message ?? '-'}</td>
                  <td>{formatDate(submission.created_at)}</td>
                  <td>
                    <select
                      className="dashboard-status-select"
                      value={submission.status || 'new'}
                      disabled={statusSavingId === submission.id}
                      onChange={(event) => onStatusChange(submission, event.target.value)}
                      aria-label={`Status for ${submission.full_name || 'inquiry'}`}
                    >
                      {(manager
                        ? ['new', 'read', 'drafted', 'replied', 'won', 'lost']
                        : Array.from(new Set([submission.status || 'new', ...statuses]))
                      ).map((status) => (
                        <option
                          key={status}
                          value={status}
                          disabled={agent && status !== 'drafted' && status !== (submission.status || 'new')}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{inquirySourceLabel(submission.source)}</td>
                  <td className="dashboard-table-actions-cell">
                    <button type="button" className="menu-item" onClick={() => openDraftEditor(submission)}>
                      Draft reply
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {draftInquiry ? (
        <div className="dashboard-add-panel">
          <div className="dashboard-add-panel-head">
            <h3>Draft reply for {draftInquiry.full_name || draftInquiry.email}</h3>
            <button type="button" className="menu-item" onClick={() => setDraftInquiry(null)}>
              Close
            </button>
          </div>
          <p className="dashboard-field-hint">
            Saving a draft never sends email. After you send the reply from your own mailbox, an owner or admin can mark it sent.
          </p>
          <form className="dashboard-add-form" onSubmit={saveDraft}>
            <div className="dashboard-field">
              <label htmlFor="inquiry-draft-body">Draft reply</label>
              <textarea
                id="inquiry-draft-body"
                className="dashboard-draft-editor"
                rows={8}
                value={draftBody}
                onChange={(event) => setDraftBody(event.target.value)}
              />
            </div>
            <div className="dashboard-form-actions">
              <button type="submit" className="dashboard-primary-btn" disabled={savingDraft}>
                {savingDraft ? 'Saving…' : 'Save draft'}
              </button>
            </div>
          </form>
          {draftError ? <p className="dashboard-feedback dashboard-feedback-error">{draftError}</p> : null}
          {draftSuccess ? <p className="dashboard-feedback-success">{draftSuccess}</p> : null}
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Saved</th>
                  <th>Status</th>
                  <th>Body</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {drafts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="dashboard-cell-muted">
                      No draft replies yet.
                    </td>
                  </tr>
                ) : (
                  drafts.map((draft) => (
                    <tr key={draft.id}>
                      <td>{formatDate(draft.created_at)}</td>
                      <td>{draft.status}</td>
                      <td className="dashboard-message-cell">{draft.body}</td>
                      <td className="dashboard-table-actions-cell">
                        {manager ? (
                          <div className="dashboard-table-actions">
                            <button
                              type="button"
                              className="menu-item"
                              onClick={() => updateDraftStatus(draft, 'approved')}
                              disabled={draft.status === 'approved' || draft.status === 'sent'}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="menu-item"
                              onClick={() => updateDraftStatus(draft, 'sent')}
                              disabled={draft.status === 'sent'}
                            >
                              Mark sent
                            </button>
                          </div>
                        ) : (
                          <span className="dashboard-cell-muted">Waiting for approval</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default AdminInquiriesPanel
