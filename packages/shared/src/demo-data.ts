export type ContactDetails = {
  phone: string
  email: string
  contactPersonAr: string
  contactPersonEn: string
  addressAr: string
  addressEn: string
}

export const emptyContact = (): ContactDetails => ({
  phone: '',
  email: '',
  contactPersonAr: '',
  contactPersonEn: '',
  addressAr: '',
  addressEn: '',
})

export type Supplier = {
  id: string
  nameAr: string
  nameEn: string
  cityAr: string
  cityEn: string
  totalPurchases: number
  unitsBought: number
  contact: ContactDetails
}

export type SupplierOrderLine = {
  itemId: string
  quantity: number
  unitCost: number
}

export type SupplierOrderDistribution = {
  warehouseId: string
  itemId: string
  quantity: number
}

export type SupplierOrder = {
  id: string
  supplierId: string
  warehouseId: string
  lines: SupplierOrderLine[]
  distributions: SupplierOrderDistribution[]
  createdAt: string
  invoiceRef: string
}

export function supplierOrderTotal(order: SupplierOrder): number {
  return order.lines.reduce((s, l) => s + l.quantity * l.unitCost, 0)
}

export function supplierOrderQty(order: SupplierOrder): number {
  return order.lines.reduce((s, l) => s + l.quantity, 0)
}

export function supplierOrderUnitCost(order: SupplierOrder, itemId: string): number {
  return order.lines.find((l) => l.itemId === itemId)?.unitCost ?? 0
}

export type Warehouse = {
  id: string
  nameAr: string
  nameEn: string
  cityAr: string
  cityEn: string
  capacity: number
  used: number
  status: 'active' | 'full' | 'low'
  contact: ContactDetails
}

export type Item = {
  id: string
  nameAr: string
  nameEn: string
  brandAr: string
  brandEn: string
  quantity: number
  unitCost: number
  sellPrice: number
  warehouseId: string
  supplierId: string
}

export type Representative = {
  id: string
  nameAr: string
  nameEn: string
  sales: number
  cashDue: number
  goodsDue: number
  misses: number
  performance: number
  contact: ContactDetails
}

export type HandoverLine = {
  itemId: string
  quantity: number
}

export type Handover = {
  id: string
  repId: string
  warehouseId: string
  lines: HandoverLine[]
  /** Goods returned to warehouse from this issue (log qty). */
  returnedLines: HandoverLine[]
  status: 'pending' | 'received' | 'returned' | 'settled'
  /** Rep reason — required when goods are returned to warehouse. */
  reason: string
  createdAt: string
}

export type TraderOrderLine = {
  itemId: string
  /** Qty requested by the retailer. */
  quantity: number
  /** Qty actually handed to the retailer (0 if not delivered / returned). */
  deliveredQuantity: number
  unitPrice: number
}

export type TraderOrderStatus = 'open' | 'returned' | 'closed'

export type TraderOrder = {
  id: string
  handoverId: string
  traderId: string
  repId: string
  lines: TraderOrderLine[]
  /**
   * open — not delivered yet, or partial and retailer still short (needs reason + signed)
   * returned — retailer did not receive (needs reason)
   * closed — fully delivered, or partial and retailer accepted as enough (needs reason if partial)
   * Cash collection is unrelated to this status.
   */
  status: TraderOrderStatus
  /** Rep note when shortfall / return / partial-accept. */
  reason: string
  /** Open shortfall acknowledged by the rep (shown on the card). */
  signed: boolean
  createdAt: string
  /** Independent of order status — tracked for accounting / AR. */
  cashCollected: number
}

export type Trader = {
  id: string
  nameAr: string
  nameEn: string
  areaAr: string
  areaEn: string
  lat: number
  lng: number
  contact: ContactDetails
}

export type VisitLoadLine = {
  itemId: string
  qty: number
}

/** Per-item delivery / return recorded on a visit. */
export type VisitItemLine = {
  itemId: string
  deliveredQty: number
  returnedQty: number
  /** Required when returnedQty > 0. */
  returnReason: string
  unitPrice: number
}

/** cash = fully paid; receivable = nothing paid; mixed = part cash + part receivables */
export type VisitPaymentMethod = 'cash' | 'receivable' | 'mixed'

export type VisitLog = {
  id: string
  traderId: string
  repId: string
  status: 'planned' | 'active' | 'done'
  checkInAt?: string
  checkOutAt?: string
  checkInLat?: number
  checkInLng?: number
  checkOutLat?: number
  checkOutLng?: number
  /** Planned stock for this retailer stop (from issued stock). */
  plannedItems: VisitLoadLine[]
  /** Detailed per-item delivery / return log. */
  itemLines: VisitItemLine[]
  paymentMethod: VisitPaymentMethod
  /** Cash collected (0 when fully on receivables). */
  amountPaid: number
}

