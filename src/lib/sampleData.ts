import {
  ACCENT_SWATCHES,
  BusinessProfile,
  computeDueDate,
  createClientSideId,
  CurrencyCode,
  getTodayIso,
  InvoiceDraft,
  InvoiceLineItem,
  InvoiceStatus,
  PaymentTerms,
  TemplateStyle,
} from '../types/invoice';

export function createDefaultProfile(ownerId = '', email = '', displayName = ''): BusinessProfile {
  return {
    ownerId,
    businessName: displayName ? `${displayName} Studio` : 'Northwind Design Studio',
    contactName: displayName || '',
    email: email || 'billing@northwind.studio',
    phone: '',
    address: '410 Market Street, Suite 320\nSan Francisco, CA 94105',
    taxId: '',
    defaultCurrency: 'USD',
    defaultTaxLabel: 'Tax',
    defaultTaxRate: 8.5,
    defaultPaymentTerms: 'net15',
    defaultNotes: 'Thank you for your business. Please reference the invoice number with your payment.',
    bankDetails:
      'ACH / Wire Transfer\nAccount Name: Northwind Design Studio\nRouting: 021000021 · Account: 4820194821',
    accentColor: '#0F3D3E',
    templateStyle: 'editorial',
  };
}

export function createBlankDraft(
  profile: BusinessProfile | null,
  invoiceNumber: string
): InvoiceDraft {
  const issueDate = getTodayIso();
  const terms = profile?.defaultPaymentTerms ?? 'net15';
  const dueDate = computeDueDate(issueDate, terms);
  return {
    id: null,
    persistedStatus: null,
    invoiceNumber,
    status: 'draft',
    issueDate,
    dueDate,
    paymentTerms: terms,
    poNumber: '',
    currency: profile?.defaultCurrency ?? 'USD',
    fromName: profile?.businessName ?? '',
    fromContact: profile?.contactName ?? '',
    fromEmail: profile?.email ?? '',
    fromPhone: profile?.phone ?? '',
    fromAddress: profile?.address ?? '',
    fromTaxId: profile?.taxId ?? '',
    clientId: '',
    clientName: '',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientTaxId: '',
    items: [
      {
        id: createClientSideId('item'),
        description: '',
        details: '',
        quantity: 1,
        unit: 'hrs',
        rate: 0,
      },
    ],
    discountType: 'percent',
    discountValue: 0,
    discountLabel: '',
    taxLabel: profile?.defaultTaxLabel ?? 'Tax',
    taxRate: profile?.defaultTaxRate ?? 0,
    taxAfterDiscount: true,
    notes: profile?.defaultNotes ?? '',
    bankDetails: profile?.bankDetails ?? '',
    templateStyle: profile?.templateStyle ?? 'editorial',
    accentColor: profile?.accentColor ?? '#0F3D3E',
    showStatusStamp: true,
  };
}

