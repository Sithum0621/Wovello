import { useEffect, useState } from 'react'
import supabase from '../supabaseClient'
import AdminProjectsPanel from '../components/AdminProjectsPanel'
import AdminCategoriesPanel from '../components/AdminCategoriesPanel'
import AdminBlogsPanel from '../components/AdminBlogsPanel'
import AdminAuditPanel from '../components/AdminAuditPanel'
import AdminInquiriesPanel from '../components/AdminInquiriesPanel'
import AdminHomePanel from '../components/AdminHomePanel'
import AdminContentQueuePanel from '../components/AdminContentQueuePanel'
import AdminExportPanel from '../components/AdminExportPanel'
import AdminSettingsPanel from '../components/AdminSettingsPanel'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import { fetchAdminProfile } from '../lib/adminProfile'
import { allowedInquiryStatuses, canManageSettings, canViewAuditLog, isAdminManager } from '../lib/adminRoles'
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
  const [adminName, setAdminName] = useState('')
  const [adminRole, setAdminRole] = useState('')
  const [actorId, setActorId] = useState('')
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
      setLoading(false)
      return
    }

    setSubmissions(data?.submissions ?? [])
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
            <button
              type="button"
              className={`menu-item${activeSection === 'queue' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('queue')}
            >
              Content queue
            </button>
            <button
              type="button"
              className={`menu-item${activeSection === 'export' ? ' menu-item-active' : ''}`}
              onClick={() => setActiveSection('export')}
            >
              Export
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
            {canManageSettings(adminRole) ? (
              <button
                type="button"
                className={`menu-item${activeSection === 'settings' ? ' menu-item-active' : ''}`}
                onClick={() => setActiveSection('settings')}
              >
                Settings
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
          <AdminHomePanel
            submissions={submissions}
            inquiriesLoading={loading}
            onOpenSection={setActiveSection}
            canOpenSettings={canManageSettings(adminRole)}
          />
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
        ) : activeSection === 'categories' ? (
          <AdminCategoriesPanel canManage={manager} />
        ) : activeSection === 'queue' ? (
          <AdminContentQueuePanel role={adminRole} actorId={actorId} />
        ) : activeSection === 'export' ? (
          <AdminExportPanel role={adminRole} actorId={actorId} submissions={submissions} />
        ) : activeSection === 'settings' && canManageSettings(adminRole) ? (
          <AdminSettingsPanel role={adminRole} />
        ) : (
          <AdminCategoriesPanel canManage={manager} />
        )}
      </section>
    </main>
  )
}

export default AdminDashboard
