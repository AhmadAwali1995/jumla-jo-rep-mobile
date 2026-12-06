import { Link } from 'react-router-dom'
import { representatives } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { useRepDemo } from '../state/RepDemoContext'

export function HomePage() {
  const { locale, t } = useLocale()
  const { locationEnabled, coords, enableLocation, handovers, visits, activeVisitId, repId } =
    useRepDemo()
  const rep = representatives.find((r) => r.id === repId)
  const open = handovers.filter((h) => h.status !== 'settled' && h.status !== 'returned')
  const planned = visits.filter((v) => v.status === 'planned').length
  const active = visits.filter((v) => v.status === 'active').length

  return (
    <>
      <section className="hero-card">
        <h1>
          {t('welcomeRep')}
          {rep ? `، ${locale === 'ar' ? rep.nameAr : rep.nameEn}` : ''}
        </h1>
        <p>{t('todayRoute')}</p>
        <div className="loc-pill">
          <span className={`loc-dot ${locationEnabled ? 'on' : ''}`} />
          <span>
            {locationEnabled ? t('locationOn') : t('locationOff')}
            {coords ? ` · ${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}` : ''}
          </span>
        </div>
      </section>

      {!locationEnabled ? (
        <button type="button" className="primary-btn" onClick={enableLocation}>
          {t('enableLocation')}
        </button>
      ) : null}

      <div className="stat-grid">
        <div className="stat-tile">
          <label>{t('navConsignments')}</label>
          <strong>{open.length}</strong>
        </div>
        <div className="stat-tile">
          <label>{t('navVisits')}</label>
          <strong>{planned + active}</strong>
        </div>
        <div className="stat-tile">
          <label>{t('cashDue')}</label>
          <strong>{(rep?.cashDue ?? 0).toLocaleString(locale)}</strong>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>{t('consignments')}</h2>
        </div>
        <div className="row">
          <span className="muted">{t('debts')}</span>
          <strong>{open.length}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('cashDue')}</span>
          <strong>
            {(rep?.cashDue ?? 0).toLocaleString(locale)} {t('currency')}
          </strong>
        </div>
        <div className="card-actions">
          <Link to="/consignments" className="ghost-btn">
            {t('navConsignments')}
          </Link>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>{t('navVisits')}</h2>
        </div>
        <div className="row">
          <span className="muted">{t('visitActive')}</span>
          <strong>{activeVisitId ? activeVisitId.toUpperCase() : t('noActiveVisit')}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('todayRoute')}</span>
          <strong>{planned}</strong>
        </div>
        <div className="card-actions">
          {activeVisitId ? (
            <Link to={`/visits/${activeVisitId}`} className="primary-btn">
              {t('goToVisit')}
            </Link>
          ) : (
            <Link to="/visits" className="primary-btn">
              {t('startVisit')}
            </Link>
          )}
        </div>
      </section>
    </>
  )
}