export const suppliers: Supplier[] = [
  {
    id: 'sup-1',
    nameAr: 'مصنع الزرقاء للمنظفات',
    nameEn: 'Zarqa Detergents Factory',
    cityAr: 'الزرقاء',
    cityEn: 'Zarqa',
    totalPurchases: 28450,
    unitsBought: 2400,
    contact: {
      phone: '0790000000',
      email: 'sales@zarqa-detergents.jo',
      contactPersonAr: 'سامر العلي',
      contactPersonEn: 'Samer Al-Ali',
      addressAr: 'المنطقة الصناعية — الزرقاء',
      addressEn: 'Industrial Zone — Zarqa',
    },
  },
  {
    id: 'sup-2',
    nameAr: 'مؤسسة سهل حوران الغذائية',
    nameEn: 'Sahl Houran Foods',
    cityAr: 'إربد',
    cityEn: 'Irbid',
    totalPurchases: 19680,
    unitsBought: 1100,
    contact: {
      phone: '0790000001',
      email: 'orders@sahlhouran.jo',
      contactPersonAr: 'نادية الحسن',
      contactPersonEn: 'Nadia Al-Hassan',
      addressAr: 'شارع الجامعة — إربد',
      addressEn: 'University Street — Irbid',
    },
  },
  {
    id: 'sup-3',
    nameAr: 'شركة وادي الشتا للتعبئة',
    nameEn: 'Wadi Al-Sheta Packaging',
    cityAr: 'عمّان',
    cityEn: 'Amman',
    totalPurchases: 8420,
    unitsBought: 860,
    contact: {
      phone: '0790000002',
      email: 'info@wadisheta.jo',
      contactPersonAr: 'إياد الخطيب',
      contactPersonEn: 'Eyad Al-Khatib',
      addressAr: 'طريق المطار — عمّان',
      addressEn: 'Airport Road — Amman',
    },
  },
  {
    id: 'sup-4',
    nameAr: 'تموينات سيتي مول',
    nameEn: 'City Mall Provisions',
    cityAr: 'عمّان',
    cityEn: 'Amman',
    totalPurchases: 15200,
    unitsBought: 980,
    contact: {
      phone: '0790000003',
      email: 'supply@citymall-provisions.jo',
      contactPersonAr: 'رنا المجالي',
      contactPersonEn: 'Rana Al-Majali',
      addressAr: 'سيتي مول — الجبيهة',
      addressEn: 'City Mall — Jubeiha',
    },
  },
  {
    id: 'sup-5',
    nameAr: 'جملة العبدلي مول',
    nameEn: 'Abdali Mall Wholesale',
    cityAr: 'عمّان',
    cityEn: 'Amman',
    totalPurchases: 22150,
    unitsBought: 1340,
    contact: {
      phone: '0790000004',
      email: 'trade@abdali-wholesale.jo',
      contactPersonAr: 'فادي الطراونة',
      contactPersonEn: 'Fadi Al-Tarawneh',
      addressAr: 'العبدلي بوليفارد — عمّان',
      addressEn: 'Abdali Boulevard — Amman',
    },
  },
  {
    id: 'sup-6',
    nameAr: 'توريد مكة مول',
    nameEn: 'Mecca Mall Supply',
    cityAr: 'عمّان',
    cityEn: 'Amman',
    totalPurchases: 11890,
    unitsBought: 760,
    contact: {
      phone: '0790000005',
      email: 'desk@meccamall-supply.jo',
      contactPersonAr: 'لمى النسور',
      contactPersonEn: 'Lama Al-Nsour',
      addressAr: 'مكة مول — أم أذينة',
      addressEn: 'Mecca Mall — Umm Uthaina',
    },
  },
]

