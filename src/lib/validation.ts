import {
  BusinessProfile,
  ClientRecord,
  CURRENCIES,
  CurrencyCode,
  InvoiceDraft,
  InvoiceLineItem,
  roundMoney,
  SCHEMA_LIMITS,
} from '../types/invoice';

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampNonNegativeNumber(value: unknown, max = 999_999_999): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, max);
}

export function validateInvoiceDraft(draft: InvoiceDraft): string | null {
  if (!clampString(draft.invoiceNumber, SCHEMA_LIMITS.invoiceNumberMax)) {
    return 'Enter an invoice number before saving.';
  }
  if (!SCHEMA_LIMITS.datePattern.test(draft.issueDate)) {
    return 'Choose a valid issue date.';
  }
  if (!SCHEMA_LIMITS.datePattern.test(draft.dueDate)) {
    return 'Choose a valid due date.';
  }
  if (!clampString(draft.clientName, SCHEMA_LIMITS.nameMax)) {
    return 'Enter a client name in the Bill To section.';
  }
  if (draft.items.length === 0) {
    return 'Add at least one line item.';
  }
  if (draft.items.length > SCHEMA_LIMITS.maxLineItems) {
    return `Invoices support up to ${SCHEMA_LIMITS.maxLineItems} line items.`;
  }
  for (let i = 0; i < draft.items.length; i++) {
    const item = draft.items[i];
    if (!clampString(item.description, SCHEMA_LIMITS.itemDescriptionMax)) {
      return `Line item ${i + 1} needs a description.`;
    }
    if (!Number.isFinite(item.quantity) || item.quantity < 0) {
      return `Line item ${i + 1} has an invalid quantity.`;
    }
    if (!Number.isFinite(item.rate) || item.rate < 0) {
      return `Line item ${i + 1} has an invalid rate.`;
    }
  }
  if (draft.discountType === 'percent' && draft.discountValue > 100) {
    return 'Percentage discount cannot exceed 100%.';
  }
  if (draft.taxRate < 0 || draft.taxRate > 100) {
    return 'Tax rate must be between 0% and 100%.';
  }
  return null;
}

export function sanitizeLineItem(item: InvoiceLineItem, currency: CurrencyCode): InvoiceLineItem {
  const decimals = CURRENCIES[currency]?.decimals ?? 2;
  const safeId =
    item.id && SCHEMA_LIMITS.idPattern.test(item.id)
      ? item.id.slice(0, SCHEMA_LIMITS.idMax)
      : `item_${Date.now()}`;
  return {
    id: safeId,
    description: clampString(item.description, SCHEMA_LIMITS.itemDescriptionMax),
    details: clampString(item.details, SCHEMA_LIMITS.itemDetailsMax),
    quantity: roundMoney(clampNonNegativeNumber(item.quantity, 1_000_000), 4),
    unit: clampString(item.unit, SCHEMA_LIMITS.itemUnitMax),
    rate: roundMoney(clampNonNegativeNumber(item.rate, 999_999_999), decimals),
  };
}

