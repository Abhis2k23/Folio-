import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Lock,
  Plus,
  Printer,
  Save,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  calculateInvoiceTotals,
  ClientRecord,
  computeDueDate,
  createClientSideId,
  CURRENCIES,
  CurrencyCode,
  formatCurrency,
  InvoiceDraft,
  InvoiceLineItem,
  InvoiceStatus,
  PAYMENT_TERMS_OPTIONS,
  PaymentTerms,
  roundMoney,
  SCHEMA_LIMITS,
  TemplateStyle,
} from '../types/invoice';
import { InvoicePreview } from './InvoicePreview';

interface InvoiceEditorProps {
  draft: InvoiceDraft;
  onChange: (next: InvoiceDraft) => void;
  clients: ClientRecord[];
  isSignedIn: boolean;
  isDirty: boolean;
  isSaving: boolean;
  validationError: string | null;
  onSave: (overrideStatus?: InvoiceStatus) => void;
  onDuplicateAsDraft: () => void;
  onFillSample: () => void;
  onExportPdf: () => void;
  onPrint: () => void;
  onQuickSaveClient: () => Promise<void>;
  onSignIn: () => void;
  onOpenProfile: () => void;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/10 disabled:bg-[#F9FAFB] disabled:text-[#6B7280] disabled:cursor-not-allowed transition-colors';

const labelCls = 'block text-xs font-medium text-[#4B5563] mb-1.5';

export function InvoiceEditor({
  draft,
  onChange,
  clients,
  isSignedIn,
  isDirty,
  isSaving,
  validationError,
  onSave,
  onDuplicateAsDraft,
  onFillSample,
  onExportPdf,
  onPrint,
  onQuickSaveClient,
  onSignIn,
  onOpenProfile,
}: InvoiceEditorProps) {
  const [previewZoom, setPreviewZoom] = useState<'fit' | 'actual'>('fit');
  const [savingClient, setSavingClient] = useState(false);
  const [clientSavedNote, setClientSavedNote] = useState(false);
  const [fromExpanded, setFromExpanded] = useState(!draft.fromName);

  const isLockedPaid = draft.persistedStatus === 'paid';
  const totals = calculateInvoiceTotals(
    draft.items,
    draft.discountType,
    draft.discountValue,
    draft.taxRate,
    draft.taxAfterDiscount,
    draft.currency
  );
  const decimals = CURRENCIES[draft.currency]?.decimals ?? 2;

  const updateField = <K extends keyof InvoiceDraft>(key: K, value: InvoiceDraft[K]) => {
    onChange({ ...draft, [key]: value });
  };

  const handleIssueDateChange = (nextDate: string) => {
    const nextDue =
      draft.paymentTerms === 'custom' ? draft.dueDate : computeDueDate(nextDate, draft.paymentTerms);
    onChange({ ...draft, issueDate: nextDate, dueDate: nextDue });
  };

  const handleTermsChange = (terms: PaymentTerms) => {
    const nextDue = terms === 'custom' ? draft.dueDate : computeDueDate(draft.issueDate, terms);
    onChange({ ...draft, paymentTerms: terms, dueDate: nextDue });
  };

  const handlePickClient = (clientId: string) => {
    if (!clientId) {
      updateField('clientId', '');
      return;
    }
    const found = clients.find((c) => c.id === clientId);
    if (!found) return;
    onChange({
      ...draft,
      clientId: found.id,
      clientName: found.name,
      clientCompany: found.company,
      clientEmail: found.email,
      clientPhone: found.phone,
      clientAddress: found.address,
      clientTaxId: found.taxId,
    });
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    onChange({
      ...draft,
      items: draft.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const addItem = () => {
    if (draft.items.length >= SCHEMA_LIMITS.maxLineItems) return;
    onChange({
      ...draft,
      items: [
        ...draft.items,
        {
          id: createClientSideId('item'),
          description: '',
          details: '',
          quantity: 1,
          unit: 'hrs',
          rate: 0,
        },
      ],
    });
  };

  const duplicateItem = (item: InvoiceLineItem) => {
    if (draft.items.length >= SCHEMA_LIMITS.maxLineItems) return;
    const idx = draft.items.findIndex((i) => i.id === item.id);
    const copy: InvoiceLineItem = { ...item, id: createClientSideId('item') };
    const next = [...draft.items];
    next.splice(idx + 1, 0, copy);
    onChange({ ...draft, items: next });
  };

  const removeItem = (id: string) => {
    onChange({
      ...draft,
      items: draft.items.filter((i) => i.id !== id),
    });
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draft.items.length) return;
    const next = [...draft.items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ ...draft, items: next });
  };

  const handleSaveClient = async () => {
    if (!draft.clientName.trim()) return;
    setSavingClient(true);
    try {
      await onQuickSaveClient();
      setClientSavedNote(true);
      setTimeout(() => setClientSavedNote(false), 2500);
    } finally {
      setSavingClient(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
      {/* Left Pane: Structured Editor Form */}
      <section className="no-print w-full lg:w-[46%] xl:w-[44%] bg-white border-r border-[#E2E5EA] lg:h-[calc(100vh-4rem)] lg:overflow-y-auto studio-scroll">
        <div className="max-w-2xl mx-auto px-5 sm:px-7 py-6 space-y-7">
          {/* Status / Auth Context Banners */}
          {!isSignedIn && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#F4F5F7] border border-[#E2E5EA] rounded-lg">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#111827]">
                  Editing in preview mode
                </p>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  You can export PDFs right away. Sign in with Google to save and track invoices.
                </p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="px-3.5 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {isLockedPaid && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg">
              <div className="flex items-start gap-2.5 min-w-0">
                <Lock className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#14532D]">
                    Paid receipt is locked
                  </p>
                  <p className="text-xs text-[#166534] mt-0.5">
                    To protect completed records, paid invoices cannot be edited. Duplicate as a draft to revise.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDuplicateAsDraft}
                className="px-3 py-1.5 text-xs font-medium bg-white border border-[#86EFAC] text-[#14532D] rounded-md hover:bg-[#DCFCE7] transition-colors whitespace-nowrap shrink-0"
              >
                Duplicate as draft
              </button>
            </div>
          )}

          {validationError && (
            <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-lg text-xs font-medium text-[#B91C1C]">
              {validationError}
            </div>
          )}

          {/* Section 1: Invoice Details */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-sm font-semibold text-[#111827]">Invoice details</h2>
              <div className="flex items-center gap-3">
                {!isLockedPaid && (
                  <button
                    type="button"
                    onClick={onFillSample}
                    className="text-xs font-medium text-[#0F3D3E] hover:underline whitespace-nowrap shrink-0"
                  >
                    Fill sample
                  </button>
                )}
                <span className="text-xs text-[#6B7280] font-mono tabular-nums whitespace-nowrap">
                  {draft.id ? (isDirty ? 'Unsaved changes' : 'Saved') : 'New invoice'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={labelCls} htmlFor="inv-number">
                  Invoice number
                </label>
                <input
                  id="inv-number"
                  type="text"
                  maxLength={SCHEMA_LIMITS.invoiceNumberMax}
                  disabled={isLockedPaid}
                  value={draft.invoiceNumber}
                  onChange={(e) => updateField('invoiceNumber', e.target.value)}
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="INV-2026-001"
                />
              </div>

              <div>
                <label className={labelCls} htmlFor="inv-currency">
                  Currency
                </label>
                <select
                  id="inv-currency"
                  disabled={isLockedPaid}
                  value={draft.currency}
                  onChange={(e) => updateField('currency', e.target.value as CurrencyCode)}
                  className={inputCls}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className={labelCls} htmlFor="inv-status">
                  Status
                </label>
                <select
                  id="inv-status"
                  disabled={isLockedPaid}
                  value={draft.status}
                  onChange={(e) => updateField('status', e.target.value as InvoiceStatus)}
                  className={inputCls}
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              <div>
                <label className={labelCls} htmlFor="inv-issue-date">
                  Issue date
                </label>
                <input
                  id="inv-issue-date"
                  type="date"
                  disabled={isLockedPaid}
                  value={draft.issueDate}
                  onChange={(e) => handleIssueDateChange(e.target.value)}
                  className={`${inputCls} font-mono tabular-nums text-xs`}
                />
              </div>

              <div>
                <label className={labelCls} htmlFor="inv-terms">
                  Payment terms
                </label>
                <select
                  id="inv-terms"
                  disabled={isLockedPaid}
                  value={draft.paymentTerms}
                  onChange={(e) => handleTermsChange(e.target.value as PaymentTerms)}
                  className={inputCls}
                >
                  {PAYMENT_TERMS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls} htmlFor="inv-due-date">
                  Due date
                </label>
                <input
                  id="inv-due-date"
                  type="date"
                  disabled={isLockedPaid}
                  value={draft.dueDate}
                  onChange={(e) =>
                    onChange({ ...draft, dueDate: e.target.value, paymentTerms: 'custom' })
                  }
                  className={`${inputCls} font-mono tabular-nums text-xs`}
                />
              </div>

              <div className="col-span-2 sm:col-span-3">
                <label className={labelCls} htmlFor="inv-po">
                  PO / Reference number (optional)
                </label>
                <input
                  id="inv-po"
                  type="text"
                  maxLength={SCHEMA_LIMITS.poNumberMax}
                  disabled={isLockedPaid}
                  value={draft.poNumber}
                  onChange={(e) => updateField('poNumber', e.target.value)}
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="PO-2048"
                />
              </div>
            </div>
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 2: Bill To (Client Details) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-[#111827]">Bill to</h2>
              <div className="flex items-center gap-2">
                {clients.length > 0 && !isLockedPaid && (
                  <select
                    aria-label="Choose saved client"
                    value={draft.clientId}
                    onChange={(e) => handlePickClient(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#374151] focus:outline-none focus:border-[#0F3D3E]"
                  >
                    <option value="">Saved clients...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                        {c.company ? ` — ${c.company}` : ''}
                      </option>
                    ))}
                  </select>
                )}
                {isSignedIn && !isLockedPaid && (
                  <button
                    type="button"
                    disabled={!draft.clientName.trim() || savingClient}
                    onClick={handleSaveClient}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F4F5F7] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {clientSavedNote ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        Saved
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        Save client
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelCls} htmlFor="client-name">
                  Client name
                </label>
                <input
                  id="client-name"
                  type="text"
                  maxLength={SCHEMA_LIMITS.nameMax}
                  disabled={isLockedPaid}
                  value={draft.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  className={inputCls}
                  placeholder="Elena Rostova"
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="client-company">
                  Company (optional)
                </label>
                <input
                  id="client-company"
                  type="text"
                  maxLength={SCHEMA_LIMITS.nameMax}
                  disabled={isLockedPaid}
                  value={draft.clientCompany}
                  onChange={(e) => updateField('clientCompany', e.target.value)}
                  className={inputCls}
                  placeholder="Brightline Labs Inc."
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="client-email">
                  Email
                </label>
                <input
                  id="client-email"
                  type="email"
                  maxLength={SCHEMA_LIMITS.emailMax}
                  disabled={isLockedPaid}
                  value={draft.clientEmail}
                  onChange={(e) => updateField('clientEmail', e.target.value)}
                  className={inputCls}
                  placeholder="accounts@client.com"
                />
              </div>
              <div>
                <label className={labelCls} htmlFor="client-phone">
                  Phone (optional)
                </label>
                <input
                  id="client-phone"
                  type="tel"
                  maxLength={SCHEMA_LIMITS.phoneMax}
                  disabled={isLockedPaid}
                  value={draft.clientPhone}
                  onChange={(e) => updateField('clientPhone', e.target.value)}
                  className={inputCls}
                  placeholder="+1 (212) 555-0148"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="client-address">
                  Billing address
                </label>
                <textarea
                  id="client-address"
                  rows={2}
                  maxLength={SCHEMA_LIMITS.addressMax}
                  disabled={isLockedPaid}
                  value={draft.clientAddress}
                  onChange={(e) => updateField('clientAddress', e.target.value)}
                  className={`${inputCls} resize-none`}
                  placeholder="Street, Suite, City, State, Postal code"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls} htmlFor="client-taxid">
                  Client Tax / VAT ID (optional)
                </label>
                <input
                  id="client-taxid"
                  type="text"
                  maxLength={SCHEMA_LIMITS.taxIdMax}
                  disabled={isLockedPaid}
                  value={draft.clientTaxId}
                  onChange={(e) => updateField('clientTaxId', e.target.value)}
                  className={`${inputCls} font-mono`}
                  placeholder="VAT / EIN / GSTIN"
                />
              </div>
            </div>
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 3: From (Business Details — collapsible) */}
          <div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setFromExpanded((v) => !v)}
                className="text-left flex items-center gap-2 group"
              >
                <h2 className="text-sm font-semibold text-[#111827] group-hover:text-[#0F3D3E] transition-colors">
                  From (your business)
                </h2>
                <span className="text-xs text-[#6B7280] font-normal">
                  {fromExpanded ? 'Hide' : draft.fromName ? `· ${draft.fromName}` : '· Edit'}
                </span>
              </button>
              {isSignedIn && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="text-xs font-medium text-[#0F3D3E] hover:underline whitespace-nowrap shrink-0"
                >
                  Edit defaults
                </button>
              )}
            </div>

            {fromExpanded && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
                <div>
                  <label className={labelCls} htmlFor="from-name">
                    Business name
                  </label>
                  <input
                    id="from-name"
                    type="text"
                    maxLength={SCHEMA_LIMITS.nameMax}
                    disabled={isLockedPaid}
                    value={draft.fromName}
                    onChange={(e) => updateField('fromName', e.target.value)}
                    className={inputCls}
                    placeholder="Your Studio"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="from-contact">
                    Contact name
                  </label>
                  <input
                    id="from-contact"
                    type="text"
                    maxLength={SCHEMA_LIMITS.nameMax}
                    disabled={isLockedPaid}
                    value={draft.fromContact}
                    onChange={(e) => updateField('fromContact', e.target.value)}
                    className={inputCls}
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="from-email">
                    Email
                  </label>
                  <input
                    id="from-email"
                    type="email"
                    maxLength={SCHEMA_LIMITS.emailMax}
                    disabled={isLockedPaid}
                    value={draft.fromEmail}
                    onChange={(e) => updateField('fromEmail', e.target.value)}
                    className={inputCls}
                    placeholder="you@studio.com"
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="from-phone">
                    Phone
                  </label>
                  <input
                    id="from-phone"
                    type="tel"
                    maxLength={SCHEMA_LIMITS.phoneMax}
                    disabled={isLockedPaid}
                    value={draft.fromPhone}
                    onChange={(e) => updateField('fromPhone', e.target.value)}
                    className={inputCls}
                    placeholder="+1 (415) 555-0194"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls} htmlFor="from-address">
                    Address
                  </label>
                  <textarea
                    id="from-address"
                    rows={2}
                    maxLength={SCHEMA_LIMITS.addressMax}
                    disabled={isLockedPaid}
                    value={draft.fromAddress}
                    onChange={(e) => updateField('fromAddress', e.target.value)}
                    className={`${inputCls} resize-none`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls} htmlFor="from-taxid">
                    Tax / VAT / EIN ID
                  </label>
                  <input
                    id="from-taxid"
                    type="text"
                    maxLength={SCHEMA_LIMITS.taxIdMax}
                    disabled={isLockedPaid}
                    value={draft.fromTaxId}
                    onChange={(e) => updateField('fromTaxId', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>
            )}
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 4: Line Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#111827]">
                Line items
                <span className="ml-2 font-normal text-xs text-[#6B7280] font-mono tabular-nums">
                  {draft.items.length} / {SCHEMA_LIMITS.maxLineItems}
                </span>
              </h2>
              {!isLockedPaid && (
                <button
                  type="button"
                  disabled={draft.items.length >= SCHEMA_LIMITS.maxLineItems}
                  onClick={addItem}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F3D3E] border border-[#0F3D3E]/30 rounded-md hover:bg-[#0F3D3E]/5 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add item
                </button>
              )}
            </div>

            <div className="space-y-3">
              {draft.items.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-[#D1D5DB] rounded-lg">
                  <p className="text-xs text-[#6B7280] mb-3">No line items yet.</p>
                  {!isLockedPaid && (
                    <button
                      type="button"
                      onClick={addItem}
                      className="px-3 py-1.5 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C]"
                    >
                      Add first line item
                    </button>
                  )}
                </div>
              ) : (
                draft.items.map((item, idx) => {
                  const lineTotal = roundMoney(
                    (Number.isFinite(item.quantity) ? item.quantity : 0) *
                      (Number.isFinite(item.rate) ? item.rate : 0),
                    decimals
                  );
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 bg-[#FAFAFB] border border-[#E2E5EA] rounded-lg space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            aria-label={`Item ${idx + 1} description`}
                            maxLength={SCHEMA_LIMITS.itemDescriptionMax}
                            disabled={isLockedPaid}
                            value={item.description}
                            onChange={(e) => updateItem(item.id, { description: e.target.value })}
                            className={`${inputCls} font-medium`}
                            placeholder="Service or deliverable name"
                          />
                        </div>
                        {!isLockedPaid && (
                          <div className="flex items-center gap-0.5 shrink-0 pt-1">
                            <button
                              type="button"
                              aria-label="Move item up"
                              disabled={idx === 0}
                              onClick={() => moveItem(idx, -1)}
                              className="p-1.5 text-[#6B7280] hover:text-[#111827] disabled:opacity-30 rounded"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Move item down"
                              disabled={idx === draft.items.length - 1}
                              onClick={() => moveItem(idx, 1)}
                              className="p-1.5 text-[#6B7280] hover:text-[#111827] disabled:opacity-30 rounded"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Duplicate item"
                              onClick={() => duplicateItem(item)}
                              className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => removeItem(item.id)}
                              className="p-1.5 text-[#6B7280] hover:text-[#DC2626] rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <input
                        type="text"
                        aria-label={`Item ${idx + 1} details`}
                        maxLength={SCHEMA_LIMITS.itemDetailsMax}
                        disabled={isLockedPaid}
                        value={item.details}
                        onChange={(e) => updateItem(item.id, { details: e.target.value })}
                        className={`${inputCls} text-xs`}
                        placeholder="Optional scope note or breakdown"
                      />

                      <div className="grid grid-cols-12 gap-2.5 items-end">
                        <div className="col-span-3">
                          <label className="block text-[11px] text-[#6B7280] mb-1">Qty</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            disabled={isLockedPaid}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.id, {
                                quantity: e.target.value === '' ? 0 : parseFloat(e.target.value),
                              })
                            }
                            className={`${inputCls} font-mono tabular-nums text-xs px-2.5`}
                          />
                        </div>
                        <div className="col-span-3">
                          <label className="block text-[11px] text-[#6B7280] mb-1">Unit</label>
                          <input
                            type="text"
                            maxLength={SCHEMA_LIMITS.itemUnitMax}
                            disabled={isLockedPaid}
                            value={item.unit}
                            onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                            className={`${inputCls} text-xs px-2.5`}
                            placeholder="hrs"
                          />
                        </div>
                        <div className="col-span-3">
                          <label className="block text-[11px] text-[#6B7280] mb-1">
                            Rate ({CURRENCIES[draft.currency].symbol.trim()})
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            disabled={isLockedPaid}
                            value={item.rate}
                            onChange={(e) =>
                              updateItem(item.id, {
                                rate: e.target.value === '' ? 0 : parseFloat(e.target.value),
                              })
                            }
                            className={`${inputCls} font-mono tabular-nums text-xs px-2.5`}
                          />
                        </div>
                        <div className="col-span-3 text-right pb-2">
                          <div className="text-[11px] text-[#6B7280]">Amount</div>
                          <div className="font-mono text-xs font-semibold text-[#111827] tabular-nums">
                            {formatCurrency(lineTotal, draft.currency)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 5: Discount & Tax */}
          <div>
            <h2 className="text-sm font-semibold text-[#111827] mb-4">Discounts &amp; tax</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#4B5563]" htmlFor="discount-val">
                    Discount
                  </label>
                  <div className="inline-flex rounded-md border border-[#D1D5DB] overflow-hidden">
                    <button
                      type="button"
                      disabled={isLockedPaid}
                      onClick={() => updateField('discountType', 'percent')}
                      className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                        draft.discountType === 'percent'
                          ? 'bg-[#0F3D3E] text-white'
                          : 'bg-white text-[#4B5563] hover:bg-[#F4F5F7]'
                      }`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      disabled={isLockedPaid}
                      onClick={() => updateField('discountType', 'fixed')}
                      className={`px-2.5 py-1 text-xs font-medium transition-colors border-l border-[#D1D5DB] ${
                        draft.discountType === 'fixed'
                          ? 'bg-[#0F3D3E] text-white'
                          : 'bg-white text-[#4B5563] hover:bg-[#F4F5F7]'
                      }`}
                    >
                      {CURRENCIES[draft.currency].symbol.trim()}
                    </button>
                  </div>
                </div>
                <input
                  id="discount-val"
                  type="number"
                  min="0"
                  max={draft.discountType === 'percent' ? 100 : undefined}
                  step="any"
                  disabled={isLockedPaid}
                  value={draft.discountValue}
                  onChange={(e) =>
                    updateField(
                      'discountValue',
                      e.target.value === '' ? 0 : parseFloat(e.target.value)
                    )
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="0"
                />
                <input
                  type="text"
                  maxLength={SCHEMA_LIMITS.discountLabelMax}
                  disabled={isLockedPaid}
                  value={draft.discountLabel}
                  onChange={(e) => updateField('discountLabel', e.target.value)}
                  className={`${inputCls} text-xs`}
                  placeholder="Optional label (e.g., Early payment)"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#4B5563]" htmlFor="tax-rate">
                    Tax rate (%)
                  </label>
                  <input
                    type="text"
                    aria-label="Tax label"
                    maxLength={SCHEMA_LIMITS.taxLabelMax}
                    disabled={isLockedPaid}
                    value={draft.taxLabel}
                    onChange={(e) => updateField('taxLabel', e.target.value)}
                    className="w-24 px-2 py-1 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#374151] text-right focus:outline-none focus:border-[#0F3D3E]"
                    placeholder="Tax"
                  />
                </div>
                <input
                  id="tax-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  disabled={isLockedPaid}
                  value={draft.taxRate}
                  onChange={(e) =>
                    updateField('taxRate', e.target.value === '' ? 0 : parseFloat(e.target.value))
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                  placeholder="0"
                />
                <label className="flex items-center gap-2 text-xs text-[#4B5563] cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    disabled={isLockedPaid}
                    checked={draft.taxAfterDiscount}
                    onChange={(e) => updateField('taxAfterDiscount', e.target.checked)}
                    className="rounded border-[#D1D5DB] text-[#0F3D3E] focus:ring-[#0F3D3E]"
                  />
                  Apply tax after discount
                </label>
              </div>
            </div>

            {/* Live Compact Math Summary */}
            <div className="mt-4 pt-3 border-t border-[#EEF0F3] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#4B5563] font-mono tabular-nums">
                <span>Subtotal {formatCurrency(totals.subtotal, draft.currency)}</span>
                {totals.discountAmount > 0 && (
                  <span className="text-[#B45309]">
                    Discount -{formatCurrency(totals.discountAmount, draft.currency)}
                  </span>
                )}
                {draft.taxRate > 0 && (
                  <span>
                    {draft.taxLabel || 'Tax'} {formatCurrency(totals.taxAmount, draft.currency)}
                  </span>
                )}
              </div>
              <div className="font-mono text-sm font-semibold text-[#111827] tabular-nums">
                Total {formatCurrency(totals.total, draft.currency)}
              </div>
            </div>
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 6: Payment Details & Notes */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#111827]">Payment details &amp; notes</h2>
            <div>
              <label className={labelCls} htmlFor="inv-bank">
                Bank / payment instructions
              </label>
              <textarea
                id="inv-bank"
                rows={3}
                maxLength={SCHEMA_LIMITS.bankDetailsMax}
                disabled={isLockedPaid}
                value={draft.bankDetails}
                onChange={(e) => updateField('bankDetails', e.target.value)}
                className={`${inputCls} text-xs resize-none`}
                placeholder="Bank name, routing/IBAN, account number, or payment link"
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="inv-notes">
                Notes / thank-you message
              </label>
              <textarea
                id="inv-notes"
                rows={2}
                maxLength={SCHEMA_LIMITS.notesMax}
                disabled={isLockedPaid}
                value={draft.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                className={`${inputCls} text-xs resize-none`}
                placeholder="Payment terms, gratitude note, or project reference"
              />
            </div>
          </div>

          <hr className="border-[#EEF0F3]" />

          {/* Section 7: Appearance */}
          <div className="pb-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#111827]">Appearance</h2>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className={labelCls}>Template</p>
                <div className="inline-flex p-1 bg-[#F4F5F7] rounded-lg gap-1">
                  {(['editorial', 'minimal', 'modern'] as TemplateStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      disabled={isLockedPaid}
                      onClick={() => updateField('templateStyle', style)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                        draft.templateStyle === style
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className={labelCls}>Accent color</p>
                <div className="flex items-center gap-2">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      disabled={isLockedPaid}
                      title={swatch.name}
                      aria-label={`Accent color ${swatch.name}`}
                      onClick={() => updateField('accentColor', swatch.hex)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        draft.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'border-[#111827] scale-110'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4B5563] cursor-pointer">
              <input
                type="checkbox"
                disabled={isLockedPaid}
                checked={draft.showStatusStamp}
                onChange={(e) => updateField('showStatusStamp', e.target.checked)}
                className="rounded border-[#D1D5DB] text-[#0F3D3E] focus:ring-[#0F3D3E]"
              />
              Show status stamp ({draft.status}) on invoice &amp; PDF
            </label>
          </div>
        </div>
      </section>

      {/* Right Pane: Sticky Live Print-Ready Preview */}
      <section className="print-only-root flex-1 bg-[#F4F5F7] lg:h-[calc(100vh-4rem)] flex flex-col">
        {/* Preview Action Toolbar */}
        <div className="no-print px-5 sm:px-6 py-3 bg-white border-b border-[#E2E5EA] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex p-0.5 bg-[#F4F5F7] rounded-md">
              <button
                type="button"
                onClick={() => setPreviewZoom('fit')}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  previewZoom === 'fit'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                Fit width
              </button>
              <button
                type="button"
                onClick={() => setPreviewZoom('actual')}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  previewZoom === 'actual'
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                100%
              </button>
            </div>
            <span className="hidden xl:inline text-xs text-[#6B7280] font-mono tabular-nums">
              {draft.invoiceNumber || 'Untitled'} · {formatCurrency(totals.total, draft.currency)}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isSignedIn && !isLockedPaid && (
              <>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSave()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                {draft.status === 'draft' && (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onSave('sent')}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-[#FCD34D] text-[#92400E] rounded-md hover:bg-[#FFFBEB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Mark sent
                  </button>
                )}
                {draft.status === 'sent' && (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onSave('paid')}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-[#86EFAC] text-[#166534] rounded-md hover:bg-[#F0FDF4] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Mark paid
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>

            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Canvas holding the white print-ready sheet */}
        <div className="print-only-root flex-1 overflow-auto studio-scroll p-4 sm:p-8 flex justify-center items-start">
          <div
            className={
              previewZoom === 'fit'
                ? 'w-full max-w-[720px] flex justify-center'
                : 'min-w-[794px] flex justify-center'
            }
          >
            <InvoicePreview invoice={draft} />
          </div>
        </div>
      </section>
    </div>
  );
}
