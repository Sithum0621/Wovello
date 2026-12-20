import { useEffect, useMemo, useState } from 'react'
import supabase from '../supabaseClient'
import AdminProjectsPanel from '../components/AdminProjectsPanel'
import AdminCategoriesPanel from '../components/AdminCategoriesPanel'
import AdminBlogsPanel from '../components/AdminBlogsPanel'
import AdminAuditPanel from '../components/AdminAuditPanel'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import { fetchAdminProfile } from '../lib/adminProfile'
import {
  allowedInquiryStatuses,
  canViewAuditLog,
  isAdminManager,
} from '../lib/adminRoles'
import { useSeo } from '../hooks/useSeo'
import './AdminDashboard.css'

function AdminDashboard({ userEmail, onSignOut }) {
  useSeo({
    title: 'Admin Dashboard',
    description: 'Wovello admin dashboard.',
    path: '/admin',
    noIndex: true,
  })

  const [activeSection, setActiveSection] = useState('dashboard')
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [totalCount, setTotalCount] = useState(0)
  const [adminName, setAdminName] = useState('')
  const [adminRole, setAdminRole] = useState('')
  const [ongoingProjectsCount, setOngoingProjectsCount] = useState(0)
  const [completedProjectsCount, setCompletedProjectsCount] = useState(0)
  const [inboxFilter, setInboxFilter] = useState('all')
  const [statusSavingId, setStatusSavingId] = useState(null)

  const manager = isAdminManager(adminRole)
  const inquiryStatuses = allowedInquiryStatuses(adminRole)

  useEffect(() => {
    const fetchAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { profile } = await fetchAdminProfile(user)
      const resolvedName = profile?.full_name?.trim()
      setAdminName(resolvedName || user.user_metadata?.full_name || user.email || 'Admin')
      setAdminRole(profile?.role || '')
    }

    fetchAdmin()
  }, [userEmail])

  useEffect(() => {
    const fetchProjectStatusCounts = async () => {
      const [{ count: ongoingCount }, { count: completedCount }] = await Promise.all([
        supabase
          .from('projects')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'ongoing'),
        supabase
          .from('projects')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'completed'),
      ])
      setOngoingProjectsCount(Number.isFinite(ongoingCount) ? ongoingCount : 0)
      setCompletedProjectsCount(Number.isFinite(completedCount) ? completedCount : 0)
    }

    fetchProjectStatusCounts()
  }, [activeSection])

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true)
      setError('')
      const { data, error: fetchError } = await supabase.functions.invoke('contact-inbox-admin', {
        body: { action: 'list' },
      })

      if (fetchError || data?.error) {
        setError(data?.error || 'Unable to load submissions right now.')
        setSubmissions([])
        setTotalCount(0)
        setLoading(false)
        return
      }

      setSubmissions(data?.submissions ?? [])
      setTotalCount(Number.isFinite(data?.totalCount) ? data.totalCount : 0)
      setLoading(false)
    }

    fetchSubmissions()
  }, [])

  const updateSubmissionStatus = async (submission, nextStatus) => {
    setStatusSavingId(submission.id)
    const { error: statusError, data: statusData } = await supabase.functions.invoke(
      'contact-inbox-admin',
      {
        body: {
          action: 'update_status',
          submissionId: submission.id,
          status: nextStatus,
        },
      },
    )

    if (statusError || statusData?.error) {
      setError(`Unable to update status: ${statusData?.error || statusError.message}`)
      setStatusSavingId(null)
      return
    }

    setError('')
    setSubmissions((previous) =>
      previous.map((item) =>
        item.id === submission.id
          ? { ...item, status: statusData?.appliedStatus || nextStatus }
          : item,
      ),
    )
    setStatusSavingId(null)
  }

  const filteredSubmissions = useMemo(() => {
    if (inboxFilter === 'all') return submissions
    return submissions.filter((item) => (item.status || 'new') === inboxFilter)
  }, [submissions, inboxFilter])

  const buildReplyMailto = (submission) => {
    const to = (submission.email || '').trim()
    const customerName = (submission.full_name || 'Valued Client').trim()
    const subject = encodeURIComponent(
      'Response from Wovello Tech - Strategic Software Solutions & Inquiry Follow-up',
    )
    const body = encodeURIComponent(
      `Hi ${customerName},

Thank you for reaching out to Wovello. We are experts in Web/Mobile Development, AI Systems, and Cybersecurity. Regarding your inquiry...

Our team is reviewing your requirements and will share strategic recommendations aligned with your goals.

Best regards,
Wovello Tech
Software Engineering Team`,
    )
    return `mailto:${to}?subject=${subject}&body=${body}`
  }

  const formatDate = (dateValue) =>
    dateValue
      ? new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(dateValue))
      : '-'

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-top">
          <div className="dashboard-brand-wrap">
            <img
              src={wovelloLogoLight}
              alt="Wovello"
              className="dashboard-logo"
              width={150}
              height={34}
              decoding="async"
            />
          </div>
          <nav className="dashboard-menu">
            <button
              type="button"
              className={`menu-item${activeSection === 'dashboard' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              Dashboard
            </button>
            <button
              type="button"
              className={`menu-item${activeSection === 'submissions' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('submissions')}
            >
              Inquiries
            </button>
            <button
              type="button"
              className={`menu-item${activeSection === 'projects' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('projects')}
            >
              Projects
            </button>
            <button
              type="button"
              className={`menu-item${activeSection === 'categories' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('categories')}
            >
              Categories
            </button>
            <button
              type="button"
              className={`menu-item${activeSection === 'blogs' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('blogs')}
            >
              Blog
            </button>
            {canViewAuditLog(adminRole) ? (
              <button
                type="button"
                className={`menu-item${activeSection === 'audit' ? ' menu-item-active' : ''}`}
                onClick={() => setActiveSection('audit')}
              >
                Audit
              </button>
            ) : null}
          </nav>
        </div>

        <div className="dashboard-sidebar-footer">
          <button type="button" className="menu-item dashboard-logout-btn" onClick={onSignOut}>
            <span aria-hidden="true">⎋</span>
            Logout
          </button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-welcome">
          <h1>Welcome, {adminName}</h1>
          {adminRole ? <span className="dashboard-role-pill">{adminRole}</span> : null}
        </header>

        {activeSection === 'dashboard' ? (
          <div className="dashboard-cards">
            <article className="dashboard-card">
              <h2>Total Submissions</h2>
              <p>{totalCount} contact inquiries received.</p>
            </article>
            <article className="dashboard-card">
              <h2>Total Ongoing Projects</h2>
              <p>{ongoingProjectsCount} projects are currently in progress.</p>
            </article>
            <article className="dashboard-card">
              <h2>Total Completed Projects</h2>
              <p>{completedProjectsCount} projects have been completed.</p>
            </article>
            <article className="dashboard-card">
              <h2>Portal Security</h2>
              <p>Access is granted from admin_profiles roles, with server-side checks on inquiries.</p>
            </article>
          </div>
        ) : activeSection === 'submissions' ? (
          <>
            <section className="dashboard-table-section">
              <div className="dashboard-table-header dashboard-table-header-with-action">
                <div>
                  <h2>Contact Submissions</h2>
                  <p>Newest inquiries first. Agent accounts can set status to drafted only.</p>
                </div>
                <div className="dashboard-inbox-filters" role="tablist" aria-label="Inbox filters">
                  {['all', 'new', 'read', 'drafted', 'replied'].map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      className={`menu-item${inboxFilter === filter ? ' menu-item-active' : ''}`}
                      onClick={() => setInboxFilter(filter)}
                    >
                      {filter === 'all' ? 'All' : filter[0].toUpperCase() + filter.slice(1)}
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
                      <th>Status</th>
                      <th>Created</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="dashboard-cell-muted">
                          Loading submissions...
                        </td>
                      </tr>
                    ) : filteredSubmissions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="dashboard-cell-muted">
                          No submissions found for this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredSubmissions.map((submission) => (
                        <tr key={submission.id}>
                          <td>{submission.full_name ?? '-'}</td>
                          <td>{submission.email ?? '-'}</td>
                          <td>{submission.subject ?? '-'}</td>
                          <td className="dashboard-message-cell">{submission.message ?? '-'}</td>
                          <td>{submission.status ?? 'new'}</td>
                          <td>{formatDate(submission.created_at)}</td>
                          <td className="dashboard-table-actions-cell">
                            <div className="dashboard-table-actions">
                              {manager ? (
                                <a
                                  href={buildReplyMailto(submission)}
                                  className="menu-item"
                                  onClick={() => {
                                    if ((submission.status || 'new') === 'new') {
                                      updateSubmissionStatus(submission, 'read')
                                    }
                                  }}
                                >
                                  Reply
                                </a>
                              ) : null}
                              {inquiryStatuses.map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  className="menu-item"
                                  onClick={() => updateSubmissionStatus(submission, status)}
                                  disabled={statusSavingId === submission.id || submission.status === status}
                                >
                                  Mark {status}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : activeSection === 'projects' ? (
          <AdminProjectsPanel canManage={manager} />
        ) : activeSection === 'blogs' ? (
          <AdminBlogsPanel role={adminRole} />
        ) : activeSection === 'audit' && canViewAuditLog(adminRole) ? (
          <AdminAuditPanel />
        ) : (
          <AdminCategoriesPanel canManage={manager} />
        )}
      </section>
    </main>
  )
}

export default AdminDashboard