export const supplierOrders: SupplierOrder[] = [
  {
    id: 'spo-1',
    supplierId: 'sup-1',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-1', quantity: 200, unitCost: 6.5 },
      { itemId: 'it-2', quantity: 300, unitCost: 2.75 },
    ],
    distributions: [
      { warehouseId: 'wh-1', itemId: 'it-1', quantity: 200 },
      { warehouseId: 'wh-1', itemId: 'it-2', quantity: 300 },
    ],
    createdAt: '2026-04-12',
    invoiceRef: 'INV-ZD-1042',
  },
  {
    id: 'spo-2',
    supplierId: 'sup-1',
    warehouseId: 'wh-1',
    lines: [{ itemId: 'it-1', quantity: 150, unitCost: 6.4 }],
    distributions: [{ warehouseId: 'wh-1', itemId: 'it-1', quantity: 150 }],
    createdAt: '2026-05-01',
    invoiceRef: 'INV-ZD-1108',
  },
  {
    id: 'spo-3',
    supplierId: 'sup-1',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-2', quantity: 180, unitCost: 2.7 },
      { itemId: 'it-1', quantity: 80, unitCost: 6.55 },
    ],
    distributions: [
      { warehouseId: 'wh-1', itemId: 'it-2', quantity: 100 },
      { warehouseId: 'wh-3', itemId: 'it-2', quantity: 80 },
      { warehouseId: 'wh-1', itemId: 'it-1', quantity: 50 },
      { warehouseId: 'wh-2', itemId: 'it-1', quantity: 30 },
    ],
    createdAt: '2026-05-18',
    invoiceRef: 'INV-ZD-1140',
  },
  {
    id: 'spo-4',
    supplierId: 'sup-2',
    warehouseId: 'wh-2',
    lines: [
      { itemId: 'it-3', quantity: 120, unitCost: 11.5 },
      { itemId: 'it-4', quantity: 90, unitCost: 8.2 },
    ],
    distributions: [
      { warehouseId: 'wh-2', itemId: 'it-3', quantity: 80 },
      { warehouseId: 'wh-1', itemId: 'it-3', quantity: 40 },
      { warehouseId: 'wh-2', itemId: 'it-4', quantity: 90 },
    ],
    createdAt: '2026-04-20',
    invoiceRef: 'INV-SH-221',
  },
  {
    id: 'spo-5',
    supplierId: 'sup-2',
    warehouseId: 'wh-2',
    lines: [{ itemId: 'it-3', quantity: 100, unitCost: 11.4 }],
    distributions: [{ warehouseId: 'wh-2', itemId: 'it-3', quantity: 100 }],
    createdAt: '2026-05-08',
    invoiceRef: 'INV-SH-238',
  },
  {
    id: 'spo-6',
    supplierId: 'sup-3',
    warehouseId: 'wh-3',
    lines: [{ itemId: 'it-5', quantity: 400, unitCost: 1.4 }],
    distributions: [{ warehouseId: 'wh-3', itemId: 'it-5', quantity: 400 }],
    createdAt: '2026-03-30',
    invoiceRef: 'INV-WS-55',
  },
  {
    id: 'spo-7',
    supplierId: 'sup-3',
    warehouseId: 'wh-3',
    lines: [{ itemId: 'it-5', quantity: 220, unitCost: 1.35 }],
    distributions: [
      { warehouseId: 'wh-3', itemId: 'it-5', quantity: 150 },
      { warehouseId: 'wh-1', itemId: 'it-5', quantity: 70 },
    ],
    createdAt: '2026-05-15',
    invoiceRef: 'INV-WS-61',
  },
  {
    id: 'spo-8',
    supplierId: 'sup-4',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-1', quantity: 60, unitCost: 6.6 },
      { itemId: 'it-2', quantity: 100, unitCost: 2.8 },
    ],
    distributions: [
      { warehouseId: 'wh-1', itemId: 'it-1', quantity: 60 },
      { warehouseId: 'wh-1', itemId: 'it-2', quantity: 100 },
    ],
    createdAt: '2026-04-28',
    invoiceRef: 'INV-CM-19',
  },
  {
    id: 'spo-9',
    supplierId: 'sup-5',
    warehouseId: 'wh-1',
    lines: [{ itemId: 'it-2', quantity: 250, unitCost: 2.7 }],
    distributions: [{ warehouseId: 'wh-1', itemId: 'it-2', quantity: 250 }],
    createdAt: '2026-04-05',
    invoiceRef: 'INV-AB-77',
  },
  {
    id: 'spo-10',
    supplierId: 'sup-6',
    warehouseId: 'wh-2',
    lines: [{ itemId: 'it-4', quantity: 70, unitCost: 8.1 }],
    distributions: [{ warehouseId: 'wh-2', itemId: 'it-4', quantity: 70 }],
    createdAt: '2026-05-10',
    invoiceRef: 'INV-MM-12',
  },
]

export const warehouses: Warehouse[] = [
  {
    id: 'wh-1',
    nameAr: 'مستودع ماركا',
    nameEn: 'Marka Warehouse',
    cityAr: 'عمّان',
    cityEn: 'Amman',
    capacity: 5000,
    used: 3280,
    status: 'active',
    contact: {
      phone: '0790000006',
      email: 'marka@jumlajo.jo',
      contactPersonAr: 'حسام أبو دية',
      contactPersonEn: 'Hussam Abu Daya',
      addressAr: 'ماركا الشمالية — عمّان',
      addressEn: 'North Marka — Amman',
    },
  },
  {
    id: 'wh-2',
    nameAr: 'مستودع الحصن',
    nameEn: 'Al-Husn Warehouse',
    cityAr: 'إربد',
    cityEn: 'Irbid',
    capacity: 3500,
    used: 3410,
    status: 'full',
    contact: {
      phone: '0790000007',
      email: 'husn@jumlajo.jo',
      contactPersonAr: 'عمر بني هاني',
      contactPersonEn: 'Omar Bani Hani',
      addressAr: 'الحصن — إربد',
      addressEn: 'Al-Husn — Irbid',
    },
  },
  {
    id: 'wh-3',
    nameAr: 'مستودع المدينة الصناعية',
    nameEn: 'Industrial City Warehouse',
    cityAr: 'الزرقاء',
    cityEn: 'Zarqa',
    capacity: 2800,
    used: 420,
    status: 'low',
    contact: {
      phone: '0790000008',
      email: 'industrial@jumlajo.jo',
      contactPersonAr: 'ميس الرفاعي',
      contactPersonEn: 'Mais Al-Rifai',
      addressAr: 'المدينة الصناعية — الزرقاء',
      addressEn: 'Industrial City — Zarqa',
    },
  },
]

export const items: Item[] = [
  {
    id: 'it-1',
    nameAr: 'مسحوق غسيل',
    nameEn: 'Washing powder',
    brandAr: 'نقاء الجبل',
    brandEn: 'Naqa Al-Jabal',
    quantity: 500,
    unitCost: 6.5,
    sellPrice: 9.25,
    warehouseId: 'wh-1',
    supplierId: 'sup-1',
  },
  {
    id: 'it-2',
    nameAr: 'سائل جلي',
    nameEn: 'Dish soap',
    brandAr: 'لمعة البيت',
    brandEn: 'Luma Al-Bayt',
    quantity: 820,
    unitCost: 2.75,
    sellPrice: 4.1,
    warehouseId: 'wh-1',
    supplierId: 'sup-1',
  },
  {
    id: 'it-3',
    nameAr: 'أرز بسمتي',
    nameEn: 'Basmati rice',
    brandAr: 'سنبلة الأغوار',
    brandEn: 'Sunbulat Al-Aghwar',
    quantity: 640,
    unitCost: 11.5,
    sellPrice: 14.75,
    warehouseId: 'wh-2',
    supplierId: 'sup-2',
  },
  {
    id: 'it-4',
    nameAr: 'زيت طبخ',
    nameEn: 'Cooking oil',
    brandAr: 'زيتونة البلقاء',
    brandEn: 'Zaytona Al-Balqa',
    quantity: 390,
    unitCost: 8.2,
    sellPrice: 10.9,
    warehouseId: 'wh-2',
    supplierId: 'sup-2',
  },
  {
    id: 'it-5',
    nameAr: 'كراتين تعبئة',
    nameEn: 'Packing cartons',
    brandAr: 'صندوق الأردن',
    brandEn: 'Jordan Carton',
    quantity: 210,
    unitCost: 1.4,
    sellPrice: 2.25,
    warehouseId: 'wh-3',
    supplierId: 'sup-3',
  },
]

