import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { DesktopDemoIframe, MobileScaledDemoIframe } from '../components/DemoIframe'
import { fetchPublishedProjectBySlug, hasUsableLiveLink } from '../lib/projectQueries'
import { buildDemoEmbedUrl } from '../lib/demoEmbedUrl'
import { useSeo } from '../hooks/useSeo'
import './SubPages.css'
import './ComingSoon.css'

const DEMO_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1400&q=80'

function DemoScreenContent({ variant, embedUrl, imageSrc, title }) {
  const alt = title ? `${title} demo preview` : 'Project demo preview'
  const iframeTitle = `${title || 'Project'} interactive demo`

  if (embedUrl) {
    const src =
      variant === 'mobile' ? buildDemoEmbedUrl(embedUrl, 'mobile') : buildDemoEmbedUrl(embedUrl, 'desktop')

    if (variant === 'mobile') {
      return <MobileScaledDemoIframe src={src} title={iframeTitle} />
    }
    return <DesktopDemoIframe src={src} title={iframeTitle} />
  }

  return <img src={imageSrc} alt={alt} loading="lazy" decoding="async" />
}

function DemoDeviceShowcase({ embedUrl, imageSrc, title, interactive }) {
  return (
    <div className={`demo-showcase${interactive ? ' demo-showcase--interactive' : ''}`}>
      <div className="demo-showcase-glow" aria-hidden="true" />
      <div className="demo-showcase-col demo-showcase-col--desktop">
        <div className="demo-device-laptop">
          <div className="demo-laptop-screen-wrap">
            <div className="demo-laptop-screen">
              <DemoScreenContent variant="desktop" embedUrl={embedUrl} imageSrc={imageSrc} title={title} />
            </div>
          </div>
          <div className="demo-laptop-hinge" aria-hidden="true" />
          <div className="demo-laptop-base" aria-hidden="true" />
        </div>
      </div>
      <div className="demo-showcase-col demo-showcase-col--mobile">
        <div className="demo-device-phone">
          <div className="demo-phone-notch" aria-hidden="true" />
          <div className="demo-phone-screen">
            <DemoScreenContent variant="mobile" embedUrl={embedUrl} imageSrc={imageSrc} title={title} />
          </div>
        </div>
      </div>
    </div>
  )
}

function ComingSoon() {
  const [searchParams] = useSearchParams()
  const projectSlug = searchParams.get('project')?.trim() || ''
  const [projectTitle, setProjectTitle] = useState('')
  const [demoImage, setDemoImage] = useState('')
  const [demoUrl, setDemoUrl] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProject() {
      if (!projectSlug) {
        setProjectTitle('')
        setDemoImage('')
        setDemoUrl('')
        return
      }

      const { data, error } = await fetchPublishedProjectBySlug(projectSlug)
      if (cancelled) return

      if (error || !data) {
        setProjectTitle('')
        setDemoImage('')
        setDemoUrl('')
        return
      }

      setProjectTitle(data.title ?? '')
      setDemoImage(data.image_url?.trim() || '')
      setDemoUrl(hasUsableLiveLink(data.live_link) ? String(data.live_link).trim() : '')
    }

    loadProject()
    return () => {
      cancelled = true
    }
  }, [projectSlug])

  const previewSrc = demoImage || DEMO_IMAGE_FALLBACK
  const interactive = Boolean(demoUrl)
  const pageTitle = projectTitle ? `${projectTitle} Demo` : 'Project Demo'

  useSeo({
    title: pageTitle,
    description: projectTitle
      ? `Try the ${projectTitle} demo on desktop and mobile. Contact Wovello for early access.`
      : 'Try this project demo on desktop and mobile. Contact Wovello for early access.',
    path: projectSlug ? `/coming-soon?project=${projectSlug}` : '/coming-soon',
    noIndex: true,
  })

  return (
    <main className="subpage">
      <Navbar />
      <section className="subpage-main demo-page">
        <header className="demo-page-header">
          <p className="subpage-kicker">Demo</p>
          <h1 className="demo-page-title">{projectTitle || 'Project preview'}</h1>
          {interactive ? (
            <p className="demo-page-hint">
              Desktop and mobile previews load your site automatically — no separate mobile build
              needed. Click and scroll inside each frame to explore.
            </p>
          ) : (
            <p className="demo-page-hint">
              Sorry — the interactive demo is not available yet. Coming soon.
            </p>
          )}
        </header>

        <DemoDeviceShowcase
          embedUrl={demoUrl}
          imageSrc={previewSrc}
          title={projectTitle}
          interactive={interactive}
        />

        {interactive ? (
          <p className="demo-page-open">
            <a href={demoUrl} target="_blank" rel="noopener noreferrer">
              Open demo in full tab ↗
            </a>
          </p>
        ) : null}

        <p className="subpage-feedback-muted demo-page-nav">
          <Link to="/">Back to home</Link>
          {' · '}
          <Link to="/company#contact">Contact us</Link>
        </p>
      </section>
      <Footer />
    </main>
  )
}

export default ComingSoon
