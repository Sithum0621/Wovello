import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './SubPages.css'

function Services() {
  return (
    <main className="subpage">
      <Navbar />

      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">What We Build</p>
          <h1>Technology Services</h1>
          <p>
            Wovello delivers full-spectrum engineering services for startups and enterprises,
            combining modern development standards with high-security architecture.
          </p>
        </header>

        <div className="subpage-grid">
          <article className="subpage-card">
            <h3>Web Development</h3>
            <p>Responsive web platforms with scalable architecture and premium UX.</p>
          </article>
          <article className="subpage-card">
            <h3>App Development</h3>
            <p>Cross-platform mobile and desktop apps optimized for speed and maintainability.</p>
          </article>
          <article className="subpage-card">
            <h3>AI Solutions</h3>
            <p>Intelligent automations, assistants, and predictive systems powered by modern AI.</p>
          </article>
          <article className="subpage-card">
            <h3>Cloud Engineering</h3>
            <p>Reliable cloud-native infrastructure with monitoring, CI/CD, and cost control.</p>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default Services
