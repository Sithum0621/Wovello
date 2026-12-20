import { useEffect, useMemo, useState } from 'react'
import supabase from '../supabaseClient'
import AdminProjectsPanel from '../components/AdminProjectsPanel'
import AdminCategoriesPanel from '../components/AdminCategoriesPanel'
import AdminBlogsPanel from '../components/AdminBlogsPanel'
import wovelloLogoMark from '../assets/wovello-logo-mark.png'
import { useSeo } from '../hooks/useSeo'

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
  const [ongoingProjectsCount, setOngoingProjectsCount] = useState(0)
  const [completedProjectsCount, setCompletedProjectsCount] = useState(0)
  const [inboxFilter, setInboxFilter] = useState('all')
  const [statusSavingId, setStatusSavingId] = useState(null)

  useEffect(() => {
    const fetchAdminName = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      let profileData = null

      const { data: profileById } = await supabase
        .from('admin_profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle()

      profileData = profileById

      if (!profileData && user.email) {
        const { data: profileByEmail } = await supabase
          .from('admin_profiles')
          .select('full_name')
          .eq('email', user.email)
          .maybeSingle()
        profileData = profileByEmail
      }

      const resolvedName = profileData?.full_name?.trim()
      setAdminName(resolvedName || user.user_metadata?.full_name || 'Sithum Jayawardhana')
    }

    fetchAdminName()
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
    if (inboxFilter === 'new') {
      return submissions.filter((item) => (item.status || 'new') === 'new')
    }
    if (inboxFilter === 'replied') {
      return submissions.filter((item) => item.status === 'replied')
    }
    return submissions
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
              src={wovelloLogoMark}
              alt=""
              className="dashboard-brand-mark"
              width={40}
              height={40}
              decoding="async"
            />
            <div>
              <p className="dashboard-brand">Wovello</p>
              <p className="dashboard-subbrand">Software Company</p>
            </div>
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
              Contact inbox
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
              Create Blog
            </button>
            <button type="button" className="menu-item" disabled>
              Security
            </button>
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
              <p>Admin-only session verified by email-based guard.</p>
            </article>
          </div>
        ) : activeSection === 'submissions' ? (
          <>
            <div className="dashboard-cards">
              <article className="dashboard-card">
                <h2>Total Submissions</h2>
                <p>{totalCount} contact inquiries received.</p>
              </article>
              <article className="dashboard-card">
                <h2>Filtered Messages</h2>
                <p>{filteredSubmissions.length} currently shown.</p>
              </article>
              <article className="dashboard-card">
                <h2>Portal Security</h2>
                <p>Admin-only session verified by email-based guard.</p>
              </article>
            </div>

            <section className="dashboard-table-section">
              <div className="dashboard-table-header dashboard-table-header-with-action">
                <div>
                  <h2>Contact Submissions</h2>
                  <p>Newest inquiries first.</p>
                </div>
                <div className="dashboard-inbox-filters" role="tablist" aria-label="Inbox filters">
                  <button
                    type="button"
                    className={`menu-item${inboxFilter === 'all' ? ' menu-item-active' : ''}`}
                    onClick={() => setInboxFilter('all')}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    className={`menu-item${inboxFilter === 'new' ? ' menu-item-active' : ''}`}
                    onClick={() => setInboxFilter('new')}
                  >
                    New
                  </button>
                  <button
                    type="button"
                    className={`menu-item${inboxFilter === 'replied' ? ' menu-item-active' : ''}`}
                    onClick={() => setInboxFilter('replied')}
                  >
                    Replied
                  </button>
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
                              <button
                                type="button"
                                className="menu-item"
                                onClick={() =>
                                  updateSubmissionStatus(
                                    submission,
                                    (submission.status || 'new') === 'new' ? 'read' : 'new',
                                  )
                                }
                                disabled={statusSavingId === submission.id}
                              >
                                {(submission.status || 'new') === 'new' ? 'Mark as Read' : 'Mark as New'}
                              </button>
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
          <AdminProjectsPanel />
        ) : activeSection === 'blogs' ? (
          <AdminBlogsPanel />
        ) : (
          <AdminCategoriesPanel />
        )}
      </section>
    </main>
  )
}

export default AdminDashboard
