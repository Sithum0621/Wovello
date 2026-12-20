import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { motion } from 'framer-motion'
import { useSeo } from '../hooks/useSeo'
import './SubPages.css'

const serviceCards = [
  {
    title: 'Custom Web Architectures',
    description: 'Scalable web platforms engineered for speed, resilience, and long-term product growth.',
    image:
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'AI & Workflow Automation',
    description:
      'Intelligent automation systems that reduce manual overhead and improve operational decision-making.',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'Cyber Defense & Security',
    description:
      'Security-first engineering, threat-aware architecture, and robust protection across your digital ecosystem.',
    image:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'UI/UX Design & Branding',
    description:
      'Conversion-focused experiences and visual systems that elevate your brand and product usability.',
    image:
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'Mobile App Development',
    description:
      'Native and cross-platform mobile apps built for performance, retention, and seamless user journeys.',
    image:
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'Cloud Infrastructure & DevOps',
    description:
      'Reliable cloud foundations with CI/CD, observability, and infrastructure automation at enterprise scale.',
    image:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'E-commerce & Digital Growth',
    description:
      'High-conversion commerce experiences, growth analytics, and optimization strategies for revenue expansion.',
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=80',
  },
  {
    title: 'Embedded Systems & IoT',
    description:
      'Connected hardware-software ecosystems with secure telemetry, edge control, and real-time intelligence.',
    image:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
  },
]

function Projects() {
  useSeo({
    title: 'Portfolio',
    description:
      'Explore Wovello capabilities across custom web architectures, AI automation, mobile products, and secure digital platforms.',
    keywords: 'Wovello portfolio, software projects, web development, AI automation',
    path: '/projects',
  })

  return (
    <main className="subpage">
      <Navbar />

      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">Portfolio</p>
          <h1>What We Can Do</h1>
          <p>
            Partner with Wovello to transform your vision into high-performance digital reality.
          </p>
        </header>

        <div className="subpage-grid">
          {serviceCards.map(({ title, description, image }, index) => (
            <motion.article
              className="subpage-card"
              key={title}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.05 }}
            >
              <div className="subpage-card-media">
                <img src={image} alt={title} loading="lazy" decoding="async" />
                <div className="subpage-card-overlay" aria-hidden="true" />
              </div>
              <div className="subpage-card-content">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default Projects
