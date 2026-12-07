export type StockStatus = 'AMAN' | 'MENIPIS' | 'HABIS';

export interface ItemInput {
  name: string;
  sku: string;
  unit: string;
  icon: string;
  quantity: number;
  minStock: number;
  price: number;
}

export interface Item extends ItemInput {
  id: string;
  updatedAt: Date | null;
  updatedBy: string;
}

export function getStatus(quantity: number, minStock: number): StockStatus {
  if (quantity === 0) return 'HABIS';
  return quantity <= minStock ? 'MENIPIS' : 'AMAN';
}

export function describeStock(quantity: number, unit: string): string {
  return quantity === 0 ? `Stok Habis (0 ${unit})` : `Sisa ${quantity} ${unit}`;
}

export function formatRupiah(value: number): string {
  return `Rp ${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatDate(date: Date | null): string {
  if (!date) return '-';
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function applyDelta(current: number, delta: number): number {
  const next = current + delta;
  if (next < 0) throw new Error('stock/negative');
  return next;
}

export const SAMPLE_ITEMS: ItemInput[] = [
  { name: 'Beras Rojolele 5kg', sku: 'BRS-RJL-005', unit: 'Karung', icon: 'rice-bowl', quantity: 42, minStock: 10, price: 75000 },
  { name: 'Minyak Goreng Kita 2L', sku: 'MGK-2L-001', unit: 'Pouch', icon: 'water-drop', quantity: 5, minStock: 10, price: 32000 },
  { name: 'Tepung Segitiga Biru', sku: 'TPG-SGB-001', unit: 'Dus', icon: 'shopping-bag', quantity: 0, minStock: 10, price: 12500 },
];
