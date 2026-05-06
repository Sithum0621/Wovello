import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchPublishedProjects, hasUsableLiveLink, mapProjectForHomeCard } from '../lib/projectQueries'
import supabase from '../supabaseClient'
import './Home.css'

const COMPLETED_HOME_LIMIT = 4

const PROJECT_CARD_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1400&q=80'

function HomeProjectCard({ project }) {
  const previewSrc = project.previewImage ?? project.image ?? PROJECT_CARD_IMAGE_FALLBACK
  return (
    <article className="project-card project-card-rich glass-card">
      <div className="project-card-media">
        <img
          src={previewSrc}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
          className="project-card-image"
        />
        <div className="project-card-media-overlay" aria-hidden="true" />
      </div>
      <div className="project-card-body">
        <p className="project-card-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p className="project-card-desc">{project.cardDescription ?? project.tagline}</p>
        <ul className="project-card-tags" aria-label="Technologies">
          {(project.techStack ?? []).map((tag) => (
            <li key={`${project.slug}-${tag}`}>{tag}</li>
          ))}
        </ul>
        <div className="project-card-actions">
          <Link to={`/projects/${project.slug}`} className="project-btn project-btn-details">
            View details
          </Link>
          {hasUsableLiveLink(project.liveLink) ? (
            <a
              href={project.liveLink.trim()}
              className="project-btn project-btn-live"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live preview
              <span className="project-btn-external" aria-hidden="true">
                ↗
              </span>
            </a>
          ) : (
            <Link to="/coming-soon" className="project-btn project-btn-live">
              Live preview
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

const reviews = [
  {
    quote:
      'Wovello transformed our product delivery speed with a robust architecture and elegant UI strategy.',
    author: 'Aarav Shah, CTO at Nexora Labs',
  },
  {
    quote:
      'Their AI team built a practical analytics engine that instantly improved our operational visibility.',
    author: 'Mia Collins, Product Lead at VerityEdge',
  },
  {
    quote: 'Security, performance, and communication were all top tier from kickoff to launch.',
    author: 'Rohan Mehta, Founder at NovaCart',
  },
  {
    quote:
      'We gained a premium platform experience that our enterprise clients immediately noticed.',
    author: 'Elena Brooks, COO at Solis Systems',
  },
]

const sectionVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.12,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

function CountUpNumber({ value, suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0)
  const countRef = useRef(null)
  const isInView = useInView(countRef, { once: true, margin: '-80px' })

  useEffect(() => {
    if (!isInView) {
      return
    }

    let startTimestamp
    const duration = 1400

    const animateCount = (timestamp) => {
      if (!startTimestamp) {
        startTimestamp = timestamp
      }
      const progress = Math.min((timestamp - startTimestamp) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setDisplayValue(Math.floor(eased * value))
      if (progress < 1) {
        requestAnimationFrame(animateCount)
      }
    }

    requestAnimationFrame(animateCount)
  }, [isInView, value])

  return (
    <span ref={countRef}>
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  )
}

function Home() {
  const [completedProjects, setCompletedProjects] = useState([])
  const [ongoingProjects, setOngoingProjects] = useState([])
  const [completedLoading, setCompletedLoading] = useState(true)
  const [ongoingLoading, setOngoingLoading] = useState(true)
  const [completedError, setCompletedError] = useState('')
  const [ongoingError, setOngoingError] = useState('')
  const [ongoingProjectsCount, setOngoingProjectsCount] = useState(0)
  const [completedProjectsCount, setCompletedProjectsCount] = useState(0)
  const [activeUsersCount] = useState(1500)

  const impactStats = [
    { value: ongoingProjectsCount, suffix: '', label: 'Ongoing Projects' },
    { value: completedProjectsCount, suffix: '+', label: 'Completed Projects' },
    { value: activeUsersCount, suffix: '+', label: 'Active Users' },
  ]

  useEffect(() => {
    let cancelled = false

    async function loadProjectCount() {
      const [{ count: ongoingCount, error: ongoingError }, { count: completedCount, error: completedError }] =
        await Promise.all([
          supabase
            .from('projects')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'ongoing'),
          supabase
            .from('projects')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'completed'),
        ])
      if (cancelled) return
      if (ongoingError || completedError) {
        setOngoingProjectsCount(0)
        setCompletedProjectsCount(0)
        return
      }
      setOngoingProjectsCount(Number.isFinite(ongoingCount) ? ongoingCount : 0)
      setCompletedProjectsCount(Number.isFinite(completedCount) ? completedCount : 0)
    }

    loadProjectCount()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadProjects() {
      setCompletedLoading(true)
      setOngoingLoading(true)
      const [completedRes, ongoingRes] = await Promise.all([
        fetchPublishedProjects({ status: 'completed', limit: COMPLETED_HOME_LIMIT }),
        fetchPublishedProjects({ status: 'ongoing' }),
      ])
      if (cancelled) return

      if (completedRes.error) {
        setCompletedError(completedRes.error.message)
        setCompletedProjects([])
      } else {
        setCompletedError('')
        setCompletedProjects((completedRes.data ?? []).map(mapProjectForHomeCard))
      }
      setCompletedLoading(false)

      if (ongoingRes.error) {
        setOngoingError(ongoingRes.error.message)
        setOngoingProjects([])
      } else {
        setOngoingError('')
        setOngoingProjects((ongoingRes.data ?? []).map(mapProjectForHomeCard))
      }
      setOngoingLoading(false)
    }

    loadProjects()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="home-page">
      <div className="mesh-background" aria-hidden="true">
        <motion.div
          className="mesh-orb mesh-orb-blue"
          animate={{ x: [0, -30, 0], y: [0, 22, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="mesh-orb mesh-orb-lime"
          animate={{ x: [0, 34, 0], y: [0, -22, 0], scale: [1, 1.11, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="mesh-orb mesh-orb-blue mesh-orb-small"
          animate={{ x: [0, -18, 0], y: [0, -16, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
      <div className="grain-overlay" aria-hidden="true" />

      <Navbar />

      <motion.section
        className="hero-section"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
      >
        <motion.p className="hero-kicker" variants={itemVariants}>
          Premium Software Company
        </motion.p>
        <motion.h1 variants={itemVariants} className="hero-title">
          Wovello
        </motion.h1>
        <p className="hero-subtitle">
          We engineer secure, Scalable, and AI-powered software solutions for modern businesses.
        </p>
      </motion.section>

      <motion.section
        className="impact-section"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
      >
        <motion.h2 variants={itemVariants}>Impact</motion.h2>
        <div className="impact-grid">
          {impactStats.map((stat) => (
            <motion.article className="impact-card glass-card" key={stat.label} variants={itemVariants}>
              <span className="impact-visual" aria-hidden="true" />
              <p className="impact-number">
                <CountUpNumber value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="impact-label">{stat.label}</p>
            </motion.article>
          ))}
        </div>
      </motion.section>

      {(completedLoading || completedError || completedProjects.length > 0) ? (
        <motion.section
          className="projects-section projects-section-completed"
          id="completed-projects"
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <header className="home-projects-head">
            <motion.h2 variants={itemVariants}>Completed Projects</motion.h2>
            <motion.p className="projects-section-lead" variants={itemVariants}>
              Recently shipped work—up to four highlights, refreshed as new launches land.
            </motion.p>
          </header>
          <div className="projects-grid">
            {completedError ? (
              <p className="projects-section-error" role="alert">
                {completedError}
              </p>
            ) : completedLoading ? (
              <p className="projects-section-loading">Loading completed projects…</p>
            ) : (
              completedProjects.map((project) => <HomeProjectCard key={project.key} project={project} />)
            )}
          </div>
        </motion.section>
      ) : null}

      <motion.section
        className="projects-section projects-section-ongoing"
        id="projects"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <header className="home-projects-head">
          <motion.h2 variants={itemVariants}>Ongoing Projects</motion.h2>
          <motion.p className="projects-section-lead" variants={itemVariants}>
            Ship-ready builds across commerce, intelligence, and regulated industries—with architecture you can extend.
          </motion.p>
        </header>
        <div className="projects-grid">
          {ongoingError ? (
            <p className="projects-section-error" role="alert">
              {ongoingError}
            </p>
          ) : ongoingLoading ? (
            <p className="projects-section-loading">Loading projects…</p>
          ) : ongoingProjects.length === 0 ? (
            <p className="projects-section-empty">
              No ongoing projects published yet. Add some from the admin dashboard after connecting Supabase.
            </p>
          ) : (
            ongoingProjects.map((project) => <HomeProjectCard key={project.key} project={project} />)
          )}
        </div>
      </motion.section>

      <motion.section
        className="reviews-section"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <motion.h2 variants={itemVariants}>What Our Clients Say</motion.h2>
        <div className="reviews-carousel-wrap">
          <div className="reviews-fade reviews-fade-left" aria-hidden="true" />
          <div className="reviews-fade reviews-fade-right" aria-hidden="true" />
          <motion.div
            className="reviews-track"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          >
            {[...reviews, ...reviews].map((review, index) => (
              <article className="review-card" key={`${review.author}-${index}`}>
                <p className="review-stars">★★★★★</p>
                <p>{review.quote}</p>
                <p className="review-author">{review.author}</p>
              </article>
            ))}
          </motion.div>
        </div>
      </motion.section>

      <Footer />
    </main>
  )
}

export default Home
