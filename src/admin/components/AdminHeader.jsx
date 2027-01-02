import heroLogo from '../../assets/images/disha-hero-logo.png'
import { navigate } from '../../shared/router.js'

export default function AdminHeader({ admin, onLogout }) {
  return (
    <header className="adm-header">
      <div className="adm-wrap adm-header-inner">
        <a
          href="/admin"
          className="adm-brand"
          onClick={(e) => {
            e.preventDefault()
            navigate('/admin')
          }}
        >
          <img src={heroLogo} alt="" width="32" height="32" style={{ objectFit: 'contain' }} />
          <span>
            DISHA &apos;27
            <small>Admin Console</small>
          </span>
        </a>

        <div className="adm-header-actions">
          {admin?.email && (
            <span className="adm-header-user" title={admin.email}>
              {admin.email}
            </span>
          )}
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => navigate('/admin')}
          >
            All Events
          </button>
          <a href="/" className="adm-btn">
            Public Site
          </a>
          {onLogout && (
            <button type="button" className="adm-btn" onClick={onLogout}>
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
