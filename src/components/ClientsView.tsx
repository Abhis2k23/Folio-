import { useMemo, useState } from 'react';
import { Edit3, FilePlus, Plus, Search, Trash2, Users } from 'lucide-react';
import { ClientRecord, formatCurrency, InvoiceRecord, SCHEMA_LIMITS } from '../types/invoice';

interface ClientsViewProps {
  clients: ClientRecord[];
  invoices: InvoiceRecord[];
  isSignedIn: boolean;
  isDemoMode?: boolean;
  onSignIn: () => void;
  onSaveClient: (
    clientId: string | null,
    input: Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteClient: (clientId: string) => Promise<void>;
  onNewInvoiceForClient: (client: ClientRecord) => void;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/10';

const emptyForm = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
  taxId: '',
};

export function ClientsView({
  clients,
  invoices,
  isSignedIn,
  isDemoMode = false,
  onSignIn,
  onSaveClient,
  onDeleteClient,
  onNewInvoiceForClient,
}: ClientsViewProps) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statsByClient = useMemo(() => {
    const map = new Map<string, { count: number; paid: number; currency: InvoiceRecord['currency'] }>();
    for (const inv of invoices) {
      const key = inv.clientId || inv.clientName.toLowerCase();
      const prev = map.get(key) ?? { count: 0, paid: 0, currency: inv.currency };
      map.set(key, {
        count: prev.count + 1,
        paid: inv.status === 'paid' && inv.currency === prev.currency ? prev.paid + inv.total : prev.paid,
        currency: prev.currency,
      });
    }
    return map;
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (client: ClientRecord) => {
    setEditingId(client.id);
    setForm({
      name: client.name,
      company: client.company,
      email: client.email,
      phone: client.phone,
      address: client.address,
      taxId: client.taxId,
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Client name is required.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onSaveClient(editingId, form);
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch {
      setError('Could not save client. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isSignedIn && !isDemoMode) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E5EA] mx-auto mb-5 flex items-center justify-center text-[#0F3D3E]">
          <Users className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827] mb-2">
          Save clients for faster billing
        </h1>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed mb-7">
          Sign in with Google to maintain a reusable directory of client contacts, billing addresses, and tax IDs.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="px-5 py-2.5 text-sm font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">Clients</h1>
          <p className="text-xs text-[#6B7280] mt-1">
            {clients.length} saved {clients.length === 1 ? 'client' : 'clients'}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add client
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E2E5EA] rounded-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111827]">
              {editingId ? 'Edit client' : 'New client'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs text-[#6B7280] hover:text-[#111827]"
            >
              Cancel
            </button>
          </div>
          {error && <p className="text-xs text-[#B91C1C] font-medium">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Name</label>
              <input
                type="text"
                maxLength={SCHEMA_LIMITS.nameMax}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
                placeholder="Elena Rostova"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Company</label>
              <input
                type="text"
                maxLength={SCHEMA_LIMITS.nameMax}
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={inputCls}
                placeholder="Brightline Labs Inc."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Email</label>
              <input
                type="email"
                maxLength={SCHEMA_LIMITS.emailMax}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
                placeholder="billing@company.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Phone</label>
              <input
                type="tel"
                maxLength={SCHEMA_LIMITS.phoneMax}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Address</label>
              <textarea
                rows={2}
                maxLength={SCHEMA_LIMITS.addressMax}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={`${inputCls} resize-none`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4B5563] mb-1">Tax / VAT ID</label>
              <input
                type="text"
                maxLength={SCHEMA_LIMITS.taxIdMax}
                value={form.taxId}
                onChange={(e) => setForm({ ...form, taxId: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : editingId ? 'Save changes' : 'Save client'}
            </button>
          </div>
        </form>
      )}

      {clients.length > 0 && (
        <div className="relative max-w-xs">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F3D3E]"
          />
        </div>
      )}

      <div className="bg-white border border-[#E2E5EA] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-sm font-medium text-[#111827] mb-1">
              {clients.length === 0 ? 'No saved clients yet' : 'No matching clients'}
            </p>
            <p className="text-xs text-[#6B7280] mb-5">
              Save clients here or directly from the invoice editor for quick autofill.
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="px-4 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C]"
              >
                Add first client
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#EEF0F3]">
            {filtered.map((client) => {
              const stat =
                statsByClient.get(client.id) ||
                statsByClient.get(client.name.toLowerCase()) ||
                null;
              return (
                <div
                  key={client.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFAFB] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111827]">
                      {client.name}
                      {client.company && (
                        <span className="font-normal text-[#6B7280]"> · {client.company}</span>
                      )}
                    </div>
                    <div className="text-xs text-[#6B7280] mt-0.5 truncate">
                      {[client.email, client.phone].filter(Boolean).join(' · ') || 'No contact info'}
                    </div>
                    {stat && (
                      <div className="text-xs text-[#4B5563] mt-1 font-mono tabular-nums">
                        {stat.count} {stat.count === 1 ? 'invoice' : 'invoices'} ·{' '}
                        {formatCurrency(stat.paid, stat.currency)} paid
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNewInvoiceForClient(client)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F3D3E] border border-[#0F3D3E]/30 rounded-md hover:bg-[#0F3D3E]/5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FilePlus className="w-3.5 h-3.5" />
                      New invoice
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${client.name}`}
                      onClick={() => openEdit(client)}
                      className="p-1.5 text-[#4B5563] hover:text-[#111827] hover:bg-[#F4F5F7] rounded"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${client.name}`}
                      onClick={() => onDeleteClient(client.id)}
                      className="p-1.5 text-[#4B5563] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
