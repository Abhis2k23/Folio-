import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CurrencyCode,
  formatCurrency,
  formatShortDate,
  InvoiceRecord,
  InvoiceStatus,
  isInvoiceOverdue,
} from '../types/invoice';

interface InvoiceTrackerProps {
  invoices: InvoiceRecord[];
  isLoading: boolean;
  isSignedIn: boolean;
  isDemoMode: boolean;
  isSeeding: boolean;
  seedProgress: string | null;
  onSignIn: () => void;
  onNewInvoice: () => void;
  onEditInvoice: (invoice: InvoiceRecord) => void;
  onDuplicateInvoice: (invoice: InvoiceRecord) => void;
  onDownloadPdf: (invoice: InvoiceRecord) => void;
  onStatusChange: (invoice: InvoiceRecord, status: InvoiceStatus) => void;
  onDeleteInvoice: (invoice: InvoiceRecord) => void;
  onSeedSamples: () => void;
}

type StatusFilter = 'all' | InvoiceStatus;
type SortKey = 'newest' | 'due' | 'amount' | 'client';

const PAGE_SIZE = 20;

function formatCurrencyTotals(items: InvoiceRecord[]): { primary: string; mixedNote: string | null } {
  if (items.length === 0) return { primary: '$0.00', mixedNote: null };
  const sums = new Map<CurrencyCode, number>();
  for (const inv of items) {
    sums.set(inv.currency, (sums.get(inv.currency) ?? 0) + (inv.total || 0));
  }
  const entries = Array.from(sums.entries()).sort((a, b) => b[1] - a[1]);
  const [topCurrency, topTotal] = entries[0];
  const primary = formatCurrency(topTotal, topCurrency);
  if (entries.length === 1) return { primary, mixedNote: null };
  const others = entries
    .slice(1)
    .map(([c, v]) => formatCurrency(v, c))
    .join(' + ');
  return { primary, mixedNote: `+ ${others}` };
}

