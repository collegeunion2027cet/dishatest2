import { Link } from 'react-router-dom'
import { useTitle } from '../../shared/hooks.js'

export default function NotFoundPage() {
  useTitle('Level not found')
  return (
    <div className="wrap page center">
      <h1 className="pixel">404</h1>
      <p>This level does not exist.</p>
      <Link to="/#events" className="btn btn-yellow">
        Back to events
      </Link>
    </div>
  )
}
