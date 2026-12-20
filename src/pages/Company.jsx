import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProjectInquiryForm from '../components/ProjectInquiryForm'
import { useSeo } from '../hooks/useSeo'
import './Company.css'

const sectionIn = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

function Company() {
  const location = useLocation()

  useSeo({
    title: 'About Wovello',
    description:
      'Learn about Wovello, our engineering approach, contact options, and policies for secure custom software delivery.',
    keywords: 'Wovello company, about Wovello, contact Wovello, custom software company',
    path: '/company',
  })

  useEffect(() => {
    const id = location.hash?.replace('#', '')
    if (!id) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const section = document.getElementById(id)
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash])

  return (
    <main className="company-page">
      <div className="company-mesh company-mesh-blue" aria-hidden="true" />
      <div className="company-mesh company-mesh-lime" aria-hidden="true" />

      <Navbar />

      <section id="about" className="company-section company-about">
        <motion.div
          className="company-intro glass-company"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
        >
          <p className="company-kicker">Company</p>
          <h1>About Wovello</h1>
          <p>
            Wovello is a premium software engineering company that builds custom software, business
            platforms, SaaS products, and AI-powered systems for growing businesses and decision
            makers who need more than off-the-shelf tools.
          </p>
        </motion.div>

        <div className="company-about-grid">
          <motion.article
            className="company-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Vision</h3>
            <p>
              To be a trusted engineering partner for companies building serious software products and
              internal systems that scale with their operations.
            </p>
          </motion.article>
          <motion.article
            className="company-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Mission</h3>
            <p>
              Understand business problems clearly, design the right architecture, and deliver
              production-ready software teams can operate and grow with confidence.
            </p>
          </motion.article>
          <motion.article
            className="company-card glass-company"
            variants={sectionIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h3>Approach</h3>
            <p>
              Business-first discovery, custom architecture, secure delivery, and long-term support—
              without unsupported claims or one-size-fits-all templates.
            </p>
          </motion.article>
        </div>
      </section>

      <section id="contact" className="company-section company-contact">
        <motion.div
          className="glass-company company-contact-wrap"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <h2>Start a Project</h2>
          <p>Share your requirements and we will respond with a clear next step.</p>
          <ProjectInquiryForm idPrefix="company" />
        </motion.div>
      </section>

      <section id="legal" className="company-section company-legal">
        <motion.article
          className="glass-company company-legal-wrap"
          variants={sectionIn}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <h2>Privacy & Policies</h2>
          <div className="company-legal-content">
            <h3>Privacy Policy</h3>
            <p>
              Wovello protects client and user data with encryption, access controls, and monitored
              infrastructure practices. We collect only the information required to deliver contracted
              services and maintain reliable software operations.
            </p>
            <p>
              We maintain strict confidentiality on project assets, source code, architecture, and
              proprietary business logic. No confidential material is disclosed outside authorized
              delivery workflows.
            </p>
            <h3>Terms of Service</h3>
            <p>
              Upon full payment and unless otherwise agreed in writing, final custom software
              deliverables are transferred to the client. Wovello retains ownership of pre-existing
              internal frameworks and reusable non-client-specific tooling.
            </p>
            <p>
              We may use secure third-party cloud providers, including platforms such as Supabase,
              Vercel, and comparable enterprise vendors, to host and operate production systems under
              industry-standard security controls.
            </p>
          </div>
        </motion.article>
      </section>

      <Footer />
    </main>
  )
}

export default Company