export function InvoiceTracker({
  invoices,
  isLoading,
  isSignedIn,
  isDemoMode,
  isSeeding,
  seedProgress,
  onSignIn,
  onNewInvoice,
  onEditInvoice,
  onDuplicateInvoice,
  onDownloadPdf,
  onStatusChange,
  onDeleteInvoice,
  onSeedSamples,
}: InvoiceTrackerProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      all: invoices.length,
      draft: invoices.filter((i) => i.status === 'draft').length,
      sent: invoices.filter((i) => i.status === 'sent').length,
      paid: invoices.filter((i) => i.status === 'paid').length,
    };
  }, [invoices]);

  const paidSummary = useMemo(
    () => formatCurrencyTotals(invoices.filter((i) => i.status === 'paid')),
    [invoices]
  );
  const sentSummary = useMemo(
    () => formatCurrencyTotals(invoices.filter((i) => i.status === 'sent')),
    [invoices]
  );
  const draftSummary = useMemo(
    () => formatCurrencyTotals(invoices.filter((i) => i.status === 'draft')),
    [invoices]
  );
  const overdueCount = useMemo(
    () => invoices.filter((i) => isInvoiceOverdue(i)).length,
    [invoices]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.clientCompany.toLowerCase().includes(q) ||
        inv.clientEmail.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'due') return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === 'amount') return (b.total || 0) - (a.total || 0);
      if (sortBy === 'client') return a.clientName.localeCompare(b.clientName);
      return b.issueDate.localeCompare(a.issueDate) || b.invoiceNumber.localeCompare(a.invoiceNumber);
    });
    return sorted;
  }, [invoices, statusFilter, searchQuery, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedInvoices = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  if (!isSignedIn && !isDemoMode) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E5EA] mx-auto mb-5 flex items-center justify-center text-[#0F3D3E]">
          <FileText className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827] mb-2">
          Track every invoice in one place
        </h1>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed mb-7">
          Sign in with your Google account to save invoices across devices, or preview the tracker right now with 100 sample invoices.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 text-sm font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            disabled={isSeeding}
            onClick={onSeedSamples}
            className="px-5 py-2.5 text-sm font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            Load 100 sample invoices
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Demo Banner when browsing 100 sample invoices signed out */}
      {!isSignedIn && isDemoMode && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white border border-[#E2E5EA] rounded-lg">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#111827]">
              Viewing 100 sample invoices in preview mode
            </p>
            <p className="text-xs text-[#4B5563] mt-0.5">
              Filter, sort, edit, and export PDFs freely. Sign in with Google to save your own invoices to the cloud.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
          >
            Sign in with Google
          </button>
        </div>
      )}

      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">Invoices</h1>
          <p className="text-xs text-[#6B7280] mt-1 tabular-nums">
            {counts.all} total · {counts.draft} draft · {counts.sent} sent · {counts.paid} paid
            {overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {isSignedIn && invoices.length < 100 && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={onSeedSamples}
              className="px-3.5 py-2 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              {isSeeding
                ? seedProgress || 'Loading samples...'
                : 'Load 100 sample invoices'}
            </button>
          )}
          <button
            type="button"
            onClick={onNewInvoice}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            New invoice
          </button>
        </div>
      </div>

      {/* Flat KPI Strip separated by hairline dividers */}
      <div className="bg-white border border-[#E2E5EA] rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5EA]">
        <div className="p-5">
          <p className="text-xs text-[#6B7280]">Collected (Paid)</p>
          <p className="text-xl font-semibold font-mono text-[#15803D] tabular-nums mt-1">
            {paidSummary.primary}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
            {paidSummary.mixedNote || `${counts.paid} paid ${counts.paid === 1 ? 'invoice' : 'invoices'}`}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6B7280]">Outstanding (Sent)</p>
          <p className="text-xl font-semibold font-mono text-[#B45309] tabular-nums mt-1">
            {sentSummary.primary}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
            {sentSummary.mixedNote ||
              `${counts.sent} awaiting payment${overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}`}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6B7280]">Drafts</p>
          <p className="text-xl font-semibold font-mono text-[#111827] tabular-nums mt-1">
            {draftSummary.primary}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
            {draftSummary.mixedNote || `${counts.draft} unsent ${counts.draft === 1 ? 'draft' : 'drafts'}`}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#6B7280]">Overdue</p>
          <p className="text-xl font-semibold font-mono text-[#111827] tabular-nums mt-1">
            {overdueCount}
          </p>
          <p className="text-[11px] text-[#6B7280] mt-0.5">
            {overdueCount === 0 ? 'All sent invoices on track' : 'Past due date'}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-[#E8EBEF] rounded-lg gap-1 self-start overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All', count: counts.all },
              { id: 'draft', label: 'Draft', count: counts.draft },
              { id: 'sent', label: 'Sent', count: counts.sent },
              { id: 'paid', label: 'Paid', count: counts.paid },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab.id
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search number or client..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F3D3E]"
            />
          </div>

          <select
            aria-label="Sort invoices"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="px-2.5 py-1.5 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#374151] focus:outline-none focus:border-[#0F3D3E]"
          >
            <option value="newest">Newest first</option>
            <option value="due">Due date</option>
            <option value="amount">Highest amount</option>
            <option value="client">Client A–Z</option>
          </select>
        </div>
      </div>

      {/* Dense Invoice Ledger Table */}
      <div className="bg-white border border-[#E2E5EA] rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="divide-y divide-[#EEF0F3]">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-5 py-4 flex items-center justify-between gap-4 animate-pulse">
                <div className="h-4 w-24 bg-[#EEF0F3] rounded" />
                <div className="h-4 w-44 bg-[#EEF0F3] rounded" />
                <div className="h-4 w-20 bg-[#EEF0F3] rounded" />
                <div className="h-4 w-20 bg-[#EEF0F3] rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-sm font-medium text-[#111827] mb-1">
              {invoices.length === 0 ? 'No invoices saved yet' : 'No matching invoices'}
            </p>
            <p className="text-xs text-[#6B7280] max-w-sm mx-auto mb-6">
              {invoices.length === 0
                ? 'Create your first invoice in the editor or load 100 sample invoices to explore the tracker.'
                : 'Try adjusting your status filter or search query.'}
            </p>
            {invoices.length === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onNewInvoice}
                  className="px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors"
                >
                  Create first invoice
                </button>
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={onSeedSamples}
                  className="px-4 py-2 text-xs font-medium bg-white border border-[#CBD2DC] text-[#111827] rounded-md hover:bg-[#F4F5F7] disabled:opacity-50 transition-colors tabular-nums"
                >
                  {isSeeding
                    ? seedProgress || 'Loading samples...'
                    : 'Load 100 sample invoices'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E2E5EA] text-[11px] font-semibold text-[#4B5563]">
                    <th className="py-3 px-4 whitespace-nowrap">Invoice</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4 whitespace-nowrap">Issued</th>
                    <th className="py-3 px-4 whitespace-nowrap">Due</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F3] text-sm">
                  {pagedInvoices.map((inv) => {
                    const overdue = isInvoiceOverdue(inv);
                    return (
                      <tr key={inv.id} className="hover:bg-[#FAFAFB] transition-colors">
                        <td className="py-3 px-4 font-mono text-xs font-medium text-[#111827] tabular-nums whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onEditInvoice(inv)}
                            className="hover:text-[#0F3D3E] hover:underline"
                          >
                            {inv.invoiceNumber}
                          </button>
                        </td>
                        <td className="py-3 px-4 min-w-[180px]">
                          <div className="text-sm font-medium text-[#111827] leading-tight">
                            {inv.clientName}
                          </div>
                          {inv.clientCompany && (
                            <div className="text-xs text-[#6B7280] mt-0.5 leading-tight">
                              {inv.clientCompany}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#4B5563] tabular-nums whitespace-nowrap">
                          {formatShortDate(inv.issueDate)}
                        </td>
                        <td className="py-3 px-4 text-xs tabular-nums whitespace-nowrap">
                          <span className={overdue ? 'text-[#B91C1C] font-medium' : 'text-[#4B5563]'}>
                            {formatShortDate(inv.dueDate)}
                          </span>
                          {overdue && (
                            <span className="block text-[10px] text-[#B91C1C]">Overdue</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {inv.status === 'paid' ? (
                            <span className="text-xs font-semibold text-[#15803D]">Paid</span>
                          ) : (
                            <select
                              aria-label={`Change status for ${inv.invoiceNumber}`}
                              value={inv.status}
                              onChange={(e) =>
                                onStatusChange(inv, e.target.value as InvoiceStatus)
                              }
                              className={`text-xs font-semibold bg-transparent border border-transparent hover:border-[#D1D5DB] rounded px-1.5 py-1 focus:outline-none focus:border-[#0F3D3E] cursor-pointer ${
                                inv.status === 'sent' ? 'text-[#B45309]' : 'text-[#475569]'
                              }`}
                            >
                              <option value="draft" className="text-[#475569]">
                                Draft
                              </option>
                              <option value="sent" className="text-[#B45309]">
                                Sent
                              </option>
                              <option value="paid" className="text-[#15803D]">
                                Paid
                              </option>
                            </select>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                          {formatCurrency(inv.total, inv.currency)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {confirmDeleteId === inv.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteInvoice(inv);
                                }}
                                className="px-2 py-1 text-xs font-medium bg-[#DC2626] text-white rounded hover:bg-[#B91C1C]"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-[#4B5563] hover:text-[#111827]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Edit invoice"
                                aria-label={`Edit ${inv.invoiceNumber}`}
                                onClick={() => onEditInvoice(inv)}
                                className="p-1.5 text-[#4B5563] hover:text-[#0F3D3E] hover:bg-[#F4F5F7] rounded"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Download PDF"
                                aria-label={`Download PDF for ${inv.invoiceNumber}`}
                                onClick={() => onDownloadPdf(inv)}
                                className="p-1.5 text-[#4B5563] hover:text-[#0F3D3E] hover:bg-[#F4F5F7] rounded"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Duplicate as draft"
                                aria-label={`Duplicate ${inv.invoiceNumber}`}
                                onClick={() => onDuplicateInvoice(inv)}
                                className="p-1.5 text-[#4B5563] hover:text-[#0F3D3E] hover:bg-[#F4F5F7] rounded"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete invoice"
                                aria-label={`Delete ${inv.invoiceNumber}`}
                                onClick={() => setConfirmDeleteId(inv.id)}
                                className="p-1.5 text-[#4B5563] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filtered.length > PAGE_SIZE && (
              <div className="px-4 py-3 bg-[#F9FAFB] border-t border-[#E2E5EA] flex items-center justify-between gap-4 text-xs text-[#4B5563]">
                <span className="tabular-nums">
                  Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} of{' '}
                  {filtered.length}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#D1D5DB] rounded-md text-[#111827] hover:bg-[#F4F5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <span className="font-mono tabular-nums px-1">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-[#D1D5DB] rounded-md text-[#111827] hover:bg-[#F4F5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