export const representatives: Representative[] = [
  {
    id: 'rep-1',
    nameAr: 'أحمد الخوالدة',
    nameEn: 'Ahmad Al-Khawaldeh',
    sales: 6820,
    cashDue: 940,
    goodsDue: 36,
    misses: 2,
    performance: 92,
    contact: {
      phone: '0790000009',
      email: 'ahmad.khawaldeh@jumlajo.jo',
      contactPersonAr: 'أحمد الخوالدة',
      contactPersonEn: 'Ahmad Al-Khawaldeh',
      addressAr: 'الجبيهة — عمّان',
      addressEn: 'Jubeiha — Amman',
    },
  },
  {
    id: 'rep-2',
    nameAr: 'محمد العبادي',
    nameEn: 'Mohammad Al-Abadi',
    sales: 5140,
    cashDue: 310,
    goodsDue: 12,
    misses: 0,
    performance: 97,
    contact: {
      phone: '0790000010',
      email: 'm.abadi@jumlajo.jo',
      contactPersonAr: 'محمد العبادي',
      contactPersonEn: 'Mohammad Al-Abadi',
      addressAr: 'إربد المدينة',
      addressEn: 'Irbid city',
    },
  },
  {
    id: 'rep-3',
    nameAr: 'خالد الزعبي',
    nameEn: 'Khaled Al-Zoubi',
    sales: 3980,
    cashDue: 1260,
    goodsDue: 54,
    misses: 5,
    performance: 74,
    contact: {
      phone: '0790000011',
      email: 'k.zoubi@jumlajo.jo',
      contactPersonAr: 'خالد الزعبي',
      contactPersonEn: 'Khaled Al-Zoubi',
      addressAr: 'الزرقاء الجديدة',
      addressEn: 'New Zarqa',
    },
  },
]

const openHandovers: Handover[] = [
  {
    id: 'ho-1',
    repId: 'rep-1',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-1', quantity: 80 },
      { itemId: 'it-2', quantity: 120 },
    ],
    returnedLines: [],
    status: 'received',
    reason: '',
    createdAt: '2026-05-02',
  },
  {
    id: 'ho-2',
    repId: 'rep-2',
    warehouseId: 'wh-2',
    lines: [
      { itemId: 'it-3', quantity: 60 },
      { itemId: 'it-4', quantity: 40 },
    ],
    returnedLines: [],
    status: 'pending',
    reason: '',
    createdAt: '2026-05-03',
  },
  {
    id: 'ho-5',
    repId: 'rep-3',
    warehouseId: 'wh-3',
    lines: [{ itemId: 'it-5', quantity: 180 }],
    returnedLines: [],
    status: 'received',
    reason: '',
    createdAt: '2026-05-04',
  },
  {
    id: 'ho-6',
    repId: 'rep-1',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-1', quantity: 50 },
      { itemId: 'it-2', quantity: 70 },
    ],
    returnedLines: [],
    status: 'pending',
    reason: '',
    createdAt: '2026-05-05',
  },
  {
    id: 'ho-7',
    repId: 'rep-2',
    warehouseId: 'wh-1',
    lines: [
      { itemId: 'it-1', quantity: 35 },
      { itemId: 'it-2', quantity: 55 },
    ],
    returnedLines: [],
    status: 'received',
    reason: '',
    createdAt: '2026-05-01',
  },
  {
    id: 'ho-11',
    repId: 'rep-1',
    warehouseId: 'wh-3',
    lines: [{ itemId: 'it-5', quantity: 120 }],
    returnedLines: [],
    status: 'received',
    reason: '',
    createdAt: '2026-05-06',
  },
  {
    id: 'ho-12',
    repId: 'rep-3',
    warehouseId: 'wh-2',
    lines: [
      { itemId: 'it-3', quantity: 28 },
      { itemId: 'it-4', quantity: 22 },
    ],
    returnedLines: [],
    status: 'pending',
    reason: '',
    createdAt: '2026-05-07',
  },
]

