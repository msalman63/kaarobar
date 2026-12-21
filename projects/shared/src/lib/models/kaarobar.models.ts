export type PlanTier = 'trial' | 'basic' | 'pro' | 'growth';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
export type MemberRole = 'owner' | 'manager' | 'cashier';
export type PaymentMethod = 'cash' | 'jazzcash' | 'easypaisa' | 'bank' | 'udhaar';

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  shop_type: string;
  city: string | null;
  phone: string | null;
  plan_tier: PlanTier;
  subscription_status: SubscriptionStatus;
  trial_ends_at: string;
  rtl_enabled: boolean;
  workers_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  shop_id: string;
  name: string;
  name_ur: string | null;
  sku: string | null;
  barcode: string | null;
  image_url: string | null;
  base_unit: string;
  cost_price: number;
  retail_price: number;
  stock_qty: number;
  low_stock_threshold: number;
  has_pack: boolean;
  pack_name: string | null;
  pack_size: number | null;
  pack_price: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  shop_id: string;
  name: string;
  name_ur: string | null;
  phone_encrypted: string | null;
  phone_last4: string | null;
  notes_encrypted: string | null;
  is_wholesale: boolean;
  udhaar_balance: number;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  shop_id: string;
  name: string;
  phone_encrypted: string | null;
  phone_last4: string | null;
  notes_encrypted: string | null;
  payable_balance: number;
  created_at: string;
  updated_at: string;
}

export interface SaleItemInput {
  product_id: string;
  unit_mode: 'base' | 'pack';
  quantity: number;
}

export interface Sale {
  id: string;
  shop_id: string;
  slip_number: string;
  customer_id: string | null;
  created_by: string;
  sale_type: 'retail' | 'wholesale';
  subtotal: number;
  discount: number;
  total_amount: number;
  paid_amount: number;
  udhaar_amount: number;
  payment_method: PaymentMethod;
  notes: string | null;
  created_at: string;
}

export interface SaleItem {
  id: string;
  shop_id: string;
  sale_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_mode: 'base' | 'pack';
  unit_label_snapshot: string;
  quantity: number;
  base_units_deducted: number;
  unit_price_snapshot: number;
  cost_price_snapshot: number;
  line_total: number;
}

/**
 * Formats base-unit stock into human-readable Pack + Loose units.
 * Example: 150 eggs with packName='Tray', packSize=30 => "5 Trays (150 Eggs)"
 */
export function formatStockDisplay(product: Pick<Product, 'stock_qty' | 'base_unit' | 'has_pack' | 'pack_name' | 'pack_size'>): string {
  const qty = Number(product.stock_qty) || 0;
  if (!product.has_pack || !product.pack_size || product.pack_size <= 0) {
    return `${qty} ${product.base_unit}`;
  }
  const packs = Math.floor(qty / product.pack_size);
  const remainder = Number((qty % product.pack_size).toFixed(3));
  const packLabel = product.pack_name || 'Pack';
  if (packs === 0) {
    return `${remainder} ${product.base_unit}`;
  }
  if (remainder === 0) {
    return `${packs} ${packLabel}${packs > 1 ? 's' : ''} (${qty} ${product.base_unit})`;
  }
  return `${packs} ${packLabel}${packs > 1 ? 's' : ''} + ${remainder} ${product.base_unit}`;
}

/**
 * Non-destructive bilingual product name helper:
 * Always falls back to `product.name` if `name_ur` is not yet set.
 */
export function getProductDisplayName(product: Pick<Product, 'name' | 'name_ur'>, lang: 'en' | 'ur'): string {
  if (lang === 'ur' && product.name_ur && product.name_ur.trim().length > 0) {
    return product.name_ur;
  }
  return product.name;
}
