export type CategoryId =
  | 'atta-rice-grains'
  | 'dal-pulses'
  | 'cooking-oil-ghee'
  | 'spices-salt-masala'
  | 'dairy-bread-breakfast'
  | 'tea-coffee-sugar'
  | 'biscuits-noodles-snacks'
  | 'beverages-cold-drinks'
  | 'personal-care-hygiene'
  | 'cleaning-household';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  packSize: string;
  mrp: number;
  price: number;
  inStock: boolean;
  popular?: boolean;
  hindiHint?: string;
  imageUrl?: string;
}

export interface ComboEntry {
  itemId: string;
  qty: number;
}

export interface RationCombo {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  items: ComboEntry[];
}

export type FulfillmentMode = 'delivery' | 'pickup';

export type OutOfStockPreference = 'call' | 'substitute';

export type CartRecord = Record<string, number>;

export interface CartLine {
  item: GroceryItem;
  qty: number;
  lineTotal: number;
  lineMrp: number;
  lineSavings: number;
}

export interface SavedOrderSnapshot {
  items: CartRecord;
  itemCount: number;
  subtotal: number;
  savedAt: string;
}

export interface CheckoutFormData {
  customerName: string;
  fulfillmentMode: FulfillmentMode;
  addressNote: string;
  locationUrl?: string;
  extraItemsNote: string;
  outOfStockPref: OutOfStockPreference;
}