export function createStarterPreviewDraft(): InvoiceDraft {
  const issueDate = getTodayIso();
  const dueDate = computeDueDate(issueDate, 'net15');
  return {
    id: null,
    persistedStatus: null,
    invoiceNumber: `INV-${new Date().getFullYear()}-001`,
    status: 'draft',
    issueDate,
    dueDate,
    paymentTerms: 'net15',
    poNumber: 'PO-2048',
    currency: 'USD',
    fromName: 'Maya Patel Design',
    fromContact: 'Maya Patel',
    fromEmail: 'maya@mayapatel.design',
    fromPhone: '+1 (415) 555-0194',
    fromAddress: '410 Market Street, Suite 320\nSan Francisco, CA 94105',
    fromTaxId: 'EIN 84-2190441',
    clientId: '',
    clientName: 'Elena Rostova',
    clientCompany: 'Brightline Labs Inc.',
    clientEmail: 'accounts@brightlinelabs.com',
    clientPhone: '+1 (212) 555-0148',
    clientAddress: '88 Crosby Street, Floor 4\nNew York, NY 10012',
    clientTaxId: '',
    items: [
      {
        id: createClientSideId('item'),
        description: 'Product Design System Architecture',
        details: 'Component library tokens, typography scale, and responsive Figma specs.',
        quantity: 24,
        unit: 'hrs',
        rate: 145,
      },
      {
        id: createClientSideId('item'),
        description: 'Interactive Checkout Prototype',
        details: 'User flow validation, edge-state screens, and developer handoff notes.',
        quantity: 12,
        unit: 'hrs',
        rate: 145,
      },
      {
        id: createClientSideId('item'),
        description: 'Design QA & Launch Review',
        details: 'Cross-browser visual polish across desktop and mobile breakpoints.',
        quantity: 1,
        unit: 'flat',
        rate: 650,
      },
    ],
    discountType: 'percent',
    discountValue: 5,
    discountLabel: 'Returning client (5%)',
    taxLabel: 'Tax',
    taxRate: 8.5,
    taxAfterDiscount: true,
    notes: 'Thank you for partnering with me on the Q4 launch. Reach out anytime with billing questions.',
    bankDetails:
      'ACH Transfer · First Republic Bank\nRouting: 021000021 · Account: 4820194821\nPayable to: Maya Patel Design',
    templateStyle: 'editorial',
    accentColor: '#0F3D3E',
    showStatusStamp: true,
  };
}

export interface SampleClientTemplate {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
}

export interface SampleSeedInvoice {
  draft: InvoiceDraft;
  clientIndex: number;
  client: SampleClientTemplate;
}

export const SAMPLE_CLIENTS: SampleClientTemplate[] = [
  { name: 'Elena Rostova', company: 'Brightline Labs Inc.', email: 'accounts@brightlinelabs.com', phone: '+1 (212) 555-0148', address: '88 Crosby Street, Floor 4\nNew York, NY 10012', taxId: 'EIN 13-4829104' },
  { name: 'Marcus Vance', company: 'Harborview Logistics', email: 'finance@harborview.co', phone: '+1 (312) 555-0182', address: '215 W Kinzie St\nChicago, IL 60654', taxId: 'EIN 36-4910224' },
  { name: 'Sora Takahashi', company: 'Koto Architectural Goods', email: 'sora@kotogoods.com', phone: '+1 (206) 555-0129', address: '1420 First Ave\nSeattle, WA 98101', taxId: '' },
  { name: 'Devon Brooks', company: 'Fieldwork Health', email: 'ap@fieldworkhealth.io', phone: '+1 (617) 555-0174', address: '125 High Street, Suite 1400\nBoston, MA 02110', taxId: 'EIN 04-3819204' },
  { name: 'Priya Nair', company: 'Solstice Payments', email: 'billing@solsticepay.com', phone: '+1 (415) 555-0166', address: '548 Market St\nSan Francisco, CA 94104', taxId: 'EIN 94-2093812' },
  { name: 'Henrik Lindholm', company: 'Fjord Audio Systems', email: 'invoices@fjordaudio.eu', phone: '+46 8 555 0142', address: 'Sveavägen 44\n111 34 Stockholm, Sweden', taxId: 'SE559102938401' },
  { name: 'Camille Laurent', company: 'Maison Verre Press', email: 'camille@maisonverre.fr', phone: '+33 1 55 50 18 22', address: '18 Rue de Turenne\n75004 Paris, France', taxId: 'FR84492019384' },
  { name: 'Jordan Alvarez', company: 'Redwood Climate Corp', email: 'finance@redwoodclimate.com', phone: '+1 (510) 555-0133', address: '1999 Harrison St\nOakland, CA 94612', taxId: 'EIN 82-9102847' },
  { name: 'Hannah Cho', company: 'Marrow Culinary Studio', email: 'hannah@marrowstudio.co', phone: '+1 (323) 555-0190', address: '712 Mateo St\nLos Angeles, CA 90021', taxId: '' },
  { name: 'Oliver Grant', company: 'Thames & Co. Legal', email: 'accounts@thameslegal.co.uk', phone: '+44 20 7946 0183', address: '22 Chancery Lane\nLondon WC2A 1PL, UK', taxId: 'GB 849 2019 38' },
  { name: 'Nadia Okafor', company: 'Kestrel Mobility', email: 'ap@kestrelmobility.com', phone: '+1 (512) 555-0155', address: '600 Congress Ave\nAustin, TX 78701', taxId: 'EIN 74-2910483' },
  { name: 'Liam Murphy', company: 'Cloverleaf Analytics', email: 'billing@cloverleaf.ai', phone: '+1 (303) 555-0118', address: '1700 Lincoln St\nDenver, CO 80203', taxId: '' },
  { name: 'Ananya Verma', company: 'Verma & Partners', email: 'accounts@vermapartners.in', phone: '+91 80 4123 0198', address: '12th Main, Indiranagar\nBengaluru 560038, India', taxId: 'GSTIN 29AABCV1234F1Z5' },
  { name: 'Lucas Weber', company: 'Alpen Robotics GmbH', email: 'buchhaltung@alpenrobotics.de', phone: '+49 89 555 0171', address: 'Maximilianstraße 35\n80539 Munich, Germany', taxId: 'DE293847102' },
  { name: 'Zoe Mercer', company: 'Daylight Publishing', email: 'zoe@daylightpub.com', phone: '+1 (503) 555-0141', address: '921 SW Washington St\nPortland, OR 97205', taxId: '' },
  { name: 'Daniel Kim', company: 'Aperture Cloud', email: 'finance@aperturecloud.dev', phone: '+1 (408) 555-0162', address: '280 N First St\nSan Jose, CA 95113', taxId: 'EIN 77-3910284' },
  { name: 'Sofia Rossi', company: 'Officina Ceramic', email: 'sofia@officinaceramic.it', phone: '+39 02 5550 1829', address: 'Via Brera 28\n20121 Milano, Italy', taxId: 'IT09482710963' },
  { name: 'Ethan Cole', company: 'Ridgeway Outdoors', email: 'ap@ridgewaygear.com', phone: '+1 (801) 555-0126', address: '111 S Main St\nSalt Lake City, UT 84111', taxId: 'EIN 87-2019384' },
  { name: 'Mei-Ling Zhou', company: 'Harbour Biotech', email: 'treasury@harbourbiotech.sg', phone: '+65 6555 0144', address: '10 Marina Blvd #32-01\nSingapore 018983', taxId: 'UEN 202149102K' },
  { name: 'Noah Bennett', company: 'Signalhorn Media', email: 'payments@signalhorn.co', phone: '+1 (615) 555-0188', address: '401 Commerce St\nNashville, TN 37219', taxId: '' },
];

