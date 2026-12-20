import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  fetchPublishedProjectBySlug,
  mapProjectForDetailPage,
} from '../lib/projectQueries'
import { useSeo } from '../hooks/useSeo'
import './ProjectDetail.css'

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false)

  const seo = useMemo(() => {
    if (!project) return null
    return {
      title: project.title,
      description: project.tagline || project.problem || undefined,
      image: project.image || undefined,
      path: `/projects/${id}`,
      type: 'article',
    }
  }, [project, id])
  useSeo(seo)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!id) {
        setLoading(false)
        setProject(null)
        setLoadError('')
        return
      }
      setLoading(true)
      setLoadError('')
      const { data, error } = await fetchPublishedProjectBySlug(id)
      if (cancelled) return
      if (error || !data) {
        setLoadError(error?.message ?? 'Project not found.')
        setProject(null)
      } else {
        setProject(mapProjectForDetailPage(data))
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <main className="project-detail-page">
        <div className="project-detail-inner">
          <Link to="/" className="back-home-link">
            Back to Home
          </Link>
          <p className="project-detail-loading">Loading project…</p>
        </div>
      </main>
    )
  }

  if (!project) {
    return (
      <main className="project-detail-page">
        <div className="project-detail-inner">
          <Link to="/" className="back-home-link">
            Back to Home
          </Link>
          <section className="project-missing glass-panel">
            <h1>Project not found</h1>
            <p>{loadError || 'The case study you are looking for does not exist yet.'}</p>
          </section>
        </div>
      </main>
    )
  }

  return (
    <main className="project-detail-page">
      <div className="project-detail-inner">
        <Link to="/" className="back-home-link">
          Back to Home
        </Link>

        <motion.section
          className="project-hero glass-panel"
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
        >
          <p className="project-category">{project.category}</p>
          <p className="confidentiality-tag">
            Proprietary & Confidential: Built exclusively for {project.clientLabel}.
          </p>
          <h1>{project.title}</h1>
          <p className="project-tagline">{project.tagline}</p>
          <div className="project-hero-image-wrap">
            <img src={project.image} alt={`${project.title} software interface mockup`} />
          </div>
          <div className="problem-solution-grid">
            <article className="problem-solution-card">
              <h3>Problem</h3>
              <p>{project.problem}</p>
            </article>
            <article className="problem-solution-card">
              <h3>Solution</h3>
              <p>{project.solution}</p>
            </article>
          </div>
        </motion.section>

        {project.techStack.length > 0 ? (
          <motion.section
            className="tech-stack-section glass-panel"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.08 }}
          >
            <h2>Tech Stack</h2>
            <div className="tech-badge-row">
              {project.techStack.map((tech) => (
                <span className="tech-badge" key={tech}>
                  {tech}
                </span>
              ))}
            </div>
          </motion.section>
        ) : null}

        {project.features.length > 0 ? (
          <motion.section
            className="feature-section glass-panel"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.16 }}
          >
            <h2>Key Features</h2>
            <div className="feature-grid">
              {project.features.map((feature, featureIndex) => (
                <article key={`${feature.title}-${featureIndex}`} className="feature-card">
                  <span className="feature-icon" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>
          </motion.section>
        ) : null}

        <motion.section
          className="architecture-results-section glass-panel"
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.2 }}
        >
          {project.architecture.length > 0 || project.results.length > 0 ? (
            <>
              <h2>Architecture & Results</h2>
              <div className="architecture-results-grid">
                {project.architecture.length > 0 ? (
                  <article className="architecture-block">
                    <h3>Architecture Snapshot</h3>
                    <ul>
                      {project.architecture.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                ) : null}
                {project.results.length > 0 ? (
                  <article className="results-block">
                    <h3>Business Results</h3>
                    <ul>
                      {project.results.map((result) => (
                        <li key={result}>{result}</li>
                      ))}
                    </ul>
                  </article>
                ) : null}
              </div>
            </>
          ) : null}
          <article className="walkthrough-media">
            <h3>{project.walkthroughMedia.title}</h3>
            <p>{project.walkthroughMedia.summary}</p>
            <div className="walkthrough-placeholder">
              {project.walkthroughMedia.type === 'video'
                ? 'Video walkthrough placeholder'
                : 'Screenshot showcase placeholder'}
            </div>
          </article>
        </motion.section>

        <motion.section
          className="project-actions glass-panel"
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.24 }}
        >
          <h2>Explore Case Study</h2>
          <div className="action-btn-row">
            <Link to={`/coming-soon?project=${encodeURIComponent(project.id)}`} className="detail-btn">
              Demo
            </Link>
            {project.detailsLink ? (
              <a href={project.detailsLink} target="_blank" rel="noopener noreferrer" className="detail-btn">
                External case study
              </a>
            ) : null}
            <button type="button" className="detail-btn detail-btn-alt" onClick={() => setIsDemoModalOpen(true)}>
              Request Demo
            </button>
          </div>
        </motion.section>
      </div>

      {isDemoModalOpen ? (
        <div className="demo-modal-backdrop" role="presentation" onClick={() => setIsDemoModalOpen(false)}>
          <motion.div
            className="demo-modal glass-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Request a demo"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            onClick={(event) => event.stopPropagation()}
          >
            <h3>Request a Demo</h3>
            <p>Share your goals and we will schedule a guided walkthrough with our solutions team.</p>
            <div className="demo-modal-actions">
              <Link to="/contact" className="detail-btn">
                Open Contact Form
              </Link>
              <button type="button" className="detail-btn detail-btn-alt" onClick={() => setIsDemoModalOpen(false)}>
                Close
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </main>
  )
}

export default ProjectDetail
