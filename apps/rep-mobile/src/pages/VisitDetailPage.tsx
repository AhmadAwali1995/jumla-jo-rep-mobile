import { useState, type CSSProperties, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  deriveVisitPaymentMethod,
  items,
  traders,
  visitDeliveredAmount,
  visitReceivableAmount,
  type VisitItemLine,
} from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { itemLabel } from '../lib/named'
import { useRepDemo } from '../state/RepDemoContext'

type LineForm = {
  itemId: string
  plannedQty: number
  deliveredQty: string
  returnedQty: string
  returnReason: string
  unitPrice: number
}

type LineFieldErrors = {
  deliveredQty?: string
  returnedQty?: string
  returnReason?: string
}

type FormErrors = {
  lines: Record<string, LineFieldErrors>
  amountPaid?: string
}

function buildLineForms(
  planned: { itemId: string; qty: number }[],
  saved: VisitItemLine[],
): LineForm[] {
  const byId = new Map(saved.map((l) => [l.itemId, l]))
  const ids = planned.length
    ? planned.map((p) => p.itemId)
    : saved.map((l) => l.itemId)
  const unique = [...new Set(ids)]
  return unique.map((itemId) => {
    const plan = planned.find((p) => p.itemId === itemId)
    const row = byId.get(itemId)
    const item = items.find((i) => i.id === itemId)
    const delivered = row?.deliveredQty ?? plan?.qty
    const returned = row?.returnedQty
    return {
      itemId,
      plannedQty: plan?.qty ?? row?.deliveredQty ?? 0,
      deliveredQty: delivered && delivered > 0 ? String(delivered) : '',
      returnedQty: returned && returned > 0 ? String(returned) : '',
      returnReason: row?.returnReason ?? '',
      unitPrice: row?.unitPrice ?? item?.sellPrice ?? 0,
    }
  })
}

function parseNonNeg(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return 0
  const n = Number(trimmed)
  if (!Number.isFinite(n) || n < 0) return null
  return n
}

function paymentLabel(
  method: ReturnType<typeof deriveVisitPaymentMethod>,
  t: (key: string) => string,
): string {
  if (method === 'mixed') return t('payMixed')
  if (method === 'cash') return t('payCash')
  return t('payReceivable')
}

