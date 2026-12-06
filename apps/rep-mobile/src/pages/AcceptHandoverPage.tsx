import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { handoverTotalQty, items, warehouses } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { itemLabel } from '../lib/named'
import { useRepDemo } from '../state/RepDemoContext'

export function AcceptHandoverPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { locale, t } = useLocale()
  const { handovers, acceptHandover } = useRepDemo()
  const [checked, setChecked] = useState(false)

  const handover = handovers.find((h) => h.id === id)
  if (!handover) return <Navigate to="/consignments" replace />

  const wh = warehouses.find((w) => w.id === handover.warehouseId)

  function onAccept() {
    if (!checked || !id) return
    acceptHandover(id)
    navigate('/consignments')
  }

  return (
    <>
      <header className="page-head">
        <Link to="/consignments" className="page-back">
          {t('navConsignments')}
        </Link>
        <h1>{t('acceptReceipt')}</h1>
        <p>{t('confirmAccept')}</p>
      </header>

      <section className="card">
        <div className="row">
          <span className="muted">{t('warehouse')}</span>
          <strong>{wh ? (locale === 'ar' ? wh.nameAr : wh.nameEn) : '—'}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('linesCount')}</span>
          <strong>{handover.lines.length}</strong>
        </div>
        <div className="row">
          <span className="muted">{t('totalQty')}</span>
          <strong>
            {handoverTotalQty(handover)} {t('boxes')}
          </strong>
        </div>
      </section>

      <section className="card">
        <h2>{t('orderLines')}</h2>
        {handover.lines.map((line) => {
          const item = items.find((i) => i.id === line.itemId)
          return (
            <div className="row" key={line.itemId}>
              <span>{item ? itemLabel(item, locale) : line.itemId}</span>
              <strong>
                {line.quantity} {t('boxes')}
              </strong>
            </div>
          )
        })}
      </section>

      <label className="check">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <span>{t('confirmAccept')}</span>
      </label>

      <div className="stack">
        <button type="button" className="primary-btn" disabled={!checked} onClick={onAccept}>
          {t('acceptGoods')}
        </button>
        <Link to="/consignments" className="ghost-btn">
          {t('back')}
        </Link>
      </div>
    </>
  )
}
