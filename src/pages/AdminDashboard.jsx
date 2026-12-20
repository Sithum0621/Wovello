import { useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import AdminProjectsPanel from '../components/AdminProjectsPanel'
import AdminCategoriesPanel from '../components/AdminCategoriesPanel'
import AdminBlogsPanel from '../components/AdminBlogsPanel'
import AdminAuditPanel from '../components/AdminAuditPanel'
import AdminInquiriesPanel from '../components/AdminInquiriesPanel'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import { fetchAdminProfile } from '../lib/adminProfile'
import { allowedInquiryStatuses, canViewAuditLog, isAdminManager } from '../lib/adminRoles'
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
  const [actorId, setActorId] = useState('')
  const [ongoingProjectsCount, setOngoingProjectsCount] = useState(0)
  const [completedProjectsCount, setCompletedProjectsCount] = useState(0)
  const [statusSavingId, setStatusSavingId] = useState(null)

  const manager = isAdminManager(adminRole)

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
      setActorId(user.id)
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
    fetchSubmissions()
  }, [])

  const updateSubmissionStatus = async (submission, nextStatus) => {
    const allowed = allowedInquiryStatuses(adminRole)
    if (!allowed.includes(nextStatus) && nextStatus !== (submission.status || 'new')) {
      setError('Your role cannot set that inquiry status.')
      return
    }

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
          <AdminInquiriesPanel
            role={adminRole}
            actorId={actorId}
            submissions={submissions}
            loading={loading}
            error={error}
            onRefresh={fetchSubmissions}
            onStatusChange={updateSubmissionStatus}
            statusSavingId={statusSavingId}
          />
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
