import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './SubPages.css'

function AboutUs() {
  return (
    <main className="subpage">
      <Navbar />

      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">Company Profile</p>
          <h1>About Wovello</h1>
          <p>
            Wovello is a premium software agency delivering secure, scalable digital platforms with
            deep engineering discipline and product-first execution.
          </p>
        </header>

        <div className="subpage-grid">
          <article className="subpage-card">
            <h3>Our Mission</h3>
            <p>Build future-ready software that helps businesses move faster with confidence.</p>
          </article>
          <article className="subpage-card">
            <h3>Our Approach</h3>
            <p>
              We blend strategy, UX, engineering, and cybersecurity to deliver measurable outcomes.
            </p>
          </article>
          <article className="subpage-card">
            <h3>Our Team</h3>
            <p>
              Cross-functional specialists in web, AI, cloud, and platform reliability engineering.
            </p>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default AboutUs