const SERVICE_CATALOG: { description: string; details: string; unit: string; minRate: number; maxRate: number; minQty: number; maxQty: number }[] = [
  { description: 'Product Design System Architecture', details: 'Component tokens, typography hierarchy, and responsive Figma specs.', unit: 'hrs', minRate: 120, maxRate: 175, minQty: 8, maxQty: 32 },
  { description: 'Frontend React & TypeScript Build', details: 'Accessible interactive components, responsive grid, and state management.', unit: 'hrs', minRate: 115, maxRate: 165, minQty: 10, maxQty: 40 },
  { description: 'Brand Identity & Visual Guidelines', details: 'Wordmark suite, color tokens, typography pairing, and usage deck.', unit: 'project', minRate: 1800, maxRate: 4200, minQty: 1, maxQty: 1 },
  { description: 'UX Audit & Conversion Review', details: 'Heuristic evaluation, funnel friction notes, and prioritized wireframes.', unit: 'hrs', minRate: 130, maxRate: 180, minQty: 6, maxQty: 18 },
  { description: 'API Integration & Data Modeling', details: 'REST endpoints, validation schemas, and error-handling layer.', unit: 'hrs', minRate: 125, maxRate: 170, minQty: 8, maxQty: 26 },
  { description: 'Marketing Landing Page Design', details: 'Desktop and mobile high-fidelity art direction with interactive states.', unit: 'flat', minRate: 1200, maxRate: 2800, minQty: 1, maxQty: 2 },
  { description: 'Technical Documentation & Specs', details: 'Developer handoff guide, component props reference, and QA checklist.', unit: 'hrs', minRate: 95, maxRate: 135, minQty: 4, maxQty: 14 },
  { description: 'Monthly Advisory Retainer', details: 'Weekly design critique, roadmap planning, and async stakeholder reviews.', unit: 'mo', minRate: 1500, maxRate: 3500, minQty: 1, maxQty: 1 },
  { description: 'Motion & Micro-interaction Specs', details: 'Easing curves, hover/active states, and reduced-motion fallbacks.', unit: 'hrs', minRate: 125, maxRate: 160, minQty: 4, maxQty: 12 },
  { description: 'Performance & Accessibility Audit', details: 'WCAG AA contrast pass, keyboard navigation, and bundle optimization.', unit: 'flat', minRate: 750, maxRate: 1600, minQty: 1, maxQty: 1 },
  { description: 'Editorial Copywriting & Messaging', details: 'Hero positioning, product narratives, and microcopy polish.', unit: 'days', minRate: 650, maxRate: 1100, minQty: 1, maxQty: 5 },
  { description: 'Design QA & Launch Support', details: 'Cross-browser visual polish and pre-launch regression verification.', unit: 'hrs', minRate: 100, maxRate: 145, minQty: 4, maxQty: 12 },
  { description: 'Database Migration & Schema Review', details: 'Indexing strategy, security rules review, and data sanitization.', unit: 'hrs', minRate: 135, maxRate: 185, minQty: 6, maxQty: 20 },
  { description: 'Analytics Dashboard Implementation', details: 'KPI cards, sortable ledger tables, filters, and CSV/PDF export.', unit: 'hrs', minRate: 120, maxRate: 170, minQty: 12, maxQty: 30 },
  { description: 'Stakeholder Discovery Workshop', details: 'Facilitated 2-hour alignment session and synthesized findings memo.', unit: 'session', minRate: 550, maxRate: 950, minQty: 1, maxQty: 3 },
];