const openTraderOrders: TraderOrder[] = [
  {
    id: 'ord-1',
    handoverId: 'ho-1',
    traderId: 'tr-1',
    repId: 'rep-1',
    lines: [
      { itemId: 'it-1', quantity: 20, deliveredQuantity: 12, unitPrice: 9.25 },
      { itemId: 'it-2', quantity: 30, deliveredQuantity: 20, unitPrice: 4.1 },
    ],
    status: 'open',
    reason: 'نقص في العهدة — التاجر لم يكتفِ بالكمية الجزئية',
    signed: true,
    createdAt: '2026-05-02',
    cashCollected: 120,
  },
  {
    id: 'ord-2',
    handoverId: 'ho-1',
    traderId: 'tr-2',
    repId: 'rep-1',
    lines: [
      { itemId: 'it-1', quantity: 15, deliveredQuantity: 0, unitPrice: 9.25 },
      { itemId: 'it-2', quantity: 40, deliveredQuantity: 0, unitPrice: 4.1 },
    ],
    status: 'open',
    reason: '',
    signed: false,
    createdAt: '2026-05-02',
    cashCollected: 0,
  },
  {
    id: 'ord-3',
    handoverId: 'ho-1',
    traderId: 'tr-3',
    repId: 'rep-1',
    lines: [{ itemId: 'it-1', quantity: 10, deliveredQuantity: 10, unitPrice: 9.25 }],
    status: 'closed',
    reason: '',
    signed: false,
    createdAt: '2026-05-03',
    cashCollected: 92.5,
  },
  {
    id: 'ord-5',
    handoverId: 'ho-5',
    traderId: 'tr-1',
    repId: 'rep-3',
    lines: [{ itemId: 'it-5', quantity: 60, deliveredQuantity: 60, unitPrice: 2.25 }],
    status: 'closed',
    reason: '',
    signed: false,
    createdAt: '2026-05-04',
    cashCollected: 80,
  },
  {
    id: 'ord-6',
    handoverId: 'ho-5',
    traderId: 'tr-3',
    repId: 'rep-3',
    lines: [{ itemId: 'it-5', quantity: 40, deliveredQuantity: 0, unitPrice: 2.25 }],
    status: 'open',
    reason: '',
    signed: false,
    createdAt: '2026-05-05',
    cashCollected: 0,
  },
  {
    id: 'ord-7',
    handoverId: 'ho-7',
    traderId: 'tr-2',
    repId: 'rep-2',
    lines: [
      { itemId: 'it-1', quantity: 20, deliveredQuantity: 18, unitPrice: 9.25 },
      { itemId: 'it-2', quantity: 25, deliveredQuantity: 25, unitPrice: 4.1 },
    ],
    status: 'closed',
    reason: 'التاجر اكتفى بالكمية المتاحة رغم النقص البسيط',
    signed: false,
    createdAt: '2026-05-01',
    cashCollected: 100,
  },
  {
    id: 'ord-8',
    handoverId: 'ho-7',
    traderId: 'tr-1',
    repId: 'rep-2',
    lines: [{ itemId: 'it-2', quantity: 15, deliveredQuantity: 0, unitPrice: 4.1 }],
    status: 'returned',
    reason: 'التاجر رفض الاستلام — أغلق المحل مبكراً',
    signed: false,
    createdAt: '2026-05-02',
    cashCollected: 0,
  },
  {
    id: 'ord-11',
    handoverId: 'ho-11',
    traderId: 'tr-2',
    repId: 'rep-1',
    lines: [{ itemId: 'it-5', quantity: 45, deliveredQuantity: 45, unitPrice: 2.25 }],
    status: 'closed',
    reason: '',
    signed: false,
    createdAt: '2026-05-06',
    cashCollected: 50,
  },
  {
    id: 'ord-12',
    handoverId: 'ho-11',
    traderId: 'tr-3',
    repId: 'rep-1',
    lines: [{ itemId: 'it-5', quantity: 30, deliveredQuantity: 10, unitPrice: 2.25 }],
    status: 'open',
    reason: 'تسليم جزئي — التاجر طلب استكمال الكمية لاحقاً',
    signed: true,
    createdAt: '2026-05-07',
    cashCollected: 0,
  },
]

type ClosedPack = {
  warehouseId: string
  itemIds: string[]
  prices: number[]
}

const closedPacks: ClosedPack[] = [
  { warehouseId: 'wh-1', itemIds: ['it-1', 'it-2'], prices: [9.25, 4.1] },
  { warehouseId: 'wh-2', itemIds: ['it-3', 'it-4'], prices: [14.75, 10.9] },
  { warehouseId: 'wh-3', itemIds: ['it-5'], prices: [2.25] },
]