export function sanitizeInvoiceFields(draft: InvoiceDraft) {
  const accentColor = SCHEMA_LIMITS.hexColorPattern.test(draft.accentColor)
    ? draft.accentColor
    : '#0F3D3E';
  const currency = draft.currency in CURRENCIES ? draft.currency : 'USD';
  const decimals = CURRENCIES[currency].decimals;
  const safeTaxRate = roundMoney(clampNonNegativeNumber(draft.taxRate, 100), 3);
  const safeDiscountVal = roundMoney(
    clampNonNegativeNumber(draft.discountValue, draft.discountType === 'percent' ? 100 : 999_999_999),
    decimals
  );

  return {
    invoiceNumber: clampString(draft.invoiceNumber, SCHEMA_LIMITS.invoiceNumberMax),
    status: draft.status,
    issueDate: draft.issueDate,
    dueDate: draft.dueDate,
    paymentTerms: draft.paymentTerms,
    poNumber: clampString(draft.poNumber, SCHEMA_LIMITS.poNumberMax),
    currency,
    fromName: clampString(draft.fromName, SCHEMA_LIMITS.nameMax),
    fromContact: clampString(draft.fromContact, SCHEMA_LIMITS.nameMax),
    fromEmail: clampString(draft.fromEmail, SCHEMA_LIMITS.emailMax),
    fromPhone: clampString(draft.fromPhone, SCHEMA_LIMITS.phoneMax),
    fromAddress: clampString(draft.fromAddress, SCHEMA_LIMITS.addressMax),
    fromTaxId: clampString(draft.fromTaxId, SCHEMA_LIMITS.taxIdMax),
    clientId: clampString(draft.clientId, SCHEMA_LIMITS.idMax),
    clientName: clampString(draft.clientName, SCHEMA_LIMITS.nameMax),
    clientCompany: clampString(draft.clientCompany, SCHEMA_LIMITS.nameMax),
    clientEmail: clampString(draft.clientEmail, SCHEMA_LIMITS.emailMax),
    clientPhone: clampString(draft.clientPhone, SCHEMA_LIMITS.phoneMax),
    clientAddress: clampString(draft.clientAddress, SCHEMA_LIMITS.addressMax),
    clientTaxId: clampString(draft.clientTaxId, SCHEMA_LIMITS.taxIdMax),
    discountType: draft.discountType,
    discountValue: safeDiscountVal,
    discountLabel: clampString(draft.discountLabel, SCHEMA_LIMITS.discountLabelMax),
    taxLabel: clampString(draft.taxLabel, SCHEMA_LIMITS.taxLabelMax) || 'Tax',
    taxRate: safeTaxRate,
    taxAfterDiscount: Boolean(draft.taxAfterDiscount),
    notes: clampString(draft.notes, SCHEMA_LIMITS.notesMax),
    bankDetails: clampString(draft.bankDetails, SCHEMA_LIMITS.bankDetailsMax),
    templateStyle: draft.templateStyle,
    accentColor,
    showStatusStamp: Boolean(draft.showStatusStamp),
  };
}

export function sanitizeClientInput(input: Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) {
  return {
    name: clampString(input.name, SCHEMA_LIMITS.nameMax),
    company: clampString(input.company, SCHEMA_LIMITS.nameMax),
    email: clampString(input.email, SCHEMA_LIMITS.emailMax),
    phone: clampString(input.phone, SCHEMA_LIMITS.phoneMax),
    address: clampString(input.address, SCHEMA_LIMITS.addressMax),
    taxId: clampString(input.taxId, SCHEMA_LIMITS.taxIdMax),
  };
}

export function sanitizeProfileInput(input: Omit<BusinessProfile, 'ownerId' | 'updatedAt'>) {
  const accentColor = SCHEMA_LIMITS.hexColorPattern.test(input.accentColor)
    ? input.accentColor
    : '#0F3D3E';
  const defaultCurrency = input.defaultCurrency in CURRENCIES ? input.defaultCurrency : 'USD';
  return {
    businessName: clampString(input.businessName, SCHEMA_LIMITS.nameMax) || 'Your Studio',
    contactName: clampString(input.contactName, SCHEMA_LIMITS.nameMax),
    email: clampString(input.email, SCHEMA_LIMITS.emailMax),
    phone: clampString(input.phone, SCHEMA_LIMITS.phoneMax),
    address: clampString(input.address, SCHEMA_LIMITS.addressMax),
    taxId: clampString(input.taxId, SCHEMA_LIMITS.taxIdMax),
    defaultCurrency,
    defaultTaxLabel: clampString(input.defaultTaxLabel, SCHEMA_LIMITS.taxLabelMax) || 'Tax',
    defaultTaxRate: roundMoney(clampNonNegativeNumber(input.defaultTaxRate, 100), 3),
    defaultPaymentTerms: input.defaultPaymentTerms,
    defaultNotes: clampString(input.defaultNotes, SCHEMA_LIMITS.notesMax),
    bankDetails: clampString(input.bankDetails, SCHEMA_LIMITS.bankDetailsMax),
    accentColor,
    templateStyle: input.templateStyle,
  };
}
