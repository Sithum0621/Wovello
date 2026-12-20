import { Link } from 'react-router-dom'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import { useEmbedMode } from '../hooks/useEmbedMode'
import './Footer.css'

function Footer() {
  const { embed } = useEmbedMode()
  if (embed) return null

  return (
    <footer className="site-footer">
      <svg className="site-footer-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 48 C 180 96, 320 8, 520 42 C 760 84, 900 18, 1120 46 C 1260 64, 1360 40, 1440 28 L 1440 120 L 0 120 Z"
          fill="url(#footerWave)"
        />
        <defs>
          <linearGradient id="footerWave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      <div className="site-footer-main">
        <div className="site-footer-branding">
          <img
            src={wovelloLogoLight}
            alt="Wovello"
            className="site-footer-logo-img"
            width={142}
            height={32}
            decoding="async"
          />
          <p>Custom software and AI tools that businesses actually use.</p>
          <a className="site-footer-email" href="mailto:info@wovello.com">
            info@wovello.com
          </a>
        </div>

        <div className="site-footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/projects">Portfolio</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/company">Company</Link>
        </div>

        <div className="site-footer-links">
          <h3>Company</h3>
          <Link to="/company#about">About Wovello</Link>
          <Link to="/#contact">Start a Project</Link>
          <Link to="/company#legal">Privacy & Policies</Link>
        </div>
      </div>
      <p className="site-footer-copy">© {new Date().getFullYear()} Wovello. All rights reserved.</p>
    </footer>
  )
}

export default Footer