export function VisitDetailPage() {
  const { id } = useParams()
  const { locale, t } = useLocale()
  const {
    visits,
    locationEnabled,
    enableLocation,
    activeVisitId,
    startVisit,
    saveVisitLog,
    checkoutVisit,
  } = useRepDemo()

  const visit = visits.find((v) => v.id === id)
  const money = t('currency')

  const [lines, setLines] = useState<LineForm[]>(() =>
    visit ? buildLineForms(visit.plannedItems ?? [], visit.itemLines ?? []) : [],
  )
  const [amountPaid, setAmountPaid] = useState(() =>
    visit?.amountPaid && visit.amountPaid > 0 ? String(visit.amountPaid) : '',
  )
  const [errors, setErrors] = useState<FormErrors>({ lines: {} })
  const [editing, setEditing] = useState(
    () => visit?.status === 'active' && !(visit.itemLines?.length > 0),
  )
  const [saveNotice, setSaveNotice] = useState(false)
  const readOnly = visit?.status === 'done' || !editing

  if (!visit || !id) return <Navigate to="/visits" replace />

  const trader = traders.find((tr) => tr.id === visit.traderId)

  function patchLine(itemId: string, patch: Partial<LineForm>) {
    setLines((prev) => prev.map((l) => (l.itemId === itemId ? { ...l, ...patch } : l)))
    setErrors((prev) => {
      const nextLines = { ...prev.lines }
      const cleared = { ...nextLines[itemId] }
      if ('deliveredQty' in patch) delete cleared.deliveredQty
      if ('returnedQty' in patch) delete cleared.returnedQty
      if ('returnReason' in patch) delete cleared.returnReason
      if (Object.keys(cleared).length === 0) delete nextLines[itemId]
      else nextLines[itemId] = cleared
      return { ...prev, lines: nextLines }
    })
  }

  function onCheckIn() {
    if (activeVisitId && activeVisitId !== id) return
    if (!locationEnabled) {
      enableLocation()
      return
    }
    startVisit(id!)
  }

  function onSave(e: FormEvent) {
    e.preventDefault()
    const nextErrors: FormErrors = { lines: {} }
    const itemLines: VisitItemLine[] = []
    let firstInvalidId: string | null = null

    for (const line of lines) {
      const fieldErr: LineFieldErrors = {}
      const deliveredQty = parseNonNeg(line.deliveredQty)
      const returnedQty = parseNonNeg(line.returnedQty)

      if (deliveredQty === null) {
        fieldErr.deliveredQty = t('errInvalidQty')
      } else if (deliveredQty > line.plannedQty) {
        fieldErr.deliveredQty = t('errDeliveredExceedsPlanned')
      }

      if (returnedQty === null) {
        fieldErr.returnedQty = t('errInvalidQty')
      } else if (returnedQty > line.plannedQty && line.plannedQty > 0) {
        fieldErr.returnedQty = t('errReturnExceedsOrder')
      } else if (deliveredQty !== null && returnedQty > deliveredQty) {
        fieldErr.returnedQty = t('errReturnExceedsDelivered')
      }

      const returned = returnedQty ?? 0
      if (returned > 0 && !line.returnReason.trim()) {
        fieldErr.returnReason = t('errReturnReasonRequired')
      }

      if (Object.keys(fieldErr).length > 0) {
        nextErrors.lines[line.itemId] = fieldErr
        if (!firstInvalidId) {
          firstInvalidId =
            fieldErr.deliveredQty
              ? `del-${line.itemId}`
              : fieldErr.returnedQty
                ? `ret-${line.itemId}`
                : `reason-${line.itemId}`
        }
      } else {
        itemLines.push({
          itemId: line.itemId,
          deliveredQty: deliveredQty ?? 0,
          returnedQty: returned,
          returnReason: returned > 0 ? line.returnReason.trim() : '',
          unitPrice: line.unitPrice,
        })
      }
    }

    const paidParsed = parseNonNeg(amountPaid)
    const net = itemLines.reduce(
      (s, l) => s + Math.max(0, l.deliveredQty - l.returnedQty) * l.unitPrice,
      0,
    )

    if (Object.keys(nextErrors.lines).length === 0) {
      if (paidParsed === null) {
        nextErrors.amountPaid = t('errInvalidAmount')
        firstInvalidId = firstInvalidId ?? 'amountPaid'
      } else if (paidParsed > net + 1e-9) {
        nextErrors.amountPaid = t('errCashExceedsTotal')
        firstInvalidId = firstInvalidId ?? 'amountPaid'
      }
    }

    setErrors(nextErrors)
    if (firstInvalidId || nextErrors.amountPaid) {
      queueMicrotask(() => {
        document.getElementById(firstInvalidId ?? 'amountPaid')?.focus()
      })
      return
    }

    const paid = paidParsed ?? 0
    saveVisitLog(id!, {
      itemLines,
      paymentMethod: deriveVisitPaymentMethod(net, paid),
      amountPaid: paid,
    })
    setEditing(false)
    setSaveNotice(true)
  }

  function onEdit() {
    setEditing(true)
    setSaveNotice(false)
  }

  const previewDelivered = lines.reduce((s, l) => {
    const d = parseNonNeg(l.deliveredQty) ?? 0
    const r = parseNonNeg(l.returnedQty) ?? 0
    return s + Math.max(0, d - r) * l.unitPrice
  }, 0)
  const previewPaid = parseNonNeg(amountPaid) ?? 0
  const previewReceivable = Math.max(0, previewDelivered - previewPaid)
  const previewMethod = deriveVisitPaymentMethod(previewDelivered, previewPaid)

  const savedDelivered =
    visit.status === 'done' ? visitDeliveredAmount(visit) : previewDelivered
  const savedReceivable =
    visit.status === 'done' ? visitReceivableAmount(visit) : previewReceivable
  const savedMethod =
    visit.status === 'done'
      ? visit.paymentMethod
      : previewMethod

  return (
    <>
      <header className="page-head">
        <Link to="/visits" className="page-back">
          {t('navVisits')}
        </Link>
      </header>

      <section className="hero-card">
        <h1>{trader ? (locale === 'ar' ? trader.nameAr : trader.nameEn) : t('trader')}</h1>
        <p>{trader ? (locale === 'ar' ? trader.areaAr : trader.areaEn) : ''}</p>
        <div className="loc-pill">
          <span className={`loc-dot ${locationEnabled ? 'on' : ''}`} />
          <span>{locationEnabled ? t('locationOn') : t('locationOff')}</span>
        </div>
      </section>

      <div className="map-fake">
        <div className="map-pin" />
      </div>

      {visit.status === 'planned' && activeVisitId && activeVisitId !== id ? (
        <>
          <div className="notice-warn" role="status">
            {t('finishActiveVisitFirst')}
          </div>
          <Link to={`/visits/${activeVisitId}`} className="primary-btn">
            {t('goToVisit')}
          </Link>
        </>
      ) : null}

      {visit.status === 'planned' && !(activeVisitId && activeVisitId !== id) ? (
        <button type="button" className="primary-btn" onClick={onCheckIn}>
          {locationEnabled ? t('checkIn') : t('enableLocation')}
        </button>
      ) : null}

      {visit.status === 'active' || visit.status === 'done' ? (
        <form onSubmit={onSave} className="stack" noValidate>
          <section className="card">
            <h2>{t('visitItemRecord')}</h2>
            {lines.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>
                {t('emptyList')}
              </p>
            ) : (
              <div className="stack">
                {lines.map((line) => {
                  const item = items.find((i) => i.id === line.itemId)
                  const name = item ? itemLabel(item, locale) : line.itemId
                  const delivered = parseNonNeg(line.deliveredQty) ?? 0
                  const returned = parseNonNeg(line.returnedQty) ?? 0
                  const lineValue = Math.max(0, delivered - returned) * line.unitPrice
                  const lineErr = errors.lines[line.itemId] ?? {}
                  const showReason = returned > 0 || Boolean(line.returnReason) || Boolean(lineErr.returnReason)
                  return (
                    <article
                      className={`visit-item-card${
                        lineErr.deliveredQty || lineErr.returnedQty || lineErr.returnReason
                          ? ' has-error'
                          : ''
                      }`}
                      key={line.itemId}
                    >
                      <div className="visit-item-head">
                        <strong>{name}</strong>
                        <span className="muted">
                          {t('plannedQtyShort')}: {line.plannedQty.toLocaleString(locale)}{' '}
                          {t('boxes')}
                        </span>
                      </div>
                      <div className="visit-item-fields">
                        <div className={`field${lineErr.deliveredQty ? ' has-error' : ''}`}>
                          <label htmlFor={`del-${line.itemId}`}>{t('deliveredQtyShort')}</label>
                          <input
                            id={`del-${line.itemId}`}
                            value={line.deliveredQty}
                            onChange={(e) =>
                              patchLine(line.itemId, { deliveredQty: e.target.value })
                            }
                            inputMode="numeric"
                            disabled={readOnly}
                            aria-invalid={Boolean(lineErr.deliveredQty)}
                            aria-describedby={
                              lineErr.deliveredQty ? `del-err-${line.itemId}` : undefined
                            }
                          />
                          {lineErr.deliveredQty ? (
                            <p className="field-error" id={`del-err-${line.itemId}`}>
                              {lineErr.deliveredQty}
                            </p>
                          ) : null}
                        </div>
                        <div className={`field${lineErr.returnedQty ? ' has-error' : ''}`}>
                          <label htmlFor={`ret-${line.itemId}`}>{t('returnedQtyShort')}</label>
                          <input
                            id={`ret-${line.itemId}`}
                            type="number"
                            min={0}
                            max={line.plannedQty}
                            value={line.returnedQty}
                            onChange={(e) => {
                              const raw = e.target.value
                              const n = parseNonNeg(raw)
                              const capped =
                                n !== null && line.plannedQty > 0 && n > line.plannedQty
                                  ? String(line.plannedQty)
                                  : raw
                              patchLine(line.itemId, { returnedQty: capped })
                            }}
                            inputMode="numeric"
                            disabled={readOnly}
                            aria-invalid={Boolean(lineErr.returnedQty)}
                            aria-describedby={
                              lineErr.returnedQty ? `ret-err-${line.itemId}` : undefined
                            }
                          />
                          {lineErr.returnedQty ? (
                            <p className="field-error" id={`ret-err-${line.itemId}`}>
                              {lineErr.returnedQty}
                            </p>
                          ) : null}
                        </div>
                        <div
                          className="qty-slider"
                          style={
                            {
                              '--return-pct': `${
                                line.plannedQty > 0
                                  ? Math.min(
                                      100,
                                      ((parseNonNeg(line.returnedQty) ?? 0) / line.plannedQty) *
                                        100,
                                    )
                                  : 0
                              }%`,
                            } as CSSProperties
                          }
                        >
                          <input
                            type="range"
                            className="qty-slider-range"
                            min={0}
                            max={Math.max(0, line.plannedQty)}
                            step={1}
                            value={parseNonNeg(line.returnedQty) ?? 0}
                            onChange={(e) => {
                              const n = Number(e.target.value)
                              patchLine(line.itemId, {
                                returnedQty: n > 0 ? String(n) : '',
                              })
                            }}
                            disabled={readOnly || line.plannedQty <= 0}
                            aria-label={t('returnedQtyShort')}
                            aria-valuemin={0}
                            aria-valuemax={Math.max(0, line.plannedQty)}
                            aria-valuenow={parseNonNeg(line.returnedQty) ?? 0}
                            aria-invalid={Boolean(lineErr.returnedQty)}
                            aria-describedby={
                              lineErr.returnedQty ? `ret-err-${line.itemId}` : undefined
                            }
                          />
                        </div>
                      </div>
                      {showReason ? (
                        <div className={`field${lineErr.returnReason ? ' has-error' : ''}`}>
                          <label htmlFor={`reason-${line.itemId}`}>
                            {t('returnReasonVisit')}
                          </label>
                          <textarea
                            id={`reason-${line.itemId}`}
                            rows={2}
                            value={line.returnReason}
                            onChange={(e) =>
                              patchLine(line.itemId, { returnReason: e.target.value })
                            }
                            disabled={readOnly}
                            aria-invalid={Boolean(lineErr.returnReason)}
                            aria-describedby={
                              lineErr.returnReason ? `reason-err-${line.itemId}` : undefined
                            }
                          />
                          {lineErr.returnReason ? (
                            <p className="field-error" id={`reason-err-${line.itemId}`}>
                              {lineErr.returnReason}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                      <div className="row tight">
                        <span className="muted">{t('lineTotal')}</span>
                        <strong>
                          {lineValue.toLocaleString(locale)} {money}
                        </strong>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="card">
            <h2>{t('paymentMethod')}</h2>
            <p className="muted" style={{ marginTop: 0 }}>
              {t('amountPaidHint')}
            </p>
            <div className={`field${errors.amountPaid ? ' has-error' : ''}`}>
              <label htmlFor="amountPaid">{t('amountPaid')}</label>
              <input
                id="amountPaid"
                value={amountPaid}
                onChange={(e) => {
                  setAmountPaid(e.target.value)
                  setErrors((prev) => ({ ...prev, amountPaid: undefined }))
                }}
                inputMode="decimal"
                disabled={readOnly}
                aria-invalid={Boolean(errors.amountPaid)}
                aria-describedby={errors.amountPaid ? 'amountPaid-err' : undefined}
              />
              {errors.amountPaid ? (
                <p className="field-error" id="amountPaid-err">
                  {errors.amountPaid}
                </p>
              ) : null}
            </div>
            <div className="row">
              <span className="muted">{t('orderTotal')}</span>
              <strong>
                {savedDelivered.toLocaleString(locale)} {money}
              </strong>
            </div>
            <div className="row">
              <span className="muted">{t('payCash')}</span>
              <strong>
                {(visit.status === 'done' ? visit.amountPaid : previewPaid).toLocaleString(
                  locale,
                )}{' '}
                {money}
              </strong>
            </div>
            <div className="row">
              <span className="muted">{t('visitReceivableDue')}</span>
              <strong>
                {savedReceivable.toLocaleString(locale)} {money}
              </strong>
            </div>
            <div className="row">
              <span className="muted">{t('paymentMethod')}</span>
              <strong>{paymentLabel(savedMethod, t)}</strong>
            </div>
          </section>

          {visit.status === 'active' && saveNotice ? (
            <div className="notice-ok" role="status">
              {t('visitLogSaved')}
            </div>
          ) : null}

          {visit.status === 'active' && editing ? (
            <button type="submit" className="primary-btn">
              {t('saveLog')}
            </button>
          ) : null}

          {visit.status === 'active' && !editing ? (
            <button type="button" className="primary-btn" onClick={onEdit}>
              {t('edit')}
            </button>
          ) : null}
        </form>
      ) : null}

      {visit.status === 'active' ? (
        <button type="button" className="danger-btn" onClick={() => checkoutVisit(id)}>
          {t('checkOut')}
        </button>
      ) : null}

      {visit.status === 'done' ? (
        <section className="card">
          <h2>{t('checkOut')}</h2>
          <div className="row">
            <span className="muted">{t('paymentMethod')}</span>
            <strong>{paymentLabel(visit.paymentMethod, t)}</strong>
          </div>
          <div className="row">
            <span className="muted">{t('payCash')}</span>
            <strong>
              {visit.amountPaid.toLocaleString(locale)} {money}
            </strong>
          </div>
          <div className="row">
            <span className="muted">{t('visitReceivableDue')}</span>
            <strong>
              {visitReceivableAmount(visit).toLocaleString(locale)} {money}
            </strong>
          </div>
        </section>
      ) : null}

      <Link to="/visits" className="ghost-btn">
        {t('back')}
      </Link>
    </>
  )
}
