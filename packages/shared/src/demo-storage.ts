import {
  handovers as seedHandovers,
  items as seedItems,
  representatives as seedRepresentatives,
  supplierOrders as seedSupplierOrders,
  suppliers as seedSuppliers,
  traderOrders as seedTraderOrders,
  traders as seedTraders,
  warehouses as seedWarehouses,
  type Handover,
  type Item,
  type Representative,
  type Supplier,
  type SupplierOrder,
  type Trader,
  type TraderOrder,
  type Warehouse,
} from './demo-data'
import { applyHandoverInventoryChange, warehouseStockSplit } from './inventory'

export const DEMO_STORAGE_KEY = 'jumla-jo-demo-data-v18'

export type DemoSnapshot = {
  suppliers: Supplier[]
  warehouses: Warehouse[]
  items: Item[]
  representatives: Representative[]
  handovers: Handover[]
  traderOrders: TraderOrder[]
  traders: Trader[]
  supplierOrders: SupplierOrder[]
}

const seed: DemoSnapshot = {
  suppliers: seedSuppliers,
  warehouses: seedWarehouses,
  items: seedItems,
  representatives: seedRepresentatives,
  handovers: seedHandovers,
  traderOrders: seedTraderOrders,
  traders: seedTraders,
  supplierOrders: seedSupplierOrders,
}

function warehouseStatus(used: number, capacity: number): Warehouse['status'] {
  if (capacity <= 0) return 'low'
  const pct = (used / capacity) * 100
  if (pct >= 95) return 'full'
  if (pct <= 20) return 'low'
  return 'active'
}

function syncWarehouseUsed(state: DemoSnapshot): DemoSnapshot {
  const warehouses = state.warehouses.map((w) => {
    const split = warehouseStockSplit(w.id, state.items, state.handovers)
    const used = split.onHand
    return { ...w, used, status: warehouseStatus(used, w.capacity) }
  })
  return { ...state, warehouses }
}

export function loadDemoSnapshot(): DemoSnapshot {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) return syncWarehouseUsed(structuredClone(seed))
    return syncWarehouseUsed({ ...structuredClone(seed), ...JSON.parse(raw) })
  } catch {
    return syncWarehouseUsed(structuredClone(seed))
  }
}

export function saveDemoSnapshot(state: DemoSnapshot) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state))
}

/** Accept a pending handover in shared demo storage (warehouse → receivables). */
export function acceptHandoverInStorage(handoverId: string): DemoSnapshot | null {
  const state = loadDemoSnapshot()
  const before = state.handovers.find((h) => h.id === handoverId)
  if (!before || before.status !== 'pending') return null
  const after: Handover = { ...before, status: 'received' }
  const inv = applyHandoverInventoryChange(
    state.items,
    state.representatives,
    before,
    after,
  )
  const next = syncWarehouseUsed({
    ...state,
    items: inv.items,
    representatives: inv.representatives,
    handovers: state.handovers.map((h) => (h.id === handoverId ? after : h)),
  })
  saveDemoSnapshot(next)
  return next
}
