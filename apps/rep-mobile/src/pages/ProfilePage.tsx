import { representatives } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { useRepDemo } from '../state/RepDemoContext'

export function ProfilePage() {
  const { locale, t } = useLocale()
  const { repId, logout, locationEnabled, coords, enableLocation } = useRepDemo()
  const rep = representatives.find((r) => r.id === repId)

  return (
    <>
      <header className="page-head">
        <h1>{t('navProfile')}</h1>
        <p>{rep ? (locale === 'ar' ? rep.nameAr : rep.nameEn) : t('representative')}</p>
      </header>

      <section className="card">
        <div className="row">
          <span className="muted">{t('representative')}</span>
          <strong>{rep ? (locale === 'ar' ? rep.nameAr : rep.nameEn) : '—'}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('phone')}</span>
          <strong>{rep?.contact.phone ?? '—'}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('repSales')}</span>
          <strong>
            {(rep?.sales ?? 0).toLocaleString(locale)} {t('currency')}
          </strong>
        </div>
        <div className="row">
          <span className="muted">{t('cashDue')}</span>
          <strong>
            {(rep?.cashDue ?? 0).toLocaleString(locale)} {t('currency')}
          </strong>
        </div>
      </section>

      <section className="card">
        <h2>{t('enableLocation')}</h2>
        <div className="row">
          <span className="muted">{t('status')}</span>
          <strong>{locationEnabled ? t('locationOn') : t('locationOff')}</strong>
        </div>
        {coords ? (
          <div className="muted">
            {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </div>
        ) : null}
        {!locationEnabled ? (
          <div className="card-actions">
            <button type="button" className="primary-btn" onClick={enableLocation}>
              {t('enableLocation')}
            </button>
          </div>
        ) : null}
      </section>

      <button type="button" className="danger-btn" onClick={logout}>
        {t('logout')}
      </button>
    </>
  )
}
