import { Link } from 'react-router-dom'
import { traders } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { useRepDemo } from '../state/RepDemoContext'

export function VisitsPage() {
  const { locale, t } = useLocale()
  const { visits, locationEnabled, enableLocation, activeVisitId } = useRepDemo()

  return (
    <>
      <header className="page-head">
        <h1>{t('navVisits')}</h1>
        <p className="flow-steps">
          <span>{t('checkIn')}</span>
          <span>{t('visitLog')}</span>
          <span>{t('checkOut')}</span>
        </p>
      </header>

      {!locationEnabled ? (
        <button type="button" className="primary-btn" onClick={enableLocation}>
          {t('enableLocation')}
        </button>
      ) : null}

      {activeVisitId ? (
        <div className="notice-warn" role="status">
          {t('finishActiveVisitFirst')}
        </div>
      ) : null}

      {visits.length === 0 ? (
        <p className="empty-state">{t('emptyList')}</p>
      ) : (
        visits.map((v) => {
          const trader = traders.find((tr) => tr.id === v.traderId)
          const blockStart = Boolean(activeVisitId) && v.status === 'planned'
          return (
            <article className="list-card" key={v.id}>
              <div className="list-card-top">
                <div>
                  <strong>
                    {trader ? (locale === 'ar' ? trader.nameAr : trader.nameEn) : v.traderId}
                  </strong>
                  <div className="muted">
                    {trader ? (locale === 'ar' ? trader.areaAr : trader.areaEn) : ''}
                  </div>
                </div>
                <span className={`badge ${v.status}`}>
                  {v.status === 'planned'
                    ? t('visitPlanned')
                    : v.status === 'active'
                      ? t('visitActive')
                      : t('visitDone')}
                </span>
              </div>
              <div className="map-fake">
                <div className="map-pin" />
              </div>
              {v.status === 'planned' && !blockStart ? (
                <div className="card-actions">
                  <Link to={`/visits/${v.id}`} className="primary-btn">
                    {t('startVisit')}
                  </Link>
                </div>
              ) : null}
              {v.status === 'active' ? (
                <div className="card-actions">
                  <Link to={`/visits/${v.id}`} className="primary-btn">
                    {t('goToVisit')}
                  </Link>
                </div>
              ) : null}
              {v.status === 'done' ? (
                <div className="muted">
                  {t('gpsLogged')}: {v.checkInLat?.toFixed(3)}, {v.checkInLng?.toFixed(3)}
                  {' · '}
                  {v.checkOutLat?.toFixed(3)}, {v.checkOutLng?.toFixed(3)}
                </div>
              ) : null}
            </article>
          )
        })
      )}
    </>
  )
}
