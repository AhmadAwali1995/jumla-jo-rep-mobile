import { NavLink, Navigate, Outlet } from 'react-router-dom'
import { useLocale } from '../i18n/LocaleContext'
import { useRepDemo } from '../state/RepDemoContext'

function IconHome() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  )
}

function IconBox() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 8.5 12 4l8.5 4.5v7L12 20l-8.5-4.5v-7Z" />
      <path d="M3.5 8.5 12 13l8.5-4.5M12 13v7" />
    </svg>
  )
}

function IconRoute() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
      <path d="M9 7.5h5.5a3 3 0 0 1 0 6H9.5a3 3 0 0 0 0 6H15" />
    </svg>
  )
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19.5c1.6-3.2 4-4.8 7-4.8s5.4 1.6 7 4.8" />
    </svg>
  )
}

export function MobileShell() {
  const { t, toggleLocale } = useLocale()
  const { authed } = useRepDemo()

  if (!authed) return <Navigate to="/login" replace />

  return (
    <div className="phone-shell">
      <div className="top-strip">
        <div className="brand-mark">
          <strong>{t('brandRep')}</strong>
          <span>{t('demoNote')}</span>
        </div>
        <button type="button" className="chip-btn" onClick={toggleLocale}>
          {t('langToggle')}
        </button>
      </div>
      <div className="content">
        <Outlet />
      </div>
      <nav className="bottom-nav" aria-label={t('brandRep')}>
        <NavLink to="/" end>
          <span className="nav-icon">
            <IconHome />
          </span>
          {t('navHome')}
        </NavLink>
        <NavLink to="/consignments">
          <span className="nav-icon">
            <IconBox />
          </span>
          {t('navConsignments')}
        </NavLink>
        <NavLink to="/visits">
          <span className="nav-icon">
            <IconRoute />
          </span>
          {t('navVisits')}
        </NavLink>
        <NavLink to="/profile">
          <span className="nav-icon">
            <IconUser />
          </span>
          {t('navProfile')}
        </NavLink>
      </nav>
    </div>
  )
}
