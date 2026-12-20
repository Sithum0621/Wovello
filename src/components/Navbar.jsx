import { useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import wovelloLogoLight from '../assets/wovello-logo-light.png'
import { useEmbedMode } from '../hooks/useEmbedMode'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/', label: 'Home', type: 'route' },
  { to: '/#services', label: 'Services', type: 'hash', hash: '#services' },
  { to: '/#process', label: 'Process', type: 'hash', hash: '#process' },
  { to: '/projects', label: 'Portfolio', type: 'route' },
  { to: '/blog', label: 'Blog', type: 'route' },
  { to: '/company', label: 'Company', type: 'route' },
  { to: '/#contact', label: 'Contact', type: 'hash', hash: '#contact' },
]

function isActiveLink(link, location) {
  if (link.type === 'hash') {
    return location.pathname === '/' && location.hash === link.hash
  }
  if (link.to === '/') {
    return location.pathname === '/' && !location.hash
  }
  return location.pathname === link.to
}

function Navbar() {
  const { embed } = useEmbedMode()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuId = useId()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  if (embed) return null

  return (
    <header className={`site-navbar${scrolled ? ' is-scrolled' : ''}`}>
      <div className="site-navbar-inner">
        <Link to="/" className="site-navbar-logo" aria-label="Wovello home" onClick={() => setMenuOpen(false)}>
          <img
            src={wovelloLogoLight}
            alt="Wovello"
            className="site-navbar-logo-img"
            width={150}
            height={34}
            decoding="async"
            fetchPriority="high"
          />
        </Link>

        <nav className="site-navbar-desktop" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`site-navbar-link${isActiveLink(link, location) ? ' is-active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-navbar-actions">
          <a href="/#contact" className="site-navbar-cta">
            Start a Project
          </a>
          <button
            type="button"
            className="site-navbar-toggle"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={`site-navbar-burger${menuOpen ? ' is-open' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id={menuId}
        className={`site-navbar-mobile${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="site-navbar-mobile-link" onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <a href="/#contact" className="site-navbar-cta site-navbar-cta--mobile" onClick={() => setMenuOpen(false)}>
            Start a Project
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
