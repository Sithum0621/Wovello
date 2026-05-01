import { useState } from 'react'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './Legal.css'

const legalTabs = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Data Protection & Security',
        body: 'Wovello applies industry-standard safeguards to protect client and user data, including encrypted transmission, controlled access, monitored infrastructure, and secure software delivery practices. We only collect the minimum information required to provide our services and improve project outcomes.',
      },
      {
        heading: 'Confidentiality Commitment',
        body: 'All client project materials, source code, architecture, and proprietary business logic are treated as confidential. We do not disclose, resell, or publish client intellectual assets without written authorization, and we enforce strict internal confidentiality controls with project teams.',
      },
      {
        heading: 'Third-Party Cloud Services',
        body: 'To deliver modern software systems, we may use trusted cloud providers and platform services such as Supabase, Vercel, and equivalent enterprise-grade vendors. Data stored through these services is protected by secure infrastructure and access policies aligned with industry best practices.',
      },
      {
        heading: 'Data Retention',
        body: 'Project and support data is retained only as long as necessary for contractual delivery, legal obligations, and service continuity. Clients may request export or removal of data where applicable under the governing agreement.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      {
        heading: 'Service Scope',
        body: 'Wovello delivers software strategy, design, engineering, and operational support as defined in each client engagement agreement. Deliverables, timelines, and acceptance criteria are established in the applicable proposal, statement of work, or contract.',
      },
      {
        heading: 'Intellectual Property',
        body: 'Unless otherwise agreed in writing, ownership of final, paid-for custom software deliverables transfers to the client upon full payment. Wovello retains ownership of pre-existing frameworks, reusable tooling, and generic know-how that does not expose client-specific proprietary logic.',
      },
      {
        heading: 'Confidential Information',
        body: 'Both parties agree to protect confidential information exchanged during the engagement. This includes source code, technical architecture, security controls, product strategy, and operational data. Confidential information may only be used for contract performance purposes.',
      },
      {
        heading: 'Security & Compliance',
        body: 'Wovello follows secure engineering standards and reasonable administrative, technical, and organizational controls. Clients remain responsible for providing accurate compliance requirements and operational constraints relevant to their industry and jurisdiction.',
      },
    ],
  },
}

function Legal() {
  const [activeTab, setActiveTab] = useState('privacy')
  const currentTab = legalTabs[activeTab]

  return (
    <main className="legal-page">
      <Navbar />
      <section className="legal-main">
        <motion.header
          className="legal-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <p className="legal-kicker">Legal</p>
          <h1>Privacy & Terms</h1>
          <p>
            Clear policies designed for enterprise-grade software delivery, confidentiality, and secure cloud operations.
          </p>
        </motion.header>

        <div className="legal-tabs" role="tablist" aria-label="Legal policy tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'privacy'}
            className={`legal-tab-btn ${activeTab === 'privacy' ? 'legal-tab-btn-active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'terms'}
            className={`legal-tab-btn ${activeTab === 'terms' ? 'legal-tab-btn-active' : ''}`}
            onClick={() => setActiveTab('terms')}
          >
            Terms of Service
          </button>
        </div>

        <motion.article
          key={activeTab}
          className="legal-content"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <h2>{currentTab.title}</h2>
          <div className="legal-sections">
            {currentTab.sections.map((section) => (
              <section key={section.heading} className="legal-section-card">
                <h3>{section.heading}</h3>
                <p>{section.body}</p>
              </section>
            ))}
          </div>
        </motion.article>
      </section>
      <Footer />
    </main>
  )
}

export default Legal
