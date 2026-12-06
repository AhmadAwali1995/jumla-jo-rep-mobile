import {
  isHandoverClosed,
  orderDeliveredAmount,
  orderDueAmount,
  supplierOrderTotal,
  type Handover,
  type Item,
  type Representative,
  type Supplier,
  type SupplierOrder,
  type Trader,
  type TraderOrder,
  type Warehouse,
} from './demo-data'
import { pendingIssueQty } from './inventory'

export type AccountingInput = {
  items: Item[]
  warehouses: Warehouse[]
  handovers: Handover[]
  traderOrders: TraderOrder[]
  traders: Trader[]
  representatives: Representative[]
  suppliers: Supplier[]
  supplierOrders: SupplierOrder[]
}

export type RetailerArRow = {
  traderId: string
  deliveredSales: number
  cashCollected: number
  amountDue: number
  openOrderCount: number
}

export type RepExposureRow = {
  repId: string
  goodsWithRepQty: number
  goodsWithRepCost: number
  deliveredSales: number
  cashCollected: number
  retailerAr: number
  openIssues: number
}

export type WarehouseBooksRow = {
  warehouseId: string
  onHandQty: number
  onHandCost: number
  pendingQty: number
  pendingCost: number
  withRepQty: number
  withRepCost: number
}

export type AccountingBooks = {
  inventoryAtCost: number
  inventoryAtSell: number
  pendingIssueQty: number
  pendingIssueCost: number
  withRepQty: number
  withRepCost: number
  salesRevenue: number
  salesCogs: number
  grossProfit: number
  cashCollected: number
  retailerAr: number
  purchasesTotal: number
  purchaseOrdersTotal: number
  retailerArRows: RetailerArRow[]
  repRows: RepExposureRow[]
  warehouseRows: WarehouseBooksRow[]
  arOrderRows: TraderOrder[]
}

function itemCost(items: Item[], itemId: string): number {
  return items.find((i) => i.id === itemId)?.unitCost ?? 0
}

function remainingWithRepLines(
  h: Handover,
  orders: TraderOrder[],
): { itemId: string; quantity: number }[] {
  if (h.status !== 'received') return []
  const deliveredByItem = new Map<string, number>()
  for (const o of orders.filter((x) => x.handoverId === h.id && x.status !== 'returned')) {
    for (const line of o.lines) {
      deliveredByItem.set(
        line.itemId,
        (deliveredByItem.get(line.itemId) ?? 0) + Math.max(0, line.deliveredQuantity ?? 0),
      )
    }
  }
  const returnedByItem = new Map<string, number>()
  for (const line of h.returnedLines ?? []) {
    returnedByItem.set(line.itemId, (returnedByItem.get(line.itemId) ?? 0) + line.quantity)
  }
  return h.lines
    .map((line) => {
      const used =
        (deliveredByItem.get(line.itemId) ?? 0) + (returnedByItem.get(line.itemId) ?? 0)
      return { itemId: line.itemId, quantity: Math.max(0, line.quantity - used) }
    })
    .filter((l) => l.quantity > 0)
}

