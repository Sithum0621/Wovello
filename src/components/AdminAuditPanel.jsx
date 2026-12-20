import { useEffect, useState } from 'react'
import { fetchAuditLog } from '../lib/auditLog'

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

function AdminAuditPanel() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const { data, error: fetchError } = await fetchAuditLog()
      if (fetchError) {
        setError(fetchError.message)
        setRows([])
      } else {
        setError('')
        setRows(data ?? [])
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <section className="dashboard-table-section">
      <div className="dashboard-table-header">
        <h2>Audit log</h2>
        <p>Create, update, status, and export actions. Visible to owner and admin only.</p>
      </div>

      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}

      <div className="dashboard-table-wrap">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>When</th>
              <th>Role</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Entity ID</th>
              <th>Actor</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="dashboard-cell-muted">
                  Loading audit log...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="dashboard-cell-muted">
                  No audit events yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>{formatDate(row.created_at)}</td>
                  <td>{row.actor_role || '-'}</td>
                  <td>{row.action}</td>
                  <td>{row.entity}</td>
                  <td>{row.entity_id || '-'}</td>
                  <td>{row.actor_id || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminAuditPanel
