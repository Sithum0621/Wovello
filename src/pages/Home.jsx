import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProjectInquiryForm from '../components/ProjectInquiryForm'
import {
  Briefcase,
  Code2,
  LayoutGrid,
  LifeBuoy,
  PenLine,
  Rocket,
  Search,
  Sparkles,
  Smartphone,
} from 'lucide-react'
import { fetchBlogs } from '../lib/blogQueries'
import { useSeo } from '../hooks/useSeo'
import { DEFAULT_SEO, SITE_NAME, SITE_URL, upsertJsonLd } from '../lib/seo'
import './Home.css'

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

const HERO_CAPABILITIES = [
  { id: 'custom', label: 'Custom Software', icon: Code2 },
  { id: 'saas', label: 'SaaS Platforms', icon: LayoutGrid },
  { id: 'business', label: 'Business Systems', icon: Briefcase },
  { id: 'ai', label: 'AI Solutions', icon: Sparkles },
  { id: 'mobile', label: 'Web & Mobile', icon: Smartphone },
]

const HERO_HEADLINE = 'We build custom software and AI tools that businesses actually use.'

const HERO_HEADLINE_WORDS = [
  { text: 'We' },
  { text: 'build' },
  { text: 'custom' },
  { text: 'software' },
  { text: 'and' },
  { text: 'AI' },
  { text: 'tools' },
  { text: 'that' },
  { text: 'businesses' },
  { text: 'actually', accent: true },
  { text: 'use.' },
]

const HERO_FLOAT_CARDS = [
  { id: 'ai', label: 'AI Tools', className: 'hero-float-card--ai' },
  { id: 'saas', label: 'SaaS Platforms', className: 'hero-float-card--saas' },
  { id: 'mvp', label: 'MVPs', className: 'hero-float-card--mvp' },
]

const heroEase = [0.22, 1, 0.36, 1]

const heroContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
}

const heroItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.46, ease: heroEase } },
}

const heroWordVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: heroEase } },
}

const CASE_STUDIES = [
  {
    key: 'education-lms',
    name: 'Wovello Education LMS',
    industry: 'Education',
    description:
      'A tuition and learning operations platform for institutes managing classes, attendance, exams, and parent communication.',
    problem:
      'Manual attendance, fragmented parent updates, and exam workflows that do not scale with growing student volume.',
    solution:
      'A full-stack education system with QR attendance, automated alerts, timed MCQ engines, and admin/teacher workflows designed for daily operations.',
    tech: ['React Native', 'Expo', 'Supabase', 'PayHere'],
    imageSrc: '/projects/education-lms-card.png',
    imageAlt: 'Wovello Education LMS attendance screen',
    mockup: 'mobile',
    imagePosition: 'center top',
    status: 'lab',
    statusLabel: 'In Active Development',
    detailPath: null,
  },
  {
    key: 'commerce-hub',
    name: 'Direct-to-Consumer Commerce Hub',
    industry: 'Retail / E-Commerce',
    description:
      'A headless commerce operations hub for inventory, orders, and multi-currency checkout.',
    problem:
      'Disconnected warehouse inventory and slow storefront performance that slows order fulfillment.',
    solution:
      'A high-speed commerce platform with real-time inventory sync, operational dashboards, and checkout flows built for scale.',
    tech: ['Next.js 14', 'PostgreSQL', 'Tailwind CSS', 'Supabase'],
    imageSrc: '/projects/commerce-hub-card.png',
    imageAlt: 'Commerce Hub product operations view',
    mockup: 'browser',
    imagePosition: 'center top',
    status: 'live',
    statusLabel: 'Production Ready',
    detailPath: null,
  },
]

const HOME_SERVICES = [
  {
    title: 'Custom Web Platforms',
    description: 'Business platforms and client portals built around your workflows, data, and growth plans.',
    icon: LayoutGrid,
  },
  {
    title: 'AI-Powered Tools',
    description: 'Practical AI assistants, reporting helpers, and workflow automation connected to real operations.',
    icon: Sparkles,
  },
  {
    title: 'MVP Development',
    description: 'Production-minded MVPs that help founders validate a product without throwing away the foundation.',
    icon: Rocket,
  },
]

const WHY_POINTS = [
  {
    title: 'Business-first thinking',
    text: 'We start with the operational problem, constraints, and outcomes—then design software that fits how your company works.',
  },
  {
    title: 'Custom architecture',
    text: 'Systems are modeled for your data and permissions, so you are not forced into off-the-shelf compromises.',
  },
  {
    title: 'Scalable engineering',
    text: 'We build with clear boundaries, reliable backends, and deployment practices that support growth after launch.',
  },
  {
    title: 'Security & performance',
    text: 'Access control, secure defaults, and measurable performance are treated as product requirements—not afterthoughts.',
  },
  {
    title: 'AI readiness',
    text: 'Where it helps, we design for automation and AI features without adding complexity your team cannot operate.',
  },
  {
    title: 'Long-term partnership',
    text: 'Launch is the start. We support iteration, maintenance, and expansion as your business requirements evolve.',
  },
]

const INDUSTRIES = [
  { title: 'Education', text: 'Solutions for institutes managing students, attendance, exams, and parent communication.' },
  { title: 'Retail', text: 'Solutions for inventory, commerce operations, and customer-facing digital storefronts.' },
  { title: 'Professional Services', text: 'Solutions for scheduling, client portals, billing workflows, and internal reporting.' },
  { title: 'Healthcare operations', text: 'Solutions for operational workflows where clarity, access control, and reliability matter.' },
  { title: 'Startups', text: 'Solutions for founders validating a product with a production-minded MVP foundation.' },
  { title: 'Growing businesses', text: 'Solutions for companies replacing manual processes with software they can own and scale.' },
]

const PROCESS_STEPS = [
  { step: '01', title: 'Discover', text: 'Understand the business problem, users, and constraints.', icon: Search },
  { step: '02', title: 'Design', text: 'Shape the experience and system design before heavy build work.', icon: PenLine },
  { step: '03', title: 'Build', text: 'Develop, integrate, and test the product in focused iterations.', icon: Code2 },
  {
    step: '04',
    title: 'Launch & Support',
    text: 'Deploy, monitor, and keep improving the system after launch.',
    icon: LifeBuoy,
  },
]

const TECH_STACK = [
  'Next.js',
  'React',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'PostgreSQL',
  'Supabase',
  'Tailwind CSS',
  'React Native',
  'Expo',
  'Vercel',
  'AI / LLM integrations',
]

const FAQ_ITEMS = [
  {
    q: 'What does Wovello do?',
    a: 'Wovello designs and builds custom software, business platforms, SaaS products, and AI-assisted systems for companies that need more than off-the-shelf tools.',
  },
  {
    q: 'What type of businesses does Wovello work with?',
    a: 'We work with business owners, growing companies, startups with serious product ideas, and teams replacing manual processes with software they can operate long term.',
  },
  {
    q: 'What is custom software development?',
    a: 'Custom software is built around your workflows, data, and permissions—so the product fits your business instead of forcing your business into a generic tool.',
  },
  {
    q: 'Can Wovello build a complete SaaS product?',
    a: 'Yes. We can help plan and build SaaS foundations including authentication, multi-tenant patterns, core product flows, and production deployment.',
  },
  {
    q: 'Can Wovello integrate AI into an existing business system?',
    a: 'Yes—where it creates clear value. Typical work includes assistants, reporting helpers, and workflow automation connected to your existing APIs and data.',
  },
  {
    q: 'How does a custom software project work?',
    a: 'We move through discovery, design, build, launch, and ongoing support—with clear milestones and decisions at each stage.',
  },
  {
    q: 'How long does custom software development take?',
    a: 'Timelines depend on scope and complexity. Smaller MVPs may ship in weeks; larger business platforms are planned in phased milestones over months.',
  },
  {
    q: 'How much does custom software development cost?',
    a: 'Cost depends on features, integrations, platforms, and ongoing support needs. After a short discovery conversation we can outline a realistic range and phased plan.',
  },
  {
    q: 'Can Wovello maintain and scale software after launch?',
    a: 'Yes. We support post-launch improvements, reliability work, feature expansion, and operational handoff as your product grows.',
  },
]

