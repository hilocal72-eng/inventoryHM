import {openDB, type DBSchema, type IDBPDatabase} from 'idb';
import type {
  CatalogItem,
  ItemCategory,
  ItemUnit,
  PurchaseBill,
  PurchaseBillItem,
  ShopSettings,
} from '../types/shop';

interface ShopDeskDB extends DBSchema {
  items: {
    key: string;
    value: CatalogItem;
    indexes: {
      'by-category': ItemCategory;
      'by-name': string;
    };
  };
  bills: {
    key: string;
    value: PurchaseBill;
    indexes: {
      'by-date': string;
    };
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = 'shopdesk-offline-db';
const DB_VERSION = 4;

let dbPromise: Promise<IDBPDatabase<ShopDeskDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<ShopDeskDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ShopDeskDB>(DB_NAME, DB_VERSION, {
      async upgrade(db, oldVersion, _newVersion, tx) {
        if (oldVersion < 3) {
          for (const storeName of Array.from(db.objectStoreNames)) {
            db.deleteObjectStore(storeName as unknown as 'items' | 'bills' | 'meta');
          }
          const itemStore = db.createObjectStore('items', {keyPath: 'id'});
          itemStore.createIndex('by-category', 'category');
          itemStore.createIndex('by-name', 'name');

          const billStore = db.createObjectStore('bills', {keyPath: 'id'});
          billStore.createIndex('by-date', 'purchasedAt');

          db.createObjectStore('meta');
        } else if (oldVersion === 3) {
          const billStore = tx.objectStore('bills');
          const allBills = await billStore.getAll();
          for (const bill of allBills) {
            if (bill.billNumber.startsWith('PUR-')) {
              await billStore.put({
                ...bill,
                billNumber: bill.billNumber.replace(/^PUR-/, 'HM-'),
              });
            }
          }
          await tx.objectStore('meta').put(DEFAULT_SETTINGS, 'settings');
        }
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'HM Pan Mahal',
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function daysAgoISO(daysAgo: number, hour = 10, minute = 30): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export async function initializeDatabase(): Promise<{
  items: CatalogItem[];
  bills: PurchaseBill[];
  settings: ShopSettings;
}> {
  const db = await getDB();
  const isSeeded = await db.get('meta', 'seeded_v3');

  if (!isSeeded) {
    const seedItems: CatalogItem[] = [
      {
        id: 'itm_mango_juice',
        name: 'Real Mango Juice 1L',
        category: 'Juices & Drinks',
        unit: 'pack',
        lastCostPrice: 92,
        createdAt: daysAgoISO(6, 9, 0),
        updatedAt: daysAgoISO(1, 10, 0),
      },
      {
        id: 'itm_maaza_250',
        name: 'Maaza Mango 250ml',
        category: 'Juices & Drinks',
        unit: 'bottle',
        lastCostPrice: 16,
        createdAt: daysAgoISO(6, 9, 5),
        updatedAt: daysAgoISO(1, 10, 20),
      },
      {
        id: 'itm_bisleri',
        name: 'Bisleri Mineral Water 1L',
        category: 'Juices & Drinks',
        unit: 'bottle',
        lastCostPrice: 13,
        createdAt: daysAgoISO(5, 10, 10),
        updatedAt: daysAgoISO(0, 9, 15),
      },
      {
        id: 'itm_classic_milds',
        name: 'Classic Milds (20s)',
        category: 'Cigarettes & Tobacco',
        unit: 'pack',
        lastCostPrice: 315,
        createdAt: daysAgoISO(6, 9, 15),
        updatedAt: daysAgoISO(2, 11, 30),
      },
      {
        id: 'itm_gold_flake',
        name: 'Gold Flake Kings (10s)',
        category: 'Cigarettes & Tobacco',
        unit: 'pack',
        lastCostPrice: 158,
        createdAt: daysAgoISO(6, 9, 20),
        updatedAt: daysAgoISO(0, 8, 45),
      },
      {
        id: 'itm_rajnigandha',
        name: 'Rajnigandha Pan Masala',
        category: 'Pan Masala & Mouth Freshener',
        unit: 'pouch',
        lastCostPrice: 16,
        createdAt: daysAgoISO(6, 9, 25),
        updatedAt: daysAgoISO(2, 9, 45),
      },
      {
        id: 'itm_vimal',
        name: 'Vimal Pan Masala',
        category: 'Pan Masala & Mouth Freshener',
        unit: 'pouch',
        lastCostPrice: 8,
        createdAt: daysAgoISO(6, 9, 30),
        updatedAt: daysAgoISO(1, 12, 0),
      },
      {
        id: 'itm_lays',
        name: "Lay's Classic Salted 50g",
        category: 'Snacks & Biscuits',
        unit: 'pack',
        lastCostPrice: 16,
        createdAt: daysAgoISO(5, 10, 0),
        updatedAt: daysAgoISO(4, 14, 0),
      },
    ];

    const seedBills: PurchaseBill[] = [
      {
        id: 'bill_001',
        billNumber: 'HM-101',
        supplier: 'Metro Wholesale',
        note: 'Beverages & snacks crate',
        purchasedAt: daysAgoISO(3, 10, 15),
        items: [
          {
            itemId: 'itm_mango_juice',
            itemName: 'Real Mango Juice 1L',
            category: 'Juices & Drinks',
            unit: 'pack',
            quantity: 12,
            unitCost: 92,
            lineTotal: 1104,
          },
          {
            itemId: 'itm_maaza_250',
            itemName: 'Maaza Mango 250ml',
            category: 'Juices & Drinks',
            unit: 'bottle',
            quantity: 24,
            unitCost: 16,
            lineTotal: 384,
          },
          {
            itemId: 'itm_lays',
            itemName: "Lay's Classic Salted 50g",
            category: 'Snacks & Biscuits',
            unit: 'pack',
            quantity: 30,
            unitCost: 16,
            lineTotal: 480,
          },
        ],
        totalAmount: 1968,
      },
      {
        id: 'bill_002',
        billNumber: 'HM-102',
        supplier: 'Laxmi Traders',
        note: 'Pan masala counter stock',
        purchasedAt: daysAgoISO(2, 11, 30),
        items: [
          {
            itemId: 'itm_rajnigandha',
            itemName: 'Rajnigandha Pan Masala',
            category: 'Pan Masala & Mouth Freshener',
            unit: 'pouch',
            quantity: 100,
            unitCost: 16,
            lineTotal: 1600,
          },
          {
            itemId: 'itm_vimal',
            itemName: 'Vimal Pan Masala',
            category: 'Pan Masala & Mouth Freshener',
            unit: 'pouch',
            quantity: 120,
            unitCost: 8,
            lineTotal: 960,
          },
        ],
        totalAmount: 2560,
      },
      {
        id: 'bill_003',
        billNumber: 'HM-103',
        supplier: 'ITC Distributor',
        note: 'Morning stock delivery',
        purchasedAt: daysAgoISO(1, 9, 45),
        items: [
          {
            itemId: 'itm_classic_milds',
            itemName: 'Classic Milds (20s)',
            category: 'Cigarettes & Tobacco',
            unit: 'pack',
            quantity: 20,
            unitCost: 315,
            lineTotal: 6300,
          },
          {
            itemId: 'itm_gold_flake',
            itemName: 'Gold Flake Kings (10s)',
            category: 'Cigarettes & Tobacco',
            unit: 'pack',
            quantity: 25,
            unitCost: 158,
            lineTotal: 3950,
          },
        ],
        totalAmount: 10250,
      },
      {
        id: 'bill_004',
        billNumber: 'HM-104',
        supplier: 'Metro Wholesale',
        note: 'Daily chiller & counter refill',
        purchasedAt: daysAgoISO(0, 9, 20),
        items: [
          {
            itemId: 'itm_bisleri',
            itemName: 'Bisleri Mineral Water 1L',
            category: 'Juices & Drinks',
            unit: 'bottle',
            quantity: 36,
            unitCost: 13,
            lineTotal: 468,
          },
          {
            itemId: 'itm_maaza_250',
            itemName: 'Maaza Mango 250ml',
            category: 'Juices & Drinks',
            unit: 'bottle',
            quantity: 24,
            unitCost: 16,
            lineTotal: 384,
          },
          {
            itemId: 'itm_rajnigandha',
            itemName: 'Rajnigandha Pan Masala',
            category: 'Pan Masala & Mouth Freshener',
            unit: 'pouch',
            quantity: 50,
            unitCost: 16,
            lineTotal: 800,
          },
        ],
        totalAmount: 1652,
      },
    ];

    const tx = db.transaction(['items', 'bills', 'meta'], 'readwrite');
    for (const item of seedItems) {
      await tx.objectStore('items').put(item);
    }
    for (const bill of seedBills) {
      await tx.objectStore('bills').put(bill);
    }
    await tx.objectStore('meta').put(true, 'seeded_v3');
    await tx.objectStore('meta').put(104, 'lastBillNum');
    await tx.objectStore('meta').put(DEFAULT_SETTINGS, 'settings');
    await tx.done;
  }

  return loadAllData();
}

export async function loadAllData(): Promise<{
  items: CatalogItem[];
  bills: PurchaseBill[];
  settings: ShopSettings;
}> {
  const db = await getDB();
  const [items, bills, settings] = await Promise.all([
    db.getAll('items'),
    db.getAll('bills'),
    db.get('meta', 'settings') as Promise<ShopSettings | undefined>,
  ]);

  return {
    items: items.sort((a, b) => a.name.localeCompare(b.name)),
    bills: bills.sort(
      (a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime(),
    ),
    settings: settings ?? DEFAULT_SETTINGS,
  };
}

export async function addCatalogItem(params: {
  name: string;
  category: ItemCategory;
  unit: ItemUnit;
  lastCostPrice: number;
}): Promise<CatalogItem> {
  const db = await getDB();
  const now = new Date().toISOString();
  const item: CatalogItem = {
    id: generateId('itm'),
    name: params.name.trim(),
    category: params.category,
    unit: params.unit,
    lastCostPrice: Math.max(0, Number(params.lastCostPrice) || 0),
    createdAt: now,
    updatedAt: now,
  };
  await db.put('items', item);
  return item;
}

export async function deleteCatalogItem(itemId: string): Promise<void> {
  const db = await getDB();
  await db.delete('items', itemId);
}

export async function savePurchaseBill(params: {
  supplier: string;
  note: string;
  purchasedAt: string;
  lines: Array<{
    itemId: string;
    quantity: number;
    unitCost: number;
  }>;
}): Promise<PurchaseBill> {
  const db = await getDB();
  const tx = db.transaction(['items', 'bills', 'meta'], 'readwrite');
  const itemStore = tx.objectStore('items');
  const billStore = tx.objectStore('bills');
  const metaStore = tx.objectStore('meta');

  const lastNum = ((await metaStore.get('lastBillNum')) as number | undefined) ?? 100;
  const nextNum = lastNum + 1;

  const billItems: PurchaseBillItem[] = [];
  let totalAmount = 0;

  for (const row of params.lines) {
    const dbItem = await itemStore.get(row.itemId);
    if (!dbItem) continue;
    const qty = Math.max(1, Math.floor(Number(row.quantity) || 0));
    const cost = Math.max(0, Number(row.unitCost) || 0);
    const lineTotal = Number((qty * cost).toFixed(2));
    totalAmount += lineTotal;

    billItems.push({
      itemId: dbItem.id,
      itemName: dbItem.name,
      category: dbItem.category,
      unit: dbItem.unit,
      quantity: qty,
      unitCost: cost,
      lineTotal,
    });

    await itemStore.put({
      ...dbItem,
      lastCostPrice: cost,
      updatedAt: new Date().toISOString(),
    });
  }

  if (billItems.length === 0) {
    throw new Error('Add at least one item to save the purchase bill.');
  }

  const bill: PurchaseBill = {
    id: generateId('bill'),
    billNumber: `HM-${nextNum}`,
    supplier: params.supplier.trim() || 'Direct Purchase',
    note: params.note.trim(),
    purchasedAt: params.purchasedAt || new Date().toISOString(),
    items: billItems,
    totalAmount: Number(totalAmount.toFixed(2)),
  };

  await billStore.put(bill);
  await metaStore.put(nextNum, 'lastBillNum');
  await tx.done;

  return bill;
}

export async function deletePurchaseBill(billId: string): Promise<void> {
  const db = await getDB();
  await db.delete('bills', billId);
}