const closedSeed = (() => {
  const handovers: Handover[] = []
  const orders: TraderOrder[] = []
  const reps = ['rep-1', 'rep-2', 'rep-3'] as const
  const traders = ['tr-1', 'tr-2', 'tr-3'] as const

  for (let i = 1; i <= 30; i++) {
    const pack = closedPacks[(i - 1) % closedPacks.length]
    const repId = reps[(i - 1) % reps.length]
    const traderId = traders[i % traders.length]
    const id = `ho-c${String(i).padStart(2, '0')}`
    const day = String(((i - 1) % 28) + 1).padStart(2, '0')
    const createdAt = `2026-03-${day}`

    const lines: HandoverLine[] = pack.itemIds.map((itemId, idx) => ({
      itemId,
      quantity: 40 + i * 2 + idx * 8,
    }))
    const issued = lines.reduce((s, l) => s + l.quantity, 0)
    const fullyReturnedIssue = i % 7 === 0
    const returnedShare = fullyReturnedIssue
      ? issued
      : Math.max(8, Math.floor(issued * (0.2 + (i % 4) * 0.05)))
    const deliveredShare = issued - returnedShare

    const deliveredLines: HandoverLine[] = []
    let leftDeliver = deliveredShare
    for (const line of lines) {
      const take = Math.min(line.quantity, leftDeliver)
      if (take > 0) deliveredLines.push({ itemId: line.itemId, quantity: take })
      leftDeliver -= take
    }

    // Closed rule: issued = delivered + returned (nothing left with the rep).
    const returnedLines: HandoverLine[] = lines
      .map((line) => {
        const delivered = deliveredLines.find((d) => d.itemId === line.itemId)?.quantity ?? 0
        return { itemId: line.itemId, quantity: line.quantity - delivered }
      })
      .filter((l) => l.quantity > 0)

    handovers.push({
      id,
      repId,
      warehouseId: pack.warehouseId,
      lines,
      returnedLines,
      status: fullyReturnedIssue ? 'returned' : 'settled',
      reason: fullyReturnedIssue
        ? 'demoHandoverReasonFullReturn'
        : returnedLines.length > 0
          ? 'demoHandoverReasonRemainingReturned'
          : '',
      createdAt,
    })

    const isPartialClosed = !fullyReturnedIssue && i % 5 === 0
    const orderLines =
      fullyReturnedIssue || deliveredLines.length === 0
        ? lines.map((l) => {
            const priceIdx = pack.itemIds.indexOf(l.itemId)
            return {
              itemId: l.itemId,
              quantity: l.quantity,
              deliveredQuantity: 0,
              unitPrice: pack.prices[priceIdx] ?? 1,
            }
          })
        : deliveredLines.map((l) => {
            const priceIdx = pack.itemIds.indexOf(l.itemId)
            const requested = isPartialClosed ? l.quantity + 8 : l.quantity
            return {
              itemId: l.itemId,
              quantity: requested,
              deliveredQuantity: l.quantity,
              unitPrice: pack.prices[priceIdx] ?? 1,
            }
          })
    const deliveredValue = orderLines.reduce(
      (s, l) => s + l.deliveredQuantity * l.unitPrice,
      0,
    )

    orders.push({
      id: `ord-c${String(i).padStart(2, '0')}`,
      handoverId: id,
      traderId,
      repId,
      lines: orderLines,
      status: fullyReturnedIssue ? 'returned' : 'closed',
      reason: fullyReturnedIssue
        ? 'التاجر لم يستلم الطلب — أُعيدت البضاعة للمستودع'
        : isPartialClosed
          ? 'تسليم جزئي والتاجر اكتفى'
          : '',
      signed: false,
      createdAt,
      cashCollected: fullyReturnedIssue ? 0 : Math.round(deliveredValue * (0.6 + (i % 4) * 0.1)),
    })
  }

  return { handovers, orders }
})()

export const handovers: Handover[] = [...openHandovers, ...closedSeed.handovers]
export const traderOrders: TraderOrder[] = [...openTraderOrders, ...closedSeed.orders]

export function handoverTotalQty(h: Handover): number {
  return h.lines.reduce((s, l) => s + l.quantity, 0)
}

export function handoverReturnedQty(h: Handover): number {
  return (h.returnedLines ?? []).reduce((s, l) => s + l.quantity, 0)
}

export function isHandoverClosed(h: Handover): boolean {
  return h.status === 'settled' || h.status === 'returned'
}

/** Demo seed reasons are i18n keys; free-text reasons typed by the rep stay as-is. */
export function isDemoReasonKey(reason: string): boolean {
  return reason.startsWith('demoHandoverReason') || reason.startsWith('demoOrderReason')
}

/** i18n key for stock-issued status (separate from retailer-order `returned`). */
export function handoverStatusI18nKey(status: Handover['status']): string {
  switch (status) {
    case 'pending':
      return 'handoverPending'
    case 'received':
      return 'handoverReceived'
    case 'returned':
      return 'handoverReturned'
    case 'settled':
      return 'handoverSettled'
  }
}

export function traderOrderQty(order: TraderOrder): number {
  return order.lines.reduce((s, l) => s + l.quantity, 0)
}

export function traderOrderDeliveredQty(order: TraderOrder): number {
  if (order.status === 'returned') return 0
  return order.lines.reduce((s, l) => s + Math.max(0, l.deliveredQuantity ?? 0), 0)
}

export function traderOrderIsPartial(order: Pick<TraderOrder, 'lines'>): boolean {
  return order.lines.some(
    (l) => (l.deliveredQuantity ?? 0) > 0 && (l.deliveredQuantity ?? 0) < l.quantity,
  )
}

export function traderOrderNeedsReason(order: Pick<TraderOrder, 'status' | 'lines'>): boolean {
  if (order.status === 'returned') return true
  if (order.status === 'closed' && traderOrderIsPartial(order)) return true
  if (order.status === 'open' && traderOrderIsPartial(order)) return true
  return false
}

export function handoverDeliveredQty(h: Handover, orders: TraderOrder[]): number {
  return orders
    .filter((o) => o.handoverId === h.id && o.status !== 'returned')
    .reduce((s, o) => s + traderOrderDeliveredQty(o), 0)
}

/** Qty still held by the sales rep (after acceptance), not yet delivered or returned. */
export function handoverWithRepQty(h: Handover, orders: TraderOrder[]): number {
  // Closed issue = everything delivered to retailers or returned to warehouse — never still with rep.
  if (h.status === 'pending' || isHandoverClosed(h)) return 0
  return Math.max(
    0,
    handoverTotalQty(h) - handoverDeliveredQty(h, orders) - handoverReturnedQty(h),
  )
}