function cleanInsightText(value) {
  return String(value || '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\bIntroduction\b[:.\-–]?\s*/gi, '')
    .replace(/\bExplain\s*:\s*/gi, '')
    .replace(/\bWhat readers will learn\.?\s*/gi, '')
    .replace(/\bSection\s+\d+\b[:.\-–]?\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncateAtWord(text, maxLength) {
  if (text.length <= maxLength) return text
  const sliced = text.slice(0, maxLength)
  const lastSpace = sliced.lastIndexOf(' ')
  const clipped = (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:]+$/, '')
  return `${clipped}…`
}

function getInsightExcerpt(post) {
  const plain = cleanInsightText(post.body_html)
  const fallback = [post.meta_description, post.description_2, post.description_1]
    .map((value) => cleanInsightText(value))
    .find(Boolean)
  const meta = cleanInsightText(post.meta_description)
  const usableMeta = meta && /[.!?]/.test(meta) && meta.split(',').length < 4 ? meta : ''
  const text = usableMeta || plain || fallback || 'Read the full article.'
  const sentences = (text.match(/[^.!?]+[.!?]+/g) || [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 28 && !/^why\b/i.test(sentence))
  if (sentences.length) {
    const firstTwo = sentences.slice(0, 2).join(' ').trim()
    if (firstTwo.length >= 70) return truncateAtWord(firstTwo, 168)
  }
  return truncateAtWord(text, 168)
}

function HeroWave({ reduceMotion }) {
  return (
    <div className={`hero-wave-field${reduceMotion ? ' is-static' : ''}`} aria-hidden="true">
      <svg className="hero-wave hero-wave--one" viewBox="0 0 900 620">
        <defs>
          <linearGradient id="heroWaveFill" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.04" />
          </linearGradient>
          <radialGradient id="heroWaveFade" cx="70%" cy="16%" r="68%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.78" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id="heroWaveMask">
            <rect width="900" height="620" fill="url(#heroWaveFade)" />
          </mask>
        </defs>
        <g mask="url(#heroWaveMask)">
          <path
            d="M120 96 C 230 28, 350 136, 490 86 C 620 40, 730 122, 860 78 C 820 168, 740 214, 620 196 C 490 174, 390 246, 260 210 C 170 184, 120 164, 120 176 Z"
            fill="url(#heroWaveFill)"
          />
        </g>
      </svg>
      <svg className="hero-wave hero-wave--two" viewBox="0 0 900 620">
        <defs>
          <linearGradient id="heroWaveFillSoft" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#2563EB" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.03" />
          </linearGradient>
          <radialGradient id="heroWaveFadeSoft" cx="62%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id="heroWaveMaskSoft">
            <rect width="900" height="620" fill="url(#heroWaveFadeSoft)" />
          </mask>
        </defs>
        <g mask="url(#heroWaveMaskSoft)">
          <path
            d="M70 186 C 200 112, 320 226, 470 176 C 600 132, 720 222, 850 170 C 800 286, 690 332, 550 308 C 410 282, 300 352, 170 318 C 100 300, 70 268, 70 268 Z"
            fill="url(#heroWaveFillSoft)"
          />
        </g>
      </svg>
    </div>
  )
}

function CaseStudyCard({ study }) {
  const [imageFailed, setImageFailed] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const cardRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const isInView = useInView(cardRef, { once: true, amount: 0.25 })
  const isLive = study.status === 'live'

  return (
    <motion.article
      ref={cardRef}
      className={`case-study-card ${isLive ? 'is-live' : 'is-lab'}`}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={reducedMotion || isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={`case-study-media case-study-media--${study.mockup}`}>
        {study.mockup === 'browser' ? (
          <div className="case-study-browser-chrome" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        ) : null}
        <div className="case-study-media-frame">
          {!imageLoaded && !imageFailed ? <div className="media-placeholder" aria-hidden="true" /> : null}
          {!imageFailed ? (
            study.mockup === 'mobile' ? (
              <div className="case-study-phone">
                <span className="case-study-phone-notch" aria-hidden="true" />
                <img
                  src={study.imageSrc}
                  alt={study.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="case-study-media-img"
                  style={{ objectPosition: study.imagePosition }}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageFailed(true)}
                />
              </div>
            ) : (
              <img
                src={study.imageSrc}
                alt={study.imageAlt}
                loading="lazy"
                decoding="async"
                className="case-study-media-img"
                style={{ objectPosition: study.imagePosition }}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            )
          ) : (
            <div className="case-study-media-fallback" role="img" aria-label={study.imageAlt}>
              <span>{study.mockup === 'mobile' ? 'Mobile UI Preview' : 'Dashboard Preview'}</span>
              <strong>{study.name}</strong>
            </div>
          )}
        </div>
      </div>

      <div className="case-study-body">
        <span className={`case-study-badge ${isLive ? 'is-live' : 'is-lab'}`}>
          <span className="case-study-badge-dot" aria-hidden="true" />
          {study.statusLabel}
        </span>
        <p className="case-study-industry">{study.industry}</p>
        <h3>{study.name}</h3>
        <p className="case-study-desc">{study.description}</p>
        <p className="case-study-detail">{study.problem}</p>
        <ul className="case-study-tags" aria-label={`${study.name} technologies`}>
          {study.tech.map((tag) => (
            <li key={`${study.key}-${tag}`}>{tag}</li>
          ))}
        </ul>
        {study.detailPath ? (
          <Link to={study.detailPath} className="case-study-cta">
            View Case Study →
          </Link>
        ) : (
          <a href="#contact" className="case-study-cta">
            Discuss this build →
          </a>
        )}
      </div>
    </motion.article>
  )
}

function FaqItem({ item, open, onToggle }) {
  return (
    <div className={`home-faq-item${open ? ' is-open' : ''}`}>
      <button type="button" className="home-faq-question" aria-expanded={open} onClick={onToggle}>
        <span>{item.q}</span>
        <span className="home-faq-icon" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open ? <p className="home-faq-answer">{item.a}</p> : null}
    </div>
  )
}

function Home() {
  const location = useLocation()
  const [insightPosts, setInsightPosts] = useState([])
  const [insightsLoading, setInsightsLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState(0)
  const [heroLoaded, setHeroLoaded] = useState(false)
  const [heroFailed, setHeroFailed] = useState(false)
  const heroImageRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const sectionMotion = reduceMotion
    ? { initial: false, animate: 'visible' }
    : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.2 } }

  useSeo({
    ...DEFAULT_SEO,
    path: '/',
    title: 'Custom Software Development Company',
    description: DEFAULT_SEO.description,
  })

  useEffect(() => {
    upsertJsonLd('wovello-org', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon-512x512.png`,
      description: DEFAULT_SEO.description,
      sameAs: [],
    })
    upsertJsonLd('wovello-website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    })
    upsertJsonLd('wovello-webpage', {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Custom Software Development Company | Wovello',
      url: SITE_URL,
      description: DEFAULT_SEO.description,
      isPartOf: { '@type': 'WebSite', url: SITE_URL, name: SITE_NAME },
    })
  }, [])

  useEffect(() => {
    const id = location.hash?.replace('#', '')
    if (!id) return
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  useEffect(() => {
    const image = heroImageRef.current
    if (image?.complete && image.naturalWidth > 0) setHeroLoaded(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadInsights() {
      const { data, error } = await fetchBlogs()
      if (cancelled) return
      if (!error) setInsightPosts((data ?? []).slice(0, 3))
      setInsightsLoading(false)
    }
    loadInsights()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="home-page">
      <Navbar />

      <section className="hero-section">
        <HeroWave reduceMotion={reduceMotion} />
        <div className="hero-inner">
          <div className="hero-layout">
            <motion.div
              className="hero-content"
              variants={heroContainerVariants}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
            >
              <motion.p className="hero-kicker" variants={reduceMotion ? undefined : heroItemVariants}>
                Premium Software Company
              </motion.p>
              <motion.h1
                className="hero-title"
                aria-label={HERO_HEADLINE}
                variants={reduceMotion ? undefined : heroContainerVariants}
              >
                {HERO_HEADLINE_WORDS.map((word) => (
                  <motion.span
                    key={word.text}
                    className={`hero-title-word${word.accent ? ' hero-title-accent' : ''}`}
                    variants={reduceMotion ? undefined : heroWordVariants}
                    aria-hidden="true"
                  >
                    {word.text}
                    {' '}
                  </motion.span>
                ))}
              </motion.h1>
              <motion.p className="hero-subtitle" variants={reduceMotion ? undefined : heroItemVariants}>
                Custom platforms, business systems, and AI-powered tools engineered for companies that need
                software they can operate and scale.
              </motion.p>
              <motion.div className="hero-actions" variants={reduceMotion ? undefined : heroItemVariants}>
                <a href="#contact" className="hero-btn hero-btn-primary">
                  Discuss Your Project
                </a>
                <a href="#projects" className="hero-btn hero-btn-secondary">
                  View Case Studies
                </a>
              </motion.div>
              <motion.ul
                className="hero-capabilities"
                aria-label="Core capabilities"
                variants={reduceMotion ? undefined : heroItemVariants}
              >
                {HERO_CAPABILITIES.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.id} className="hero-capability-item">
                      <Icon size={16} strokeWidth={2} aria-hidden="true" />
                      <span>{item.label}</span>
                    </li>
                  )
                })}
              </motion.ul>
            </motion.div>

            <motion.div
              className="hero-visual-wrap"
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.28, ease: heroEase }}
            >
              <motion.div
                className="hero-visual-float"
                animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                transition={
                  reduceMotion ? undefined : { duration: 6.8, repeat: Infinity, ease: 'easeInOut' }
                }
              >
                <div className="hero-browser">
                  <div className="hero-browser-chrome" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="hero-browser-stage">
                    {!heroLoaded && !heroFailed ? <div className="media-placeholder" aria-hidden="true" /> : null}
                    {!heroFailed ? (
                      <img
                        ref={heroImageRef}
                        src="/projects/commerce-hub-hero.png"
                        alt="Commerce Hub product dashboard"
                        className={`hero-browser-img${heroLoaded ? ' is-loaded' : ''}`}
                        width={1040}
                        height={700}
                        decoding="async"
                        fetchPriority="high"
                        loading="eager"
                        onLoad={() => setHeroLoaded(true)}
                        onError={() => setHeroFailed(true)}
                      />
                    ) : (
                      <div className="hero-browser-fallback">Product preview unavailable</div>
                    )}
                  </div>
                </div>
              </motion.div>
              {HERO_FLOAT_CARDS.map((card) => (
                <span key={card.id} className={`hero-float-card ${card.className}${reduceMotion ? ' is-static' : ''}`}>
                  {card.label}
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <motion.section
        className="home-band"
        id="services"
        variants={sectionVariants}
        {...sectionMotion}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Services
          </motion.p>
          <motion.h2 variants={itemVariants}>What We Build</motion.h2>
          <motion.p className="home-section-lead" variants={itemVariants}>
            Three focused engagements for companies that need software they can own.
          </motion.p>
        </header>
        <div className="services-grid-modern">
          {HOME_SERVICES.map((service) => {
            const Icon = service.icon
            return (
              <motion.article key={service.title} className="service-modern-card" variants={itemVariants}>
                <span className="service-icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={2} />
                </span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <a href="#contact" className="text-link">
                  Discuss this service →
                </a>
              </motion.article>
            )
          })}
        </div>
      </motion.section>

      <motion.section
        className="home-band case-studies-section"
        id="projects"
        variants={sectionVariants}
        {...(reduceMotion
          ? { initial: false, animate: 'visible' }
          : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.15 } })}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Featured Builds
          </motion.p>
          <motion.h2 variants={itemVariants}>Built for Real Business Problems.</motion.h2>
          <motion.p className="home-section-lead" variants={itemVariants}>
            Case studies that show how we turn operational friction into production software.
          </motion.p>
        </header>
        <div className="case-studies-list">
          {CASE_STUDIES.map((study) => (
            <CaseStudyCard key={study.key} study={study} />
          ))}
        </div>
      </motion.section>

      <motion.section
        className="home-band"
        id="process"
        variants={sectionVariants}
        {...sectionMotion}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Process
          </motion.p>
          <motion.h2 variants={itemVariants}>From first conversation to launch.</motion.h2>
        </header>
        <ol className="process-grid">
          {PROCESS_STEPS.map((step) => {
            const Icon = step.icon
            return (
              <motion.li key={step.step} className="process-card" variants={itemVariants}>
                <span className="process-card-top">
                  <span className="process-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <span className="process-step">{step.step}</span>
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </motion.li>
            )
          })}
        </ol>
      </motion.section>

      <motion.section
        className="home-band"
        id="about"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Why Wovello
          </motion.p>
          <motion.h2 variants={itemVariants}>Software designed around real operations.</motion.h2>
          <motion.p className="home-section-lead" variants={itemVariants}>
            Wovello is a software engineering partner for companies that need systems designed around
            real work—not disposable websites.
          </motion.p>
        </header>
        <div className="why-grid">
          {WHY_POINTS.map((point) => (
            <motion.article key={point.title} className="why-card" variants={itemVariants}>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="home-band"
        id="solutions"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Solutions
          </motion.p>
          <motion.h2 variants={itemVariants}>Where Custom Software Creates Leverage</motion.h2>
          <motion.p className="home-section-lead" variants={itemVariants}>
            We build solutions for teams across industries who need software that fits their process.
          </motion.p>
        </header>
        <div className="industries-grid">
          {INDUSTRIES.map((item) => (
            <motion.article key={item.title} className="industry-card" variants={itemVariants}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="home-band"
        id="engineering"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            Engineering
          </motion.p>
          <motion.h2 variants={itemVariants}>Technology We Use in Delivery</motion.h2>
          <motion.p className="home-section-lead" variants={itemVariants}>
            A practical stack used across our web, mobile, and backend delivery—selected for
            reliability and maintainability.
          </motion.p>
        </header>
        <ul className="tech-stack-grid">
          {TECH_STACK.map((tech) => (
            <motion.li key={tech} className="tech-chip" variants={itemVariants}>
              {tech}
            </motion.li>
          ))}
        </ul>
      </motion.section>

      <motion.section
        className="home-band"
        id="insights"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <header className="home-section-head home-section-head--split">
          <div>
            <motion.p className="home-section-tag" variants={itemVariants}>
              Insights
            </motion.p>
            <motion.h2 variants={itemVariants}>Practical Guidance for Software Decisions</motion.h2>
            <motion.p className="home-section-lead" variants={itemVariants}>
              Notes for business owners evaluating custom software, SaaS builds, and automation.
            </motion.p>
          </div>
          <motion.div variants={itemVariants}>
            <Link to="/blog" className="hero-btn hero-btn-secondary">
              View all insights
            </Link>
          </motion.div>
        </header>

        {insightsLoading ? (
          <div className="insights-grid" aria-hidden="true">
            {[0, 1, 2].map((key) => (
              <div key={key} className="insight-card insight-card--skeleton">
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : insightPosts.length > 0 ? (
          <div className="insights-grid">
            {insightPosts.map((post) => (
              <motion.article key={post.id} className="insight-card" variants={itemVariants}>
                <h3>
                  <Link to={`/blog/${post.id}`}>{post.title}</Link>
                </h3>
                <p>{getInsightExcerpt(post)}</p>
                <Link to={`/blog/${post.id}`} className="text-link">
                  Read article →
                </Link>
              </motion.article>
            ))}
          </div>
        ) : (
          <motion.div className="insights-empty" variants={itemVariants}>
            <p>
              We publish guidance for growing companies deciding when to build custom software,
              how to plan SaaS products, and where AI automation creates real operational value.
            </p>
            <Link to="/blog" className="text-link">
              Visit the insights library →
            </Link>
          </motion.div>
        )}
      </motion.section>

      <motion.section
        className="home-band"
        id="faq"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <header className="home-section-head">
          <motion.p className="home-section-tag" variants={itemVariants}>
            FAQ
          </motion.p>
          <motion.h2 variants={itemVariants}>Questions Businesses Ask Before Starting</motion.h2>
        </header>
        <div className="home-faq-list">
          {FAQ_ITEMS.map((item, index) => (
            <FaqItem
              key={item.q}
              item={item}
              open={openFaq === index}
              onToggle={() => setOpenFaq((current) => (current === index ? -1 : index))}
            />
          ))}
        </div>
      </motion.section>

      <motion.section
        className="home-band final-cta-section"
        id="contact"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <div className="final-cta-panel">
          <header className="home-section-head">
            <motion.p className="home-section-tag" variants={itemVariants}>
              Start a Project
            </motion.p>
            <motion.h2 variants={itemVariants}>Have a software idea to discuss?</motion.h2>
            <motion.p className="home-section-lead" variants={itemVariants}>
              Tell us what you need to build. We will help turn the requirements into a production-ready
              plan.
            </motion.p>
          </header>
          <ProjectInquiryForm idPrefix="home" />
        </div>
      </motion.section>

      <Footer />
    </main>
  )
}

export default Home
