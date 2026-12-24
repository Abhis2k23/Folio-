export type InvoiceStatus = 'draft' | 'sent' | 'paid';
export type DiscountType = 'percent' | 'fixed';
export type PaymentTerms = 'receipt' | 'net7' | 'net15' | 'net30' | 'net60' | 'custom';
export type TemplateStyle = 'editorial' | 'minimal' | 'modern';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'CAD' | 'AUD' | 'JPY' | 'SGD' | 'CHF';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'USD — US Dollar', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR — Euro', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP — British Pound', decimals: 2 },
  INR: { code: 'INR', symbol: '₹', label: 'INR — Indian Rupee', decimals: 2 },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD — Canadian Dollar', decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD — Australian Dollar', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY — Japanese Yen', decimals: 0 },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD — Singapore Dollar', decimals: 2 },
  CHF: { code: 'CHF', symbol: 'CHF ', label: 'CHF — Swiss Franc', decimals: 2 },
};

export const PAYMENT_TERMS_OPTIONS: { value: PaymentTerms; label: string; days: number | null }[] = [
  { value: 'receipt', label: 'Due on receipt', days: 0 },
  { value: 'net7', label: 'Net 7', days: 7 },
  { value: 'net15', label: 'Net 15', days: 15 },
  { value: 'net30', label: 'Net 30', days: 30 },
  { value: 'net60', label: 'Net 60', days: 60 },
  { value: 'custom', label: 'Custom date', days: null },
];

export const ACCENT_SWATCHES: { hex: string; name: string }[] = [
  { hex: '#0F3D3E', name: 'Deep Teal' },
  { hex: '#1E293B', name: 'Graphite' },
  { hex: '#1D4ED8', name: 'Cobalt' },
  { hex: '#3F6212', name: 'Olive' },
  { hex: '#7C2D12', name: 'Burnt Umber' },
  { hex: '#4C1D95', name: 'Plum' },
];

export const SCHEMA_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  hexColorPattern: /^#[0-9a-fA-F]{6}$/,
  idMax: 128,
  invoiceNumberMax: 40,
  nameMax: 120,
  emailMax: 160,
  phoneMax: 40,
  addressMax: 300,
  taxIdMax: 60,
  poNumberMax: 60,
  discountLabelMax: 40,
  taxLabelMax: 32,
  notesMax: 1000,
  bankDetailsMax: 600,
  itemDescriptionMax: 240,
  itemDetailsMax: 500,
  itemUnitMax: 24,
  maxLineItems: 50,
} as const;

export interface InvoiceLineItem {
  id: string;
  description: string;
  details: string;
  quantity: number;
  unit: string;
  rate: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
}

export interface InvoiceRecord {
  id: string;
  ownerId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  poNumber: string;
  currency: CurrencyCode;
  fromName: string;
  fromContact: string;
  fromEmail: string;
  fromPhone: string;
  fromAddress: string;
  fromTaxId: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  clientTaxId: string;
  discountType: DiscountType;
  discountValue: number;
  discountLabel: string;
  taxLabel: string;
  taxRate: number;
  taxAfterDiscount: boolean;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  itemCount: number;
  notes: string;
  bankDetails: string;
  templateStyle: TemplateStyle;
  accentColor: string;
  showStatusStamp: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InvoiceDraft {
  id: string | null;
  persistedStatus: InvoiceStatus | null;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  poNumber: string;
  currency: CurrencyCode;
  fromName: string;
  fromContact: string;
  fromEmail: string;
  fromPhone: string;
  fromAddress: string;
  fromTaxId: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  clientTaxId: string;
  items: InvoiceLineItem[];
  discountType: DiscountType;
  discountValue: number;
  discountLabel: string;
  taxLabel: string;
  taxRate: number;
  taxAfterDiscount: boolean;
  notes: string;
  bankDetails: string;
  templateStyle: TemplateStyle;
  accentColor: string;
  showStatusStamp: boolean;
}

export interface ClientRecord {
  id: string;
  ownerId: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessProfile {
  ownerId: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  defaultCurrency: CurrencyCode;
  defaultTaxLabel: string;
  defaultTaxRate: number;
  defaultPaymentTerms: PaymentTerms;
  defaultNotes: string;
  bankDetails: string;
  accentColor: string;
  templateStyle: TemplateStyle;
  updatedAt?: unknown;
}

export type AppView = 'editor' | 'invoices' | 'clients' | 'profile' | 'overview';

export function roundMoney(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  discountType: DiscountType,
  discountValue: number,
  taxRate: number,
  taxAfterDiscount: boolean,
  currency: CurrencyCode
): InvoiceTotals {
  const decimals = CURRENCIES[currency]?.decimals ?? 2;
  const rawSubtotal = items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) && item.quantity >= 0 ? item.quantity : 0;
    const rate = Number.isFinite(item.rate) && item.rate >= 0 ? item.rate : 0;
    return sum + roundMoney(qty * rate, decimals);
  }, 0);
  const subtotal = roundMoney(rawSubtotal, decimals);

  const safeDiscountVal = Number.isFinite(discountValue) && discountValue > 0 ? discountValue : 0;
  let discountAmount = 0;
  if (discountType === 'percent') {
    const clampedPct = Math.min(safeDiscountVal, 100);
    discountAmount = roundMoney(subtotal * (clampedPct / 100), decimals);
  } else {
    discountAmount = roundMoney(Math.min(safeDiscountVal, subtotal), decimals);
  }

  const afterDiscount = Math.max(0, roundMoney(subtotal - discountAmount, decimals));
  const safeTaxRate = Number.isFinite(taxRate) && taxRate > 0 ? Math.min(taxRate, 100) : 0;
  const taxableAmount = taxAfterDiscount ? afterDiscount : subtotal;
  const taxAmount = roundMoney(taxableAmount * (safeTaxRate / 100), decimals);
  const total = roundMoney(afterDiscount + taxAmount, decimals);

  return { subtotal, discountAmount, taxableAmount, taxAmount, total };
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(safe);
  } catch {
    return `${meta.symbol}${safe.toFixed(meta.decimals)}`;
  }
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate || !SCHEMA_LIMITS.datePattern.test(isoDate)) return isoDate || '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDueDate(issueDate: string, terms: PaymentTerms): string {
  const option = PAYMENT_TERMS_OPTIONS.find((o) => o.value === terms);
  if (!option || option.days === null || !SCHEMA_LIMITS.datePattern.test(issueDate)) {
    return issueDate || getTodayIso();
  }
  const [year, month, day] = issueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + option.days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isInvoiceOverdue(invoice: Pick<InvoiceRecord, 'status' | 'dueDate'>): boolean {
  if (invoice.status !== 'sent' || !invoice.dueDate) return false;
  return invoice.dueDate < getTodayIso();
}

export function createClientSideId(prefix = 'item'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function generateNextInvoiceNumber(existing: InvoiceRecord[]): string {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  let maxNum = 0;
  for (const inv of existing) {
    if (inv.invoiceNumber.startsWith(prefix)) {
      const suffix = parseInt(inv.invoiceNumber.slice(prefix.length), 10);
      if (Number.isFinite(suffix) && suffix > maxNum) {
        maxNum = suffix;
      }
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}