/**
 * For a closed issue, returned lines must absorb whatever was not delivered
 * so issued = delivered + returned (nothing left with the rep).
 */
export function handoverBalancedReturnedLines(
  lines: HandoverLine[],
  orders: TraderOrder[],
  handoverId: string,
  ignoreOrderId?: string,
): HandoverLine[] {
  return lines
    .map((line) => {
      const delivered = orders
        .filter(
          (o) =>
            o.handoverId === handoverId &&
            o.status !== 'returned' &&
            o.id !== ignoreOrderId,
        )
        .reduce(
          (s, o) =>
            s +
            o.lines
              .filter((l) => l.itemId === line.itemId)
              .reduce((ls, l) => ls + Math.max(0, l.deliveredQuantity ?? 0), 0),
          0,
        )
      return { itemId: line.itemId, quantity: Math.max(0, line.quantity - delivered) }
    })
    .filter((l) => l.quantity > 0)
}

export function handoverIsFullyAccounted(h: Handover, orders: TraderOrder[]): boolean {
  return handoverItemProgress(h, orders).every(
    (row) => row.issued === row.delivered + row.returned,
  )
}

export type HandoverItemProgress = {
  itemId: string
  issued: number
  delivered: number
  returned: number
  withRep: number
}

export function handoverDeliveredQtyByItem(
  h: Handover,
  orders: TraderOrder[],
  itemId: string,
  ignoreOrderId?: string,
): number {
  return orders
    .filter(
      (o) =>
        o.handoverId === h.id &&
        o.status !== 'returned' &&
        o.id !== ignoreOrderId,
    )
    .reduce(
      (s, o) =>
        s +
        o.lines
          .filter((l) => l.itemId === itemId)
          .reduce((ls, l) => ls + Math.max(0, l.deliveredQuantity ?? 0), 0),
      0,
    )
}

export function handoverReturnedQtyByItem(h: Handover, itemId: string): number {
  return (h.returnedLines ?? [])
    .filter((l) => l.itemId === itemId)
    .reduce((s, l) => s + l.quantity, 0)
}

/** Per-item issued / delivered / returned / still with rep. */
export function handoverItemProgress(
  h: Handover,
  orders: TraderOrder[],
): HandoverItemProgress[] {
  return h.lines.map((line) => {
    const delivered = handoverDeliveredQtyByItem(h, orders, line.itemId)
    const returned = handoverReturnedQtyByItem(h, line.itemId)
    const withRep =
      h.status === 'pending' || isHandoverClosed(h)
        ? 0
        : Math.max(0, line.quantity - delivered - returned)
    return {
      itemId: line.itemId,
      issued: line.quantity,
      delivered,
      returned,
      withRep,
    }
  })
}

/** Remaining consignment qty for an item (for retailer order validation). */
export function handoverRemainingForItem(
  h: Handover,
  orders: TraderOrder[],
  itemId: string,
  ignoreOrderId?: string,
): number {
  // Only open received issues can still sell; closed = zero remaining with rep.
  if (h.status !== 'received') return 0
  const issued = h.lines.find((l) => l.itemId === itemId)?.quantity ?? 0
  const delivered = handoverDeliveredQtyByItem(h, orders, itemId, ignoreOrderId)
  const returned = handoverReturnedQtyByItem(h, itemId)
  return Math.max(0, issued - delivered - returned)
}

export function canCoverOrderFromHandover(
  h: Handover,
  orders: TraderOrder[],
  lines: { itemId: string; deliveredQuantity: number }[],
  ignoreOrderId?: string,
): boolean {
  if (h.status === 'pending' || h.status === 'returned') return false
  const need = new Map<string, number>()
  for (const line of lines) {
    need.set(line.itemId, (need.get(line.itemId) ?? 0) + Math.max(0, line.deliveredQuantity))
  }
  for (const [itemId, qty] of need) {
    if (qty > handoverRemainingForItem(h, orders, itemId, ignoreOrderId)) return false
  }
  return true
}

export type HandoverRetailerDelivery = {
  traderId: string
  quantity: number
  orderCount: number
  orderIds: string[]
}

export function handoverDeliveriesByRetailer(
  h: Handover,
  orders: TraderOrder[],
): HandoverRetailerDelivery[] {
  const map = new Map<string, HandoverRetailerDelivery>()
  for (const o of orders.filter((x) => x.handoverId === h.id && x.status !== 'returned')) {
    const prev = map.get(o.traderId) ?? {
      traderId: o.traderId,
      quantity: 0,
      orderCount: 0,
      orderIds: [],
    }
    prev.quantity += traderOrderDeliveredQty(o)
    prev.orderCount += 1
    prev.orderIds.push(o.id)
    map.set(o.traderId, prev)
  }
  return [...map.values()]
}

/** Closed log = closed or returned. Open tab = status open only. Cash is unrelated. */
export function isTraderOrderClosed(order: TraderOrder): boolean {
  return order.status === 'closed' || order.status === 'returned'
}

/** Requested order value. */
export function orderTotalAmount(order: TraderOrder): number {
  return order.lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0)
}

/** Value of qty actually delivered (0 if returned). */
export function orderDeliveredAmount(order: TraderOrder): number {
  if (order.status === 'returned') return 0
  return order.lines.reduce(
    (s, l) => s + Math.max(0, l.deliveredQuantity ?? 0) * l.unitPrice,
    0,
  )
}

