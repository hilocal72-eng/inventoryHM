export type ScreenId = 'purchase' | 'items' | 'report';

export type ItemCategory =
  | 'Juices & Drinks'
  | 'Cigarettes & Tobacco'
  | 'Pan Masala & Mouth Freshener'
  | 'Snacks & Biscuits'
  | 'Dairy & Grocery'
  | 'Other';

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Juices & Drinks',
  'Cigarettes & Tobacco',
  'Pan Masala & Mouth Freshener',
  'Snacks & Biscuits',
  'Dairy & Grocery',
  'Other',
];

export type ItemUnit = 'pcs' | 'pack' | 'bottle' | 'pouch' | 'box' | 'can' | 'kg';

export const ITEM_UNITS: ItemUnit[] = [
  'pcs',
  'pack',
  'bottle',
  'pouch',
  'box',
  'can',
  'kg',
];

export interface CatalogItem {
  id: string;
  name: string;
  category: ItemCategory;
  unit: ItemUnit;
  lastCostPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseBillItem {
  itemId: string;
  itemName: string;
  category: ItemCategory;
  unit: ItemUnit;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseBill {
  id: string;
  billNumber: string;
  supplier: string;
  note: string;
  purchasedAt: string;
  items: PurchaseBillItem[];
  totalAmount: number;
}

export interface ShopSettings {
  shopName: string;
}

export function formatRupees(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.001;
  return `₹${rounded.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}
