import { Link, NavLink } from 'react-router-dom'
import './SiteHeader.css'

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link to="/" className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <span className="brand-name">Conduit</span>
      </Link>
      <nav className="site-nav" aria-label="Primary">
        <NavLink to="/lessons" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Lessons
        </NavLink>
      </nav>
    </header>
  )
}
