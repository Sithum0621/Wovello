import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import supabase from '../supabaseClient'
import { INQUIRY_SOURCES, countInquiriesBySource, inquirySourceLabel } from '../lib/inquirySources'

function formatDate(dateValue) {
  if (!dateValue) return 'not set yet'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(new Date(dateValue))
}

function formatManualValue(value) {
  if (value === null || value === undefined || value === '') return 'not set yet'
  return String(value)
}

function countByStatus(rows, status) {
  return rows.filter((row) => (row.status || 'new') === status).length
}

function AdminHomePanel({ submissions, inquiriesLoading, onOpenSection, canOpenSettings }) {
  const reduceMotion = useReducedMotion()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [projects, setProjects] = useState({ ongoing: 0, completed: 0, recent: [] })
  const [blogs, setBlogs] = useState({ published: 0, drafts: 0, latest: null })
  const [settings, setSettings] = useState(null)
  const [approvals, setApprovals] = useState({ posts: 0, replies: 0, queue: 0 })
  const [weekAgoMs, setWeekAgoMs] = useState(0)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      setWeekAgoMs(Date.now() - 7 * 24 * 60 * 60 * 1000)

      const [
        ongoingRes,
        completedRes,
        recentRes,
        publishedRes,
        draftBlogRes,
        latestBlogRes,
        settingsRes,
        replyDraftRes,
        queueDraftRes,
      ] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'ongoing'),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase
          .from('projects')
          .select('id, title, updated_at, status')
          .order('updated_at', { ascending: false })
          .limit(3),
        supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('published', true),
        supabase.from('blogs').select('id', { count: 'exact', head: true }).eq('published', false),
        supabase.from('blogs').select('created_at').order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('inquiry_drafts').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
        supabase.from('content_queue').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
      ])

      const firstError =
        ongoingRes.error ||
        completedRes.error ||
        recentRes.error ||
        publishedRes.error ||
        draftBlogRes.error ||
        latestBlogRes.error ||
        settingsRes.error ||
        replyDraftRes.error ||
        queueDraftRes.error

      if (firstError) {
        setError(firstError.message)
      }

      setProjects({
        ongoing: Number.isFinite(ongoingRes.count) ? ongoingRes.count : 0,
        completed: Number.isFinite(completedRes.count) ? completedRes.count : 0,
        recent: recentRes.data ?? [],
      })
      setBlogs({
        published: Number.isFinite(publishedRes.count) ? publishedRes.count : 0,
        drafts: Number.isFinite(draftBlogRes.count) ? draftBlogRes.count : 0,
        latest: latestBlogRes.data?.created_at ?? null,
      })
      setSettings(settingsRes.data ?? null)
      setApprovals({
        posts: Number.isFinite(draftBlogRes.count) ? draftBlogRes.count : 0,
        replies: Number.isFinite(replyDraftRes.count) ? replyDraftRes.count : 0,
        queue: Number.isFinite(queueDraftRes.count) ? queueDraftRes.count : 0,
      })
      setLoading(false)
    }

    load()
  }, [])

  const recentInquiries = submissions.filter((row) => {
    const created = row.created_at ? new Date(row.created_at).getTime() : 0
    return weekAgoMs > 0 && created >= weekAgoMs
  })
  const sourceCounts = countInquiriesBySource(submissions)

  const cards = [
    {
      key: 'inquiries',
      title: 'New inquiries',
      section: 'submissions',
      body: inquiriesLoading
        ? 'Loading inquiry counts…'
        : recentInquiries.length === 0
          ? 'No inquiries in the last 7 days.'
          : `${recentInquiries.length} in the last 7 days · new ${countByStatus(recentInquiries, 'new')} · read ${countByStatus(recentInquiries, 'read')} · drafted ${countByStatus(recentInquiries, 'drafted')} · replied ${countByStatus(recentInquiries, 'replied')} · won ${countByStatus(recentInquiries, 'won')} · lost ${countByStatus(recentInquiries, 'lost')}`,
    },
    {
      key: 'sources',
      title: 'Inquiry source',
      section: 'submissions',
      body: inquiriesLoading
        ? 'Loading inquiry sources…'
        : submissions.length === 0
          ? 'no data yet'
          : INQUIRY_SOURCES.map((source) => `${inquirySourceLabel(source)}: ${sourceCounts[source]}`).join(' · '),
    },
    {
      key: 'traffic',
      title: 'Traffic snapshot',
      section: 'dashboard',
      body: 'Placeholder. Vercel Analytics is collecting public page views, but the dashboard is not wired to read visitors or page views for the last 7 or 28 days. no data yet',
    },
    {
      key: 'projects',
      title: 'Projects',
      section: 'projects',
      body: loading
        ? 'Loading projects…'
        : `${projects.ongoing} ongoing · ${projects.completed} completed${
            projects.recent.length
              ? ` · recently updated: ${projects.recent.map((row) => row.title).join(', ')}`
              : ' · no recent project updates'
          }`,
    },
    {
      key: 'blog',
      title: 'Blog',
      section: 'blogs',
      body: loading
        ? 'Loading blog stats…'
        : `${blogs.published} published · ${blogs.drafts} drafts waiting · latest post ${formatDate(blogs.latest)}`,
    },
    {
      key: 'health',
      title: 'Deploy status',
      section: 'dashboard',
      body: 'Placeholder. Last deploy time and success or failure are not wired into the dashboard. no data yet',
    },
    {
      key: 'social',
      title: 'Social snapshot',
      section: canOpenSettings ? 'settings' : 'dashboard',
      body: loading
        ? 'Loading social snapshot…'
        : `${canOpenSettings ? 'Manual fields. Owner can edit these in Settings.' : 'Read-only manual fields.'} Facebook followers: ${formatManualValue(settings?.facebook_followers)} · last post ${formatDate(settings?.facebook_last_post_date)}. Instagram followers: ${formatManualValue(settings?.instagram_followers)} · last post ${formatDate(settings?.instagram_last_post_date)}.`,
    },
    {
      key: 'approvals',
      title: 'Approvals waiting',
      section: 'queue',
      body: loading
        ? 'Loading approvals…'
        : `${approvals.posts} draft posts · ${approvals.replies} draft replies · ${approvals.queue} queue items`,
    },
  ]

  return (
    <div>
      {error ? <p className="dashboard-feedback dashboard-feedback-error">{error}</p> : null}
      <div className="dashboard-cards">
        {cards.map((card, index) => (
          <motion.button
            key={card.key}
            type="button"
            className="dashboard-card dashboard-card-link"
            onClick={() => onOpenSection(card.section)}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.22, delay: index * 0.03 }}
          >
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export default AdminHomePanel
