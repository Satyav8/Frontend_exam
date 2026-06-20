import { Link, useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import '../styles/Navbar.css'

export default function Navbar() {
  const nav = useNavigate()

  function onLogout() {
    Cookies.remove('jwt_token')
    nav('/login')
  }

  return (
    <header className="top-nav">
      <Link to="/" className="logo" aria-label="Go to dashboard home">
        Go Business
      </Link>
      <nav className="nav-actions" aria-label="Primary">
        <Link to="/" className="nav-item">Home</Link>
        <button className="cta-btn">Try for free</button>
        <button className="signout-btn" onClick={onLogout}>Log out</button>
      </nav>
    </header>
  )
}
