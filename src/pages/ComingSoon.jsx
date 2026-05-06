import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './SubPages.css'

function ComingSoon() {
  return (
    <main className="subpage">
      <Navbar />
      <section className="subpage-main">
        <header className="subpage-heading">
          <p className="subpage-kicker">Live preview</p>
          <h1>Coming soon</h1>
          <p>
            A public demo for this project is not linked yet. We are finishing the experience—check back
            soon or reach out if you would like early access.
          </p>
        </header>
        <p className="subpage-feedback-muted">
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