// Deterministic PRNG so generated sample datasets are realistic and repeatable
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function formatDateOffset(base: Date, daysAgo: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function generateSampleDataset(
  count: number,
  profile: BusinessProfile | null,
  startSequence = 1
): SampleSeedInvoice[] {
  const safeCount = Math.max(1, Math.min(count, 100));
  const rng = createRng(20261224 + startSequence * 31);
  const today = new Date();
  const year = today.getFullYear();

  const fromBase = {
    fromName: profile?.businessName || 'Northwind Design Studio',
    fromContact: profile?.contactName || 'Maya Patel',
    fromEmail: profile?.email || 'billing@northwind.studio',
    fromPhone: profile?.phone || '+1 (415) 555-0194',
    fromAddress: profile?.address || '410 Market Street, Suite 320\nSan Francisco, CA 94105',
    fromTaxId: profile?.taxId || 'EIN 84-2190441',
    notes: profile?.defaultNotes || 'Thank you for your business. Please include the invoice number on your transfer.',
    bankDetails:
      profile?.bankDetails ||
      'ACH / Wire Transfer\nRouting: 021000021 · Account: 4820194821',
  };

  const termsPool: PaymentTerms[] = ['receipt', 'net7', 'net15', 'net30', 'net60'];
  const templates: TemplateStyle[] = ['editorial', 'minimal', 'modern'];
  const taxRates = [0, 0, 5, 7.5, 8, 8.5, 10, 12];
  const discountLabelsPct = ['Returning client', 'Early booking', 'Bundle discount', 'Retainer credit'];
  const discountLabelsFix = ['Project credit', 'Courtesy adjustment', 'Phase 1 deposit'];
  const currency: CurrencyCode = profile?.defaultCurrency || 'USD';

  const results: SampleSeedInvoice[] = [];

  for (let i = 0; i < safeCount; i++) {
    const seq = startSequence + i;
    const invoiceNumber = `INV-${year}-${String(seq).padStart(3, '0')}`;
    const clientIndex = Math.floor(rng() * SAMPLE_CLIENTS.length);
    const client = SAMPLE_CLIENTS[clientIndex];

    // Spread issue dates over the past 210 days, older invoices mostly Paid, recent mix of Sent/Draft
    const daysAgo = Math.round(((safeCount - 1 - i) / Math.max(1, safeCount - 1)) * 205 + rng() * 5);
    const issueDate = formatDateOffset(today, daysAgo);
    const terms = termsPool[Math.floor(rng() * termsPool.length)];
    const dueDate = computeDueDate(issueDate, terms);

    let status: InvoiceStatus;
    const roll = rng();
    if (daysAgo > 55) {
      status = roll < 0.86 ? 'paid' : 'sent';
    } else if (daysAgo > 18) {
      status = roll < 0.56 ? 'paid' : roll < 0.88 ? 'sent' : 'draft';
    } else {
      status = roll < 0.22 ? 'paid' : roll < 0.62 ? 'sent' : 'draft';
    }

    // 1 to 4 unique line items per invoice
    const itemCount = 1 + Math.floor(rng() * 4);
    const usedIndices = new Set<number>();
    const items: InvoiceLineItem[] = [];
    for (let j = 0; j < itemCount; j++) {
      let idx = Math.floor(rng() * SERVICE_CATALOG.length);
      let attempts = 0;
      while (usedIndices.has(idx) && attempts < 10) {
        idx = (idx + 1) % SERVICE_CATALOG.length;
        attempts++;
      }
      usedIndices.add(idx);
      const svc = SERVICE_CATALOG[idx];
      const qty =
        svc.minQty === svc.maxQty
          ? svc.minQty
          : Math.round(svc.minQty + rng() * (svc.maxQty - svc.minQty));
      const rawRate = svc.minRate + rng() * (svc.maxRate - svc.minRate);
      const rate = Math.round(rawRate / 5) * 5;
      items.push({
        id: createClientSideId('item'),
        description: svc.description,
        details: svc.details,
        quantity: qty,
        unit: svc.unit,
        rate,
      });
    }

    // ~38% of invoices carry a discount
    const hasDiscount = rng() < 0.38;
    const discountType = rng() < 0.65 ? 'percent' : 'fixed';
    let discountValue = 0;
    let discountLabel = '';
    if (hasDiscount) {
      if (discountType === 'percent') {
        const pctOptions = [5, 8, 10, 12, 15];
        discountValue = pctOptions[Math.floor(rng() * pctOptions.length)];
        discountLabel = `${discountLabelsPct[Math.floor(rng() * discountLabelsPct.length)]} (${discountValue}%)`;
      } else {
        const fixOptions = [100, 150, 250, 350, 500];
        discountValue = fixOptions[Math.floor(rng() * fixOptions.length)];
        discountLabel = discountLabelsFix[Math.floor(rng() * discountLabelsFix.length)];
      }
    }

    const taxRate = taxRates[Math.floor(rng() * taxRates.length)];
    const templateStyle = templates[i % templates.length];
    const accentColor = profile?.accentColor || ACCENT_SWATCHES[i % ACCENT_SWATCHES.length].hex;
    const poNumber = rng() < 0.55 ? `PO-${1000 + Math.floor(rng() * 8900)}` : '';

    results.push({
      clientIndex,
      client,
      draft: {
        ...fromBase,
        id: null,
        persistedStatus: null,
        invoiceNumber,
        status,
        issueDate,
        dueDate,
        paymentTerms: terms,
        poNumber,
        currency,
        clientId: '',
        clientName: client.name,
        clientCompany: client.company,
        clientEmail: client.email,
        clientPhone: client.phone,
        clientAddress: client.address,
        clientTaxId: client.taxId,
        items,
        discountType,
        discountValue,
        discountLabel,
        taxLabel: profile?.defaultTaxLabel || 'Tax',
        taxRate,
        taxAfterDiscount: true,
        templateStyle,
        accentColor,
        showStatusStamp: true,
      },
    });
  }

  return results;
}

export function getSampleSeedData(profile: BusinessProfile | null): SampleSeedInvoice[] {
  return generateSampleDataset(3, profile, 1);
}