/** Owner-facing books built from live operational demo data. */
export function buildAccountingBooks(input: AccountingInput): AccountingBooks {
  const {
    items,
    warehouses,
    handovers,
    traderOrders,
    representatives,
    suppliers,
    supplierOrders,
  } = input

  const inventoryAtCost = items.reduce((s, i) => s + i.quantity * i.unitCost, 0)
  const inventoryAtSell = items.reduce((s, i) => s + i.quantity * i.sellPrice, 0)

  let pendingIssueQtyTotal = 0
  let pendingIssueCost = 0
  for (const item of items) {
    const q = pendingIssueQty(handovers, item.id, item.warehouseId)
    pendingIssueQtyTotal += q
    pendingIssueCost += q * item.unitCost
  }

  let withRepQtyTotal = 0
  let withRepCost = 0
  for (const h of handovers.filter((x) => x.status === 'received')) {
    for (const line of remainingWithRepLines(h, traderOrders)) {
      withRepQtyTotal += line.quantity
      withRepCost += line.quantity * itemCost(items, line.itemId)
    }
  }

  const salesOrders = traderOrders.filter((o) => o.status !== 'returned')
  const salesRevenue = salesOrders.reduce((s, o) => s + orderDeliveredAmount(o), 0)
  let salesCogs = 0
  for (const o of salesOrders) {
    for (const line of o.lines) {
      salesCogs += Math.max(0, line.deliveredQuantity ?? 0) * itemCost(items, line.itemId)
    }
  }
  const grossProfit = salesRevenue - salesCogs
  const cashCollected = traderOrders.reduce((s, o) => s + Math.max(0, o.cashCollected), 0)
  const retailerAr = traderOrders.reduce((s, o) => s + orderDueAmount(o), 0)

  const arByTrader = new Map<string, RetailerArRow>()
  for (const o of traderOrders) {
    const deliveredSales = orderDeliveredAmount(o)
    const due = orderDueAmount(o)
    if (deliveredSales <= 0 && due <= 0) continue
    const row = arByTrader.get(o.traderId) ?? {
      traderId: o.traderId,
      deliveredSales: 0,
      cashCollected: 0,
      amountDue: 0,
      openOrderCount: 0,
    }
    row.deliveredSales += deliveredSales
    row.cashCollected += o.cashCollected
    row.amountDue += due
    if (due > 0) row.openOrderCount += 1
    arByTrader.set(o.traderId, row)
  }
  const retailerArRows = [...arByTrader.values()]
    .filter((r) => r.amountDue > 0 || r.deliveredSales > 0)
    .sort((a, b) => b.amountDue - a.amountDue)

  const repRows: RepExposureRow[] = representatives.map((rep) => {
    const repHandovers = handovers.filter((h) => h.repId === rep.id)
    let goodsWithRepQty = 0
    let goodsWithRepCost = 0
    for (const h of repHandovers.filter((x) => x.status === 'received')) {
      for (const line of remainingWithRepLines(h, traderOrders)) {
        goodsWithRepQty += line.quantity
        goodsWithRepCost += line.quantity * itemCost(items, line.itemId)
      }
    }
    const repOrders = traderOrders.filter((o) => o.repId === rep.id)
    return {
      repId: rep.id,
      goodsWithRepQty,
      goodsWithRepCost,
      deliveredSales: repOrders.reduce((s, o) => s + orderDeliveredAmount(o), 0),
      cashCollected: repOrders.reduce((s, o) => s + o.cashCollected, 0),
      retailerAr: repOrders.reduce((s, o) => s + orderDueAmount(o), 0),
      openIssues: repHandovers.filter((h) => !isHandoverClosed(h)).length,
    }
  })

  const warehouseRows: WarehouseBooksRow[] = warehouses.map((w) => {
    const whItems = items.filter((i) => i.warehouseId === w.id)
    let onHandQty = 0
    let onHandCost = 0
    let pendingQty = 0
    let pendingCost = 0
    for (const item of whItems) {
      const pending = pendingIssueQty(handovers, item.id, w.id)
      const onHand = Math.max(0, item.quantity - pending)
      onHandQty += onHand
      onHandCost += onHand * item.unitCost
      pendingQty += pending
      pendingCost += pending * item.unitCost
    }
    let withRepQ = 0
    let withRepC = 0
    for (const h of handovers.filter((x) => x.warehouseId === w.id && x.status === 'received')) {
      for (const line of remainingWithRepLines(h, traderOrders)) {
        withRepQ += line.quantity
        withRepC += line.quantity * itemCost(items, line.itemId)
      }
    }
    return {
      warehouseId: w.id,
      onHandQty,
      onHandCost,
      pendingQty,
      pendingCost,
      withRepQty: withRepQ,
      withRepCost: withRepC,
    }
  })

  const arOrderRows = traderOrders
    .filter((o) => orderDueAmount(o) > 0)
    .slice()
    .sort((a, b) => orderDueAmount(b) - orderDueAmount(a))

  return {
    inventoryAtCost,
    inventoryAtSell,
    pendingIssueQty: pendingIssueQtyTotal,
    pendingIssueCost,
    withRepQty: withRepQtyTotal,
    withRepCost,
    salesRevenue,
    salesCogs,
    grossProfit,
    cashCollected,
    retailerAr,
    purchasesTotal: suppliers.reduce((s, x) => s + x.totalPurchases, 0),
    purchaseOrdersTotal: supplierOrders.reduce((s, o) => s + supplierOrderTotal(o), 0),
    retailerArRows,
    repRows,
    warehouseRows,
    arOrderRows,
  }
}

export function cycleTotalsFromBooks(books: AccountingBooks) {
  return {
    stockValue: books.inventoryAtCost,
    sellValue: books.inventoryAtSell,
    openCash: books.retailerAr,
    openQty: books.withRepQty,
    pendingQty: books.pendingIssueQty,
    receivableCash: books.retailerAr,
    monthProfit: books.grossProfit,
  }
}
