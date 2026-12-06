import type { Handover, HandoverLine, Item, Representative } from './demo-data'
import { handoverTotalQty } from './demo-data'

export type ItemStockSplit = {
  itemId: string
  warehouseId: string
  /** Physical / available on shelf (warehouse-owned minus pending issues). */
  onHand: number
  /** Issued to sales reps, awaiting acceptance — still warehouse-owned, returnable. */
  pendingIssue: number
  /** Warehouse-owned total = onHand + pendingIssue (= item.quantity). */
  warehouseTotal: number
  /** Accepted by rep, not yet settled/returned. */
  withRep: number
}

export type WarehouseStockSplit = {
  warehouseId: string
  onHand: number
  pendingIssue: number
  warehouseTotal: number
  withRep: number
  items: ItemStockSplit[]
}

function linesQtyForItem(lines: HandoverLine[], itemId: string): number {
  return lines.filter((l) => l.itemId === itemId).reduce((s, l) => s + l.quantity, 0)
}

export function pendingIssueQty(
  handovers: Handover[],
  itemId: string,
  warehouseId?: string,
): number {
  return handovers
    .filter(
      (h) =>
        h.status === 'pending' &&
        (warehouseId ? h.warehouseId === warehouseId : true),
    )
    .reduce((s, h) => s + linesQtyForItem(h.lines, itemId), 0)
}

export function withRepQty(handovers: Handover[], itemId: string, warehouseId?: string): number {
  return handovers
    .filter(
      (h) =>
        h.status === 'received' &&
        (warehouseId ? h.warehouseId === warehouseId : true),
    )
    .reduce((s, h) => s + linesQtyForItem(h.lines, itemId), 0)
}

export function itemStockSplit(item: Item, handovers: Handover[]): ItemStockSplit {
  const pendingIssue = pendingIssueQty(handovers, item.id, item.warehouseId)
  const warehouseTotal = item.quantity
  const onHand = Math.max(0, warehouseTotal - pendingIssue)
  return {
    itemId: item.id,
    warehouseId: item.warehouseId,
    onHand,
    pendingIssue,
    warehouseTotal,
    withRep: withRepQty(handovers, item.id, item.warehouseId),
  }
}

export function warehouseStockSplit(
  warehouseId: string,
  items: Item[],
  handovers: Handover[],
): WarehouseStockSplit {
  const whItems = items.filter((i) => i.warehouseId === warehouseId)
  const splits = whItems.map((i) => itemStockSplit(i, handovers))
  return {
    warehouseId,
    onHand: splits.reduce((s, x) => s + x.onHand, 0),
    pendingIssue: splits.reduce((s, x) => s + x.pendingIssue, 0),
    warehouseTotal: splits.reduce((s, x) => s + x.warehouseTotal, 0),
    withRep: splits.reduce((s, x) => s + x.withRep, 0),
    items: splits,
  }
}

export function handoverSellValue(lines: HandoverLine[], items: Item[]): number {
  return lines.reduce((s, l) => {
    const item = items.find((i) => i.id === l.itemId)
    return s + l.quantity * (item?.sellPrice ?? 0)
  }, 0)
}

export function canCoverPending(
  items: Item[],
  handovers: Handover[],
  warehouseId: string,
  lines: HandoverLine[],
  ignoreHandoverId?: string,
): boolean {
  const others = handovers.filter(
    (h) => h.id !== ignoreHandoverId && h.status === 'pending' && h.warehouseId === warehouseId,
  )
  for (const line of lines) {
    const item = items.find((i) => i.id === line.itemId && i.warehouseId === warehouseId)
    if (!item) return false
    const already = others.reduce((s, h) => s + linesQtyForItem(h.lines, line.itemId), 0)
    if (item.quantity - already < line.quantity) return false
  }
  return true
}

function adjustItemQty(items: Item[], lines: HandoverLine[], deltaSign: 1 | -1): Item[] {
  return items.map((item) => {
    const q = linesQtyForItem(lines, item.id)
    if (!q) return item
    return { ...item, quantity: Math.max(0, item.quantity + deltaSign * q) }
  })
}

