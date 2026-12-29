import icon from '../../assets/images/disha-icon.png'
import { navigate } from '../../shared/router.js'

export default function AdminHeader() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a
          href="/admin"
          className="brand"
          onClick={(e) => {
            e.preventDefault()
            navigate('/admin')
          }}
        >
          <img src={icon} alt="" width="44" height="44" />
          <span className="pixel">
            DISHA<small>ADMIN CONSOLE</small>
          </span>
        </a>

        <div className="actions" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="btn btn-yellow btn-sm"
            onClick={() => navigate('/admin')}
          >
            All Events
          </button>
          <a href="/" className="btn btn-ghost btn-sm">
            Public Site
          </a>
        </div>
      </div>
    </header>
  )
}
