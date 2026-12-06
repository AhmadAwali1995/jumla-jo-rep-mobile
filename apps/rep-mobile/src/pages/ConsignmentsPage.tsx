import { Link } from 'react-router-dom'
import { isHandoverClosed, items, traders, type VisitLog } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { itemLabel } from '../lib/named'
import { useRepDemo } from '../state/RepDemoContext'

type LoadLine = { itemId: string; qty: number }

function visitLoadLines(visit: VisitLog): LoadLine[] {
  if (visit.status === 'done' && visit.itemLines.length > 0) {
    return visit.itemLines.map((l) => ({
      itemId: l.itemId,
      qty: Math.max(0, l.deliveredQty - l.returnedQty),
    }))
  }
  return (visit.plannedItems ?? []).filter((l) => l.qty > 0)
}

function mergeItemQtys(lines: LoadLine[]): LoadLine[] {
  const byItem = new Map<string, number>()
  for (const line of lines) {
    byItem.set(line.itemId, (byItem.get(line.itemId) ?? 0) + line.qty)
  }
  return [...byItem.entries()].map(([itemId, qty]) => ({ itemId, qty }))
}

function visitStatusLabel(
  status: VisitLog['status'],
  t: (key: string) => string,
): string {
  if (status === 'planned') return t('visitPlanned')
  if (status === 'active') return t('visitActive')
  return t('visitDone')
}

export function ConsignmentsPage() {
  const { locale, t } = useLocale()
  const { handovers, visits, activeVisitId } = useRepDemo()

  const pendingIssues = handovers.filter((h) => !isHandoverClosed(h) && h.status === 'pending')

  const routeVisits = visits
    .slice()
    .sort((a, b) => {
      const rank = (s: VisitLog['status']) =>
        s === 'active' ? 0 : s === 'planned' ? 1 : 2
      return rank(a.status) - rank(b.status)
    })

  const openLoads = routeVisits
    .filter((v) => v.status !== 'done')
    .flatMap((v) => visitLoadLines(v))
  const totalLines = mergeItemQtys(openLoads)
  const money = t('currency')
  const grandTotal = totalLines.reduce((sum, line) => {
    const item = items.find((i) => i.id === line.itemId)
    return sum + line.qty * (item?.sellPrice ?? 0)
  }, 0)

  return (
    <>
      <header className="page-head">
        <h1>{t('consignments')}</h1>
        <p>{t('consignmentsHint')}</p>
      </header>

      {pendingIssues.length > 0 ? (
        <section className="card pending-accept-card">
          <p className="issue-note note-pending" style={{ margin: 0 }}>
            {t('pendingAcceptBanner')}
          </p>
          <div className="card-actions">
            <Link to={`/consignments/${pendingIssues[0].id}`} className="primary-btn">
              {t('acceptGoods')}
            </Link>
          </div>
        </section>
      ) : null}

      <section className="card stock-summary-card">
        <h2>{t('stockWithYouTotal')}</h2>
        {totalLines.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            {t('emptyList')}
          </p>
        ) : (
          <div className="issue-products">
            {totalLines.map((line) => {
              const item = items.find((i) => i.id === line.itemId)
              const name = item ? itemLabel(item, locale) : line.itemId
              const lineValue = line.qty * (item?.sellPrice ?? 0)
              return (
                <div className="issue-product-row" key={`total-${line.itemId}`}>
                  <div className="issue-product-name">
                    <strong>{name}</strong>
                    <span className="muted">
                      {line.qty.toLocaleString(locale)} {t('boxes')}
                      {item
                        ? ` · ${item.sellPrice.toLocaleString(locale)} ${money}`
                        : ''}
                    </span>
                  </div>
                  <strong className="issue-product-qty">
                    {lineValue.toLocaleString(locale)} {money}
                  </strong>
                </div>
              )
            })}
            <div className="issue-total">
              <span className="muted">{t('stockValueTotal')}</span>
              <strong>
                {grandTotal.toLocaleString(locale)} {money}
              </strong>
            </div>
          </div>
        )}
      </section>

      {routeVisits.length === 0 ? (
        <p className="empty-state">{t('emptyList')}</p>
      ) : (
        routeVisits.map((visit) => {
          const trader = traders.find((tr) => tr.id === visit.traderId)
          const lines = visitLoadLines(visit)
          const visitTotal = lines.reduce((s, l) => s + l.qty, 0)
          return (
            <article className="list-card visit-load-card" key={visit.id}>
              <div className="list-card-top">
                <div>
                  <strong className="issue-title">
                    {trader
                      ? locale === 'ar'
                        ? trader.nameAr
                        : trader.nameEn
                      : visit.traderId}
                  </strong>
                  <div className="muted">
                    {trader
                      ? locale === 'ar'
                        ? trader.areaAr
                        : trader.areaEn
                      : ''}
                    {trader ? ' · ' : ''}
                    {t('visitLoad')}: {visitTotal.toLocaleString(locale)} {t('boxes')}
                  </div>
                </div>
                <span className={`badge ${visit.status}`}>
                  {visitStatusLabel(visit.status, t)}
                </span>
              </div>

              {lines.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  {t('noVisitLoad')}
                </p>
              ) : (
                <div className="issue-products">
                  {lines.map((line) => {
                    const item = items.find((i) => i.id === line.itemId)
                    const name = item ? itemLabel(item, locale) : line.itemId
                    const lineValue = line.qty * (item?.sellPrice ?? 0)
                    return (
                      <div className="issue-product-row" key={`${visit.id}-${line.itemId}`}>
                        <div className="issue-product-name">
                          <strong>{name}</strong>
                          <span className="muted">
                            {line.qty.toLocaleString(locale)} {t('boxes')}
                          </span>
                        </div>
                        <strong className="issue-product-qty">
                          {lineValue.toLocaleString(locale)} {money}
                        </strong>
                      </div>
                    )
                  })}
                </div>
              )}

              {visit.status === 'active' ? (
                <div className="card-actions">
                  <Link to={`/visits/${visit.id}`} className="ghost-btn">
                    {t('goToVisit')}
                  </Link>
                </div>
              ) : null}
              {visit.status === 'planned' && !activeVisitId ? (
                <div className="card-actions">
                  <Link to={`/visits/${visit.id}`} className="ghost-btn">
                    {t('startVisit')}
                  </Link>
                </div>
              ) : null}
            </article>
          )
        })
      )}
    </>
  )
}