function adjustRep(
  reps: Representative[],
  repId: string,
  patch: { goodsDue?: number; cashDue?: number; sales?: number },
): Representative[] {
  return reps.map((r) => {
    if (r.id !== repId) return r
    return {
      ...r,
      goodsDue: Math.max(0, r.goodsDue + (patch.goodsDue ?? 0)),
      cashDue: Math.max(0, Math.round((r.cashDue + (patch.cashDue ?? 0)) * 100) / 100),
      sales: Math.max(0, Math.round((r.sales + (patch.sales ?? 0)) * 100) / 100),
    }
  })
}

/**
 * Apply stock + receivable effects when a handover is created or its status changes.
 * Pending stays warehouse-owned (item.quantity unchanged). Accept deducts warehouse and opens AR.
 */
export function applyHandoverInventoryChange(
  items: Item[],
  representatives: Representative[],
  before: Handover | null,
  after: Handover,
): { items: Item[]; representatives: Representative[] } {
  let nextItems = items
  let nextReps = representatives

  const oldStatus = before?.status
  const newStatus = after.status
  const qty = handoverTotalQty(after)
  const value = handoverSellValue(after.lines, nextItems)

  // Created already accepted (or edited into received from nothing)
  if (!before && newStatus === 'received') {
    nextItems = adjustItemQty(nextItems, after.lines, -1)
    nextReps = adjustRep(nextReps, after.repId, { goodsDue: qty, cashDue: value })
    return { items: nextItems, representatives: nextReps }
  }

  if (!before) {
    return { items: nextItems, representatives: nextReps }
  }

  // Status unchanged: if received and lines changed, reverse old lines then apply new
  if (oldStatus === newStatus) {
    if (oldStatus === 'received' && before) {
      const oldQty = handoverTotalQty(before)
      const oldValue = handoverSellValue(before.lines, nextItems)
      nextItems = adjustItemQty(nextItems, before.lines, 1)
      nextReps = adjustRep(nextReps, before.repId, { goodsDue: -oldQty, cashDue: -oldValue })
      nextItems = adjustItemQty(nextItems, after.lines, -1)
      const newValue = handoverSellValue(after.lines, nextItems)
      nextReps = adjustRep(nextReps, after.repId, {
        goodsDue: handoverTotalQty(after),
        cashDue: newValue,
      })
    }
    return { items: nextItems, representatives: nextReps }
  }

  // pending → received: leave warehouse, open receivable
  if (oldStatus === 'pending' && newStatus === 'received') {
    nextItems = adjustItemQty(nextItems, after.lines, -1)
    nextReps = adjustRep(nextReps, after.repId, { goodsDue: qty, cashDue: value })
    return { items: nextItems, representatives: nextReps }
  }

  // received → returned: back to warehouse, clear that AR slice
  if (oldStatus === 'received' && newStatus === 'returned') {
    nextItems = adjustItemQty(nextItems, after.lines, 1)
    nextReps = adjustRep(nextReps, after.repId, { goodsDue: -qty, cashDue: -value })
    return { items: nextItems, representatives: nextReps }
  }

  // received → settled: leave warehouse (already out), move AR into sales
  if (oldStatus === 'received' && newStatus === 'settled') {
    nextReps = adjustRep(nextReps, after.repId, {
      goodsDue: -qty,
      cashDue: -value,
      sales: value,
    })
    return { items: nextItems, representatives: nextReps }
  }

  // received → pending (undo accept): restore warehouse, clear AR
  if (oldStatus === 'received' && newStatus === 'pending') {
    nextItems = adjustItemQty(nextItems, after.lines, 1)
    nextReps = adjustRep(nextReps, after.repId, { goodsDue: -qty, cashDue: -value })
    return { items: nextItems, representatives: nextReps }
  }

  // settled → received (reopen): reopen AR, subtract from sales
  if (oldStatus === 'settled' && newStatus === 'received') {
    nextReps = adjustRep(nextReps, after.repId, {
      goodsDue: qty,
      cashDue: value,
      sales: -value,
    })
    return { items: nextItems, representatives: nextReps }
  }

  // pending ↔ returned: warehouse total unchanged
  return { items: nextItems, representatives: nextReps }
}
