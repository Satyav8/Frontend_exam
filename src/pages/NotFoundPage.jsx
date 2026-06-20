import { Link } from 'react-router-dom'
import '../styles/NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <div className="err-page">
      <h1 className="err-code">404</h1>
      <p className="err-text">Page not found</p>
      <Link to="/" className="home-link">Back to dashboard</Link>
    </div>
  )
}