/** AR / cash due from delivered goods only — independent of order status. */
export function orderDueAmount(order: TraderOrder): number {
  return Math.max(0, orderDeliveredAmount(order) - order.cashCollected)
}

export const traders: Trader[] = [
  {
    id: 'tr-1',
    nameAr: 'بقالة أبو سامر',
    nameEn: 'Abu Samer Grocery',
    areaAr: 'الجبيهة',
    areaEn: 'Jubeiha',
    lat: 32.0225,
    lng: 35.8721,
    contact: {
      phone: '0790000012',
      email: 'abusamer@shops.jo',
      contactPersonAr: 'سامر يوسف',
      contactPersonEn: 'Samer Yousef',
      addressAr: 'الجبيهة — مقابل الجامعة',
      addressEn: 'Jubeiha — near university',
    },
  },
  {
    id: 'tr-2',
    nameAr: 'سوبرماركت اليرموك',
    nameEn: 'Yarmouk Supermarket',
    areaAr: 'خلدا',
    areaEn: 'Khalda',
    lat: 31.9884,
    lng: 35.8372,
    contact: {
      phone: '0790000013',
      email: 'yarmouk@shops.jo',
      contactPersonAr: 'هيثم الرواشدة',
      contactPersonEn: 'Haitham Al-Rawashdeh',
      addressAr: 'خلدا — الدوار السابع',
      addressEn: 'Khalda — 7th circle',
    },
  },
  {
    id: 'tr-3',
    nameAr: 'تموينات وسط البلد',
    nameEn: 'Downtown Provisions',
    areaAr: 'وسط البلد',
    areaEn: 'Downtown',
    lat: 31.9515,
    lng: 35.9239,
    contact: {
      phone: '0790000014',
      email: 'downtown@shops.jo',
      contactPersonAr: 'أبو محمد',
      contactPersonEn: 'Abu Mohammad',
      addressAr: 'وسط البلد — شارع الملك طلال',
      addressEn: 'Downtown — King Talal St.',
    },
  },
]

export const visits: VisitLog[] = [
  {
    id: 'vi-1',
    traderId: 'tr-1',
    repId: 'rep-1',
    status: 'planned',
    plannedItems: [
      { itemId: 'it-1', qty: 12 },
      { itemId: 'it-2', qty: 20 },
    ],
    itemLines: [],
    paymentMethod: 'cash',
    amountPaid: 0,
  },
  {
    id: 'vi-2',
    traderId: 'tr-2',
    repId: 'rep-1',
    status: 'planned',
    plannedItems: [
      { itemId: 'it-1', qty: 15 },
      { itemId: 'it-2', qty: 40 },
    ],
    itemLines: [],
    paymentMethod: 'cash',
    amountPaid: 0,
  },
  {
    id: 'vi-3',
    traderId: 'tr-3',
    repId: 'rep-1',
    status: 'done',
    checkInAt: '2026-05-03T09:12:00',
    checkOutAt: '2026-05-03T09:48:00',
    checkInLat: 31.9515,
    checkInLng: 35.9239,
    checkOutLat: 31.9518,
    checkOutLng: 35.9242,
    plannedItems: [{ itemId: 'it-1', qty: 10 }],
    itemLines: [
      {
        itemId: 'it-1',
        deliveredQty: 10,
        returnedQty: 3,
        returnReason: 'التاجر رفض جزءاً من الكراتين — تاريخ صلاحية قريب',
        unitPrice: 9.25,
      },
    ],
    paymentMethod: 'cash',
    amountPaid: 64.75,
  },
]

/** Net delivered value after returns. */
export function visitDeliveredAmount(visit: VisitLog): number {
  return visit.itemLines.reduce(
    (s, l) => s + Math.max(0, l.deliveredQty - l.returnedQty) * l.unitPrice,
    0,
  )
}

/** Receivables left after cash paid. */
export function visitReceivableAmount(visit: VisitLog): number {
  return Math.max(0, visitDeliveredAmount(visit) - visit.amountPaid)
}

/** Derive payment split from amounts. */
export function deriveVisitPaymentMethod(
  netAmount: number,
  amountPaid: number,
): VisitPaymentMethod {
  const paid = Math.max(0, amountPaid)
  const net = Math.max(0, netAmount)
  if (net <= 0) return paid > 0 ? 'cash' : 'receivable'
  if (paid <= 0) return 'receivable'
  if (paid >= net) return 'cash'
  return 'mixed'
}

export const currentRepId = 'rep-1'

export function itemProfit(item: Item): number {
  return (item.sellPrice - item.unitCost) * Math.max(0, 500 - (item.quantity % 200))
}

export function cycleTotals() {
  const stockValue = items.reduce((s, i) => s + i.quantity * i.unitCost, 0)
  const sellValue = items.reduce((s, i) => s + i.quantity * i.sellPrice, 0)
  const openCash = traderOrders
    .filter((o) => orderDueAmount(o) > 0)
    .reduce((s, o) => s + orderDueAmount(o), 0)
  const openQty = handovers
    .filter((h) => h.status !== 'settled')
    .reduce((s, h) => s + handoverTotalQty(h), 0)
  const monthProfit = representatives.reduce((s, r) => s + r.sales * 0.18, 0)
  return { stockValue, sellValue, openCash, openQty, monthProfit }
}
