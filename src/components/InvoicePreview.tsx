import {
  calculateInvoiceTotals,
  CURRENCIES,
  formatCurrency,
  formatShortDate,
  InvoiceDraft,
  roundMoney,
} from '../types/invoice';

interface InvoicePreviewProps {
  invoice: InvoiceDraft;
  className?: string;
}

const STATUS_STAMP_STYLES: Record<InvoiceDraft['status'], { label: string; color: string; bg: string }> = {
  draft: { label: 'Draft', color: '#475569', bg: '#F8FAFC' },
  sent: { label: 'Sent', color: '#B45309', bg: '#FFFBEB' },
  paid: { label: 'Paid', color: '#15803D', bg: '#F0FDF4' },
};

export function InvoicePreview({ invoice, className = '' }: InvoicePreviewProps) {
  const totals = calculateInvoiceTotals(
    invoice.items,
    invoice.discountType,
    invoice.discountValue,
    invoice.taxRate,
    invoice.taxAfterDiscount,
    invoice.currency
  );
  const decimals = CURRENCIES[invoice.currency]?.decimals ?? 2;
  const accent = invoice.accentColor || '#0F3D3E';
  const stamp = STATUS_STAMP_STYLES[invoice.status];
  const discountCaption =
    invoice.discountLabel ||
    (invoice.discountType === 'percent' ? `Discount (${invoice.discountValue}%)` : 'Discount');

  return (
    <article
      className={`invoice-paper bg-white text-[#111827] w-full max-w-[794px] min-h-[1056px] flex flex-col justify-between shadow-sm border border-[#E2E5EA] rounded-sm overflow-hidden ${className}`}
      style={{ fontFamily: 'var(--font-sans)' }}
      aria-label="Live invoice preview"
    >
      <div>
        {/* Template Header */}
        {invoice.templateStyle === 'modern' && (
          <header
            className="px-10 sm:px-12 py-9 text-white flex items-start justify-between gap-6"
            style={{ backgroundColor: accent }}
          >
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight leading-tight">
                {invoice.fromName || 'Your Business'}
              </h2>
              {invoice.fromContact && (
                <p className="text-sm text-white/80 mt-1">{invoice.fromContact}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl font-bold tracking-wide">INVOICE</div>
              <div className="font-mono text-xs text-white/85 mt-1 tabular-nums">
                {invoice.invoiceNumber || 'DRAFT'}
              </div>
            </div>
          </header>
        )}

        {invoice.templateStyle === 'editorial' && (
          <>
            <div className="h-1.5 w-full" style={{ backgroundColor: accent }} />
            <header className="px-10 sm:px-12 pt-10 pb-6 flex items-start justify-between gap-6 border-b border-[#E2E5EA]">
              <div className="min-w-0">
                <h2 className="text-2xl font-bold tracking-tight text-[#111827] leading-tight">
                  {invoice.fromName || 'Your Business'}
                </h2>
                {invoice.fromContact && (
                  <p className="text-sm text-[#4B5563] mt-1">{invoice.fromContact}</p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div
                  className="text-2xl font-bold tracking-wide leading-tight"
                  style={{ color: accent }}
                >
                  INVOICE
                </div>
                <div className="font-mono text-xs text-[#4B5563] mt-1 tabular-nums">
                  {invoice.invoiceNumber || '—'}
                </div>
              </div>
            </header>
          </>
        )}

        {invoice.templateStyle === 'minimal' && (
          <header className="px-10 sm:px-12 pt-12 pb-6 flex items-baseline justify-between gap-6 border-b border-[#111827]">
            <h2 className="text-xl font-semibold tracking-tight text-[#111827]">
              {invoice.fromName || 'Your Business'}
            </h2>
            <div className="text-right shrink-0 text-sm text-[#4B5563] font-mono tabular-nums">
              Invoice {invoice.invoiceNumber || '—'}
            </div>
          </header>
        )}

        {/* Body */}
        <div className="px-10 sm:px-12 py-8">
          {invoice.showStatusStamp && (
            <div className="mb-6">
              <span
                className="inline-block px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase rounded-xs border"
                style={{
                  color: stamp.color,
                  borderColor: stamp.color,
                  backgroundColor: stamp.bg,
                }}
              >
                {stamp.label}
              </span>
            </div>
          )}

          {/* Parties & Dates Grid */}
          <div className="grid grid-cols-12 gap-6 pb-8 border-b border-[#EEF0F3]">
            <div className="col-span-5">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#6B7280] mb-2">
                Bill to
              </p>
              <p className="text-sm font-semibold text-[#111827]">
                {invoice.clientName || 'Client Name'}
              </p>
              {invoice.clientCompany && (
                <p className="text-xs text-[#374151] mt-0.5">{invoice.clientCompany}</p>
              )}
              {invoice.clientEmail && (
                <p className="text-xs text-[#4B5563] mt-1 break-words">{invoice.clientEmail}</p>
              )}
              {invoice.clientPhone && (
                <p className="text-xs text-[#4B5563] mt-0.5">{invoice.clientPhone}</p>
              )}
              {invoice.clientAddress && (
                <p className="text-xs text-[#4B5563] mt-1 whitespace-pre-line leading-relaxed">
                  {invoice.clientAddress}
                </p>
              )}
              {invoice.clientTaxId && (
                <p className="text-xs text-[#6B7280] mt-1 font-mono">{invoice.clientTaxId}</p>
              )}
            </div>

            <div className="col-span-4">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#6B7280] mb-2">
                From
              </p>
              {invoice.fromName && (
                <p className="text-xs font-medium text-[#111827]">{invoice.fromName}</p>
              )}
              {invoice.fromEmail && (
                <p className="text-xs text-[#4B5563] mt-0.5 break-words">{invoice.fromEmail}</p>
              )}
              {invoice.fromPhone && (
                <p className="text-xs text-[#4B5563] mt-0.5">{invoice.fromPhone}</p>
              )}
              {invoice.fromAddress && (
                <p className="text-xs text-[#4B5563] mt-1 whitespace-pre-line leading-relaxed">
                  {invoice.fromAddress}
                </p>
              )}
              {invoice.fromTaxId && (
                <p className="text-xs text-[#6B7280] mt-1 font-mono">{invoice.fromTaxId}</p>
              )}
            </div>

            <div className="col-span-3 text-right space-y-3">
              <div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[#6B7280]">
                  Issue date
                </p>
                <p className="text-xs text-[#111827] mt-0.5 tabular-nums">
                  {formatShortDate(invoice.issueDate)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[#6B7280]">
                  Due date
                </p>
                <p className="text-xs text-[#111827] mt-0.5 tabular-nums">
                  {formatShortDate(invoice.dueDate)}
                </p>
              </div>
              {invoice.poNumber && (
                <div>
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-[#6B7280]">
                    PO / Ref
                  </p>
                  <p className="text-xs text-[#111827] font-mono mt-0.5 tabular-nums">
                    {invoice.poNumber}
                  </p>
                </div>
              )}
              <div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-[#6B7280]">
                  Amount due
                </p>
                <p
                  className="text-sm font-semibold font-mono mt-0.5 tabular-nums"
                  style={{ color: accent }}
                >
                  {formatCurrency(totals.total, invoice.currency)}
                </p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mt-8">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#F6F7F9] border-b border-[#E2E5EA]">
                  <th className="py-2.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#4B5563] w-[52%]">
                    Description
                  </th>
                  <th className="py-2.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#4B5563] text-right w-[14%]">
                    Qty
                  </th>
                  <th className="py-2.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#4B5563] text-right w-[16%]">
                    Rate
                  </th>
                  <th className="py-2.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#4B5563] text-right w-[18%]">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 px-3 text-center text-xs text-[#9CA3AF]">
                      Add a line item to populate this invoice.
                    </td>
                  </tr>
                ) : (
                  invoice.items.map((item) => {
                    const lineAmount = roundMoney(
                      (Number.isFinite(item.quantity) ? item.quantity : 0) *
                        (Number.isFinite(item.rate) ? item.rate : 0),
                      decimals
                    );
                    return (
                      <tr key={item.id} className="border-b border-[#EEF0F3] align-top">
                        <td className="py-3.5 px-3">
                          <div className="text-[13px] font-medium text-[#111827] leading-snug">
                            {item.description || 'Untitled line item'}
                          </div>
                          {item.details && (
                            <div className="text-[11.5px] text-[#6B7280] mt-1 leading-relaxed whitespace-pre-line">
                              {item.details}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono text-xs text-[#374151] tabular-nums whitespace-nowrap">
                          {item.quantity}
                          {item.unit ? ` ${item.unit}` : ''}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono text-xs text-[#374151] tabular-nums whitespace-nowrap">
                          {formatCurrency(item.rate || 0, invoice.currency)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs font-medium text-[#111827] tabular-nums whitespace-nowrap">
                          {formatCurrency(lineAmount, invoice.currency)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-[270px] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#111827]">
                  {formatCurrency(totals.subtotal, invoice.currency)}
                </span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span className="truncate pr-3">{discountCaption}</span>
                  <span className="font-mono tabular-nums text-[#B45309] shrink-0">
                    -{formatCurrency(totals.discountAmount, invoice.currency)}
                  </span>
                </div>
              )}

              {invoice.taxRate > 0 && (
                <div className="flex items-center justify-between text-[#4B5563]">
                  <span>
                    {invoice.taxLabel || 'Tax'} ({invoice.taxRate}%)
                  </span>
                  <span className="font-mono tabular-nums text-[#111827]">
                    {formatCurrency(totals.taxAmount, invoice.currency)}
                  </span>
                </div>
              )}

              <div
                className="flex items-center justify-between pt-3 mt-2 border-t-2"
                style={{ borderColor: accent }}
              >
                <span className="text-sm font-semibold text-[#111827]">Total due</span>
                <span
                  className="text-base font-bold font-mono tabular-nums"
                  style={{ color: accent }}
                >
                  {formatCurrency(totals.total, invoice.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Details & Notes */}
          {(invoice.bankDetails || invoice.notes) && (
            <div className="mt-12 pt-6 border-t border-[#E2E5EA] grid grid-cols-1 sm:grid-cols-2 gap-8">
              {invoice.bankDetails && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Payment details
                  </p>
                  <p className="text-xs text-[#374151] whitespace-pre-line leading-relaxed">
                    {invoice.bankDetails}
                  </p>
                </div>
              )}
              {invoice.notes && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Notes
                  </p>
                  <p className="text-xs text-[#374151] whitespace-pre-line leading-relaxed">
                    {invoice.notes}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quiet Sheet Footer */}
      <footer className="px-10 sm:px-12 py-5 border-t border-[#F3F4F6] flex items-center justify-between text-[11px] text-[#9CA3AF]">
        <span className="font-mono tabular-nums">
          {invoice.invoiceNumber || 'Invoice'}
          {invoice.fromName ? ` · ${invoice.fromName}` : ''}
        </span>
        <span className="tabular-nums">Issued {formatShortDate(invoice.issueDate)}</span>
      </footer>
    </article>
  );
}
