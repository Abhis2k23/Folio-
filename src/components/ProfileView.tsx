import { useEffect, useState } from 'react';
import { Building2, Check } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  BusinessProfile,
  CURRENCIES,
  CurrencyCode,
  PAYMENT_TERMS_OPTIONS,
  PaymentTerms,
  SCHEMA_LIMITS,
  TemplateStyle,
} from '../types/invoice';

interface ProfileViewProps {
  profile: BusinessProfile;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSaveProfile: (input: Omit<BusinessProfile, 'ownerId' | 'updatedAt'>) => Promise<void>;
}

const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-md text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/10';

export function ProfileView({ profile, isSignedIn, onSignIn, onSaveProfile }: ProfileViewProps) {
  const [form, setForm] = useState({
    businessName: profile.businessName,
    contactName: profile.contactName,
    email: profile.email,
    phone: profile.phone,
    address: profile.address,
    taxId: profile.taxId,
    defaultCurrency: profile.defaultCurrency,
    defaultTaxLabel: profile.defaultTaxLabel,
    defaultTaxRate: profile.defaultTaxRate,
    defaultPaymentTerms: profile.defaultPaymentTerms,
    defaultNotes: profile.defaultNotes,
    bankDetails: profile.bankDetails,
    accentColor: profile.accentColor,
    templateStyle: profile.templateStyle,
  });
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setForm({
      businessName: profile.businessName,
      contactName: profile.contactName,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      taxId: profile.taxId,
      defaultCurrency: profile.defaultCurrency,
      defaultTaxLabel: profile.defaultTaxLabel,
      defaultTaxRate: profile.defaultTaxRate,
      defaultPaymentTerms: profile.defaultPaymentTerms,
      defaultNotes: profile.defaultNotes,
      bankDetails: profile.bankDetails,
      accentColor: profile.accentColor,
      templateStyle: profile.templateStyle,
    });
  }, [profile]);

  if (!isSignedIn) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E5EA] mx-auto mb-5 flex items-center justify-center text-[#0F3D3E]">
          <Building2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827] mb-2">
          Save your business defaults
        </h1>
        <p className="text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed mb-7">
          Sign in with Google to store your business name, tax ID, payment instructions, currency, and brand accent across every new invoice.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile(form);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#111827]">Business profile</h1>
        <p className="text-xs text-[#6B7280] mt-1">
          These details automatically pre-fill whenever you start a new invoice.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2E5EA] rounded-lg p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Business name</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.nameMax}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Your name</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.nameMax}
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Billing email</label>
            <input
              type="email"
              maxLength={SCHEMA_LIMITS.emailMax}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Phone</label>
            <input
              type="tel"
              maxLength={SCHEMA_LIMITS.phoneMax}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Business address</label>
            <textarea
              rows={2}
              maxLength={SCHEMA_LIMITS.addressMax}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={`${inputCls} resize-none`}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
              Tax / VAT / EIN / GSTIN
            </label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.taxIdMax}
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <hr className="border-[#EEF0F3]" />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Currency</label>
            <select
              value={form.defaultCurrency}
              onChange={(e) =>
                setForm({ ...form, defaultCurrency: e.target.value as CurrencyCode })
              }
              className={inputCls}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Tax label</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.taxLabelMax}
              value={form.defaultTaxLabel}
              onChange={(e) => setForm({ ...form, defaultTaxLabel: e.target.value })}
              className={inputCls}
              placeholder="Tax"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Tax rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={form.defaultTaxRate}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultTaxRate: e.target.value === '' ? 0 : parseFloat(e.target.value),
                })
              }
              className={`${inputCls} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Terms</label>
            <select
              value={form.defaultPaymentTerms}
              onChange={(e) =>
                setForm({ ...form, defaultPaymentTerms: e.target.value as PaymentTerms })
              }
              className={inputCls}
            >
              {PAYMENT_TERMS_OPTIONS.filter((o) => o.value !== 'custom').map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
              Default template
            </label>
            <div className="inline-flex p-1 bg-[#F4F5F7] rounded-lg gap-1">
              {(['editorial', 'minimal', 'modern'] as TemplateStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setForm({ ...form, templateStyle: style })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                    form.templateStyle === style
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
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Accent color</label>
            <div className="flex items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.name}
                  onClick={() => setForm({ ...form, accentColor: swatch.hex })}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    form.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                      ? 'border-[#111827] scale-110'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
            Default payment details
          </label>
          <textarea
            rows={3}
            maxLength={SCHEMA_LIMITS.bankDetailsMax}
            value={form.bankDetails}
            onChange={(e) => setForm({ ...form, bankDetails: e.target.value })}
            className={`${inputCls} text-xs resize-none`}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B5563] mb-1.5">Default notes</label>
          <textarea
            rows={2}
            maxLength={SCHEMA_LIMITS.notesMax}
            value={form.defaultNotes}
            onChange={(e) => setForm({ ...form, defaultNotes: e.target.value })}
            className={`${inputCls} text-xs resize-none`}
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#EEF0F3]">
          <div className="text-xs text-[#15803D] font-medium h-5 flex items-center gap-1.5">
            {savedBanner && (
              <>
                <Check className="w-4 h-4" />
                Defaults saved
              </>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-medium bg-[#0F3D3E] text-white rounded-md hover:bg-[#0A2B2C] disabled:opacity-50 transition-colors"
          >
            {saving ? 'Saving...' : 'Save defaults'}
          </button>
        </div>
      </form>
    </div>
  );
}
