import { Link } from 'react-router-dom'
import wovelloLogo from '../assets/wovello-logo.png'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="site-footer-main">
        <div className="site-footer-branding">
          <div className="site-footer-brand-lockup">
            <img src={wovelloLogo} alt="" className="site-footer-logo-mark" width={44} height={44} decoding="async" />
            <p className="site-footer-logo">WOVELLO</p>
          </div>
          <p>Premium software engineering for bold digital companies.</p>
        </div>

        <div className="site-footer-links">
          <h3>Quick Links</h3>
          <Link to="/company#about">About Us</Link>
          <Link to="/company#contact">Contact Us</Link>
          <Link to="/company#legal">Privacy & Policies</Link>
          <Link to="/login">Admin Portal</Link>
        </div>

        <div className="site-footer-social">
          <h3>Social</h3>
          <div className="social-icons">
            <a href="#" aria-label="LinkedIn" title="LinkedIn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.94 8.5v9h-3v-9h3Zm.2-2.76c0 .95-.72 1.72-1.7 1.72-.98 0-1.7-.77-1.7-1.72 0-.96.73-1.72 1.72-1.72.98 0 1.68.76 1.68 1.72ZM20.06 12.02v5.48h-3v-5.13c0-1.3-.47-2.2-1.65-2.2-.9 0-1.43.62-1.67 1.2-.08.21-.11.5-.11.8v5.33h-3s.04-8.65 0-9h3v1.28c.4-.62 1.13-1.5 2.75-1.5 2.01 0 3.53 1.31 3.53 4.14Z" />
              </svg>
            </a>
            <a href="#" aria-label="GitHub" title="GitHub">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.8-.26.8-.58v-2.1c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.1-.74.08-.72.08-.72 1.2.08 1.84 1.24 1.84 1.24 1.08 1.85 2.82 1.32 3.5 1 .1-.78.42-1.32.76-1.62-2.67-.3-5.48-1.34-5.48-5.95 0-1.3.47-2.37 1.24-3.2-.12-.3-.54-1.53.12-3.18 0 0 1-.33 3.3 1.22a11.4 11.4 0 0 1 6 0c2.3-1.55 3.3-1.22 3.3-1.22.66 1.65.24 2.88.12 3.18.77.83 1.24 1.9 1.24 3.2 0 4.62-2.82 5.64-5.5 5.94.43.38.82 1.12.82 2.27v3.36c0 .32.2.7.82.58A12 12 0 0 0 12 .5Z" />
              </svg>
            </a>
            <a href="#" aria-label="X" title="X">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m13.85 10.23 6.9-8.03H19.1l-6 6.97L8.29 2.2H2.5l7.24 10.53L2.5 21.8h1.66l6.32-7.34 5.04 7.34h5.79l-7.46-10.86Zm-2.53 2.94-.75-1.08L4.6 3.52h2.64l4.82 6.95.74 1.08 6.25 8.99h-2.64l-5.07-7.37Z" />
              </svg>
            </a>
          </div>
        </div>

        <div className="site-footer-newsletter">
          <h3>Newsletter Subscribe</h3>
          <p>Stay updated with Wovello Tech</p>
          <form className="newsletter-form">
            <input type="email" placeholder="Enter your email" aria-label="Email address" />
            <button type="button">Subscribe</button>
          </form>
        </div>
      </div>
    </footer>
  )
}

export default Footer
