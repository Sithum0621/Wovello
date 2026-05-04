import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import wovelloLogo from '../assets/wovello-logo.png'
import './Navbar.css'

function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
    }

    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-navbar ${scrolled ? 'site-navbar-solid' : ''}`}>
      <div className="site-navbar-inner">
        <Link to="/" className="site-navbar-logo" aria-label="Wovello home">
          <img src={wovelloLogo} alt="" className="site-navbar-logo-mark" width={40} height={40} decoding="async" />
          <span className="site-navbar-logo-text">WOVELLO</span>
        </Link>
        <nav className="site-navbar-links" aria-label="Primary navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/projects">Portfolio</NavLink>
          <NavLink to="/blog">Blog</NavLink>
          <NavLink to="/company#about">Company</NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
