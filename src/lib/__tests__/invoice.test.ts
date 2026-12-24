import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateInvoiceTotals,
  computeDueDate,
  generateNextInvoiceNumber,
  InvoiceDraft,
  InvoiceRecord,
  isInvoiceOverdue,
  roundMoney,
} from '../../types/invoice.ts';
import { createStarterPreviewDraft, generateSampleDataset } from '../sampleData.ts';
import { sanitizeInvoiceFields, sanitizeLineItem, validateInvoiceDraft } from '../validation.ts';

function makeInvoiceRecord(overrides: Partial<InvoiceRecord> = {}): InvoiceRecord {
  return {
    id: 'inv_1',
    ownerId: 'user_1',
    invoiceNumber: 'INV-2026-001',
    status: 'draft',
    issueDate: '2026-01-10',
    dueDate: '2026-01-25',
    paymentTerms: 'net15',
    poNumber: '',
    currency: 'USD',
    fromName: 'Studio',
    fromContact: '',
    fromEmail: '',
    fromPhone: '',
    fromAddress: '',
    fromTaxId: '',
    clientId: '',
    clientName: 'Client',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientTaxId: '',
    discountType: 'percent',
    discountValue: 0,
    discountLabel: '',
    taxLabel: 'Tax',
    taxRate: 0,
    taxAfterDiscount: true,
    subtotal: 100,
    discountAmount: 0,
    taxAmount: 0,
    total: 100,
    itemCount: 1,
    notes: '',
    bankDetails: '',
    templateStyle: 'editorial',
    accentColor: '#0F3D3E',
    showStatusStamp: true,
    ...overrides,
  };
}

test('calculateInvoiceTotals applies percent discount before tax accurately', () => {
  const totals = calculateInvoiceTotals(
    [
      { id: '1', description: 'Design', details: '', quantity: 24, unit: 'hrs', rate: 145 },
      { id: '2', description: 'Prototype', details: '', quantity: 12, unit: 'hrs', rate: 145 },
      { id: '3', description: 'QA', details: '', quantity: 1, unit: 'flat', rate: 650 },
    ],
    'percent',
    5,
    8.5,
    true,
    'USD'
  );
  assert.equal(totals.subtotal, 5870);
  assert.equal(totals.discountAmount, 293.5);
  assert.equal(totals.taxableAmount, 5576.5);
  assert.equal(totals.taxAmount, 474);
  assert.equal(totals.total, 6050.5);
});

test('calculateInvoiceTotals applies tax before discount when toggled off', () => {
  const totals = calculateInvoiceTotals(
    [{ id: '1', description: 'Consulting', details: '', quantity: 10, unit: 'hrs', rate: 100 }],
    'fixed',
    200,
    10,
    false,
    'USD'
  );
  assert.equal(totals.subtotal, 1000);
  assert.equal(totals.discountAmount, 200);
  assert.equal(totals.taxableAmount, 1000);
  assert.equal(totals.taxAmount, 100);
  assert.equal(totals.total, 900);
});

test('calculateInvoiceTotals clamps fixed discounts above subtotal and honors JPY zero decimals', () => {
  const clamped = calculateInvoiceTotals(
    [{ id: '1', description: 'Retainer', details: '', quantity: 1, unit: 'mo', rate: 500 }],
    'fixed',
    900,
    10,
    true,
    'USD'
  );
  assert.equal(clamped.discountAmount, 500);
  assert.equal(clamped.total, 0);

  const jpy = calculateInvoiceTotals(
    [{ id: '1', description: 'Sprint', details: '', quantity: 3, unit: 'days', rate: 15555 }],
    'percent',
    7,
    10,
    true,
    'JPY'
  );
  assert.equal(Number.isInteger(jpy.subtotal), true);
  assert.equal(Number.isInteger(jpy.discountAmount), true);
  assert.equal(Number.isInteger(jpy.taxAmount), true);
  assert.equal(Number.isInteger(jpy.total), true);
});

test('roundMoney avoids binary floating-point artifacts', () => {
  assert.equal(roundMoney(1.005, 2), 1.01);
  assert.equal(roundMoney(0.1 + 0.2, 2), 0.3);
});

test('computeDueDate handles receipt, net15, net30, and custom terms', () => {
  assert.equal(computeDueDate('2026-01-10', 'receipt'), '2026-01-10');
  assert.equal(computeDueDate('2026-01-10', 'net15'), '2026-01-25');
  assert.equal(computeDueDate('2026-01-15', 'net30'), '2026-02-14');
  assert.equal(computeDueDate('2026-01-10', 'custom'), '2026-01-10');
});

test('isInvoiceOverdue flags only sent invoices past due date', () => {
  assert.equal(isInvoiceOverdue({ status: 'sent', dueDate: '2000-01-01' }), true);
  assert.equal(isInvoiceOverdue({ status: 'paid', dueDate: '2000-01-01' }), false);
  assert.equal(isInvoiceOverdue({ status: 'draft', dueDate: '2000-01-01' }), false);
  assert.equal(isInvoiceOverdue({ status: 'sent', dueDate: '2099-01-01' }), false);
});

test('generateNextInvoiceNumber increments highest matching year sequence', () => {
  const year = new Date().getFullYear();
  const next = generateNextInvoiceNumber([
    makeInvoiceRecord({ invoiceNumber: `INV-${year}-004` }),
    makeInvoiceRecord({ invoiceNumber: `INV-${year}-019` }),
    makeInvoiceRecord({ invoiceNumber: 'INV-2020-999' }),
  ]);
  assert.equal(next, `INV-${year}-020`);
});

test('validateInvoiceDraft catches missing client, empty items, and invalid rates', () => {
  const base: InvoiceDraft = createStarterPreviewDraft();
  assert.equal(validateInvoiceDraft(base), null);
  assert.match(validateInvoiceDraft({ ...base, clientName: '  ' }) || '', /client name/i);
  assert.match(validateInvoiceDraft({ ...base, items: [] }) || '', /line item/i);
  assert.match(validateInvoiceDraft({ ...base, taxRate: 150 }) || '', /Tax rate/i);
  assert.match(
    validateInvoiceDraft({ ...base, discountType: 'percent', discountValue: 110 }) || '',
    /100%/
  );
});

test('sanitizeInvoiceFields and sanitizeLineItem enforce schema limits and defaults', () => {
  const base = createStarterPreviewDraft();
  const clean = sanitizeInvoiceFields({
    ...base,
    accentColor: 'not-a-hex',
    taxLabel: '',
    clientName: 'x'.repeat(300),
  });
  assert.equal(clean.accentColor, '#0F3D3E');
  assert.equal(clean.taxLabel, 'Tax');
  assert.equal(clean.clientName.length, 120);

  const cleanItem = sanitizeLineItem(
    { id: 'bad id!!', description: 'y'.repeat(400), details: '', quantity: -5, unit: 'hrs', rate: 100 },
    'USD'
  );
  assert.match(cleanItem.id, /^[a-zA-Z0-9_-]+$/);
  assert.equal(cleanItem.description.length, 240);
  assert.equal(cleanItem.quantity, 0);
});

test('generateSampleDataset creates 100 distinct invoices across draft, sent, and paid', () => {
  const dataset = generateSampleDataset(100, null, 1);
  assert.equal(dataset.length, 100);
  const numbers = new Set(dataset.map((s) => s.draft.invoiceNumber));
  assert.equal(numbers.size, 100);
  const statuses = new Set(dataset.map((s) => s.draft.status));
  assert.equal(statuses.has('draft'), true);
  assert.equal(statuses.has('sent'), true);
  assert.equal(statuses.has('paid'), true);
});
