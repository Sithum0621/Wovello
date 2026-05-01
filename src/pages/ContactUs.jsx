import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './SubPages.css'

function ContactUs() {
  return (
    <main className="subpage">
      <Navbar />

      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">Get In Touch</p>
          <h1>Contact Wovello</h1>
          <p>
            Partner with our software experts to build secure, future-ready digital products for
            your business.
          </p>
        </header>

        <div className="contact-layout">
          <article className="contact-form-card">
            <h3>Send us a message</h3>
            <form className="contact-form">
              <label htmlFor="name">Full name</label>
              <input id="name" type="text" placeholder="Your name" />

              <label htmlFor="email">Email</label>
              <input id="email" type="email" placeholder="you@company.com" />

              <label htmlFor="message">Project details</label>
              <textarea id="message" placeholder="Tell us what you want to build..." />

              <button type="button">Submit inquiry</button>
            </form>
          </article>

          <article className="contact-info-card">
            <h3>Contact info</h3>
            <p>Email: hello@wovello.com</p>
            <p>Phone: +1 (555) 010-2026</p>
            <p>Location: Global remote delivery with enterprise support.</p>

            <div className="map-card">
              <h3>Office map</h3>
              <div className="map-placeholder">Map placeholder</div>
            </div>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default ContactUs
