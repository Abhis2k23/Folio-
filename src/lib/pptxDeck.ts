import PptxGenJS from 'pptxgenjs';

export type SlideLayout =
  | 'cover'
  | 'two-column'
  | 'grid-3'
  | 'steps'
  | 'math'
  | 'lifecycle'
  | 'closing';

export interface SlideCard {
  heading: string;
  body: string;
  accent?: 'teal' | 'slate' | 'amber' | 'green';
}

export interface OverviewSlide {
  number: number;
  kicker: string;
  title: string;
  subtitle: string;
  layout: SlideLayout;
  cards: SlideCard[];
  footnote?: string;
}

export const OVERVIEW_SLIDES: OverviewSlide[] = [
  {
    number: 1,
    kicker: 'Platform Overview',
    title: 'Folio',
    subtitle:
      'A simple, print-ready freelance invoice generator and payment tracker — from first draft to paid receipt.',
    layout: 'cover',
    cards: [
      { heading: 'Create', body: 'Live split-pane editor with instant preview' },
      { heading: 'Export', body: 'Crisp vector PDF download and clean print' },
      { heading: 'Track', body: 'Draft, Sent, and Paid lifecycle with alerts' },
    ],
  },
  {
    number: 2,
    kicker: 'Why Folio',
    title: 'Simple billing without messy spreadsheets',
    subtitle:
      'Freelancers spend too much time formatting documents and chasing unpaid bills. Folio puts creation, styling, and tracking in one focused place.',
    layout: 'two-column',
    cards: [
      {
        heading: 'Before Folio',
        body: 'Manual formulas that break in spreadsheets\nInconsistent PDF layouts across clients\nNo quick view of who still owes money\nRe-typing client addresses on every bill',
        accent: 'slate',
      },
      {
        heading: 'With Folio',
        body: 'Automatic subtotal, discount, and tax math\nConsistent, print-ready A4 invoice sheets\nInstant Draft, Sent, and Paid status tracking\nOne-click client autofill and business defaults',
        accent: 'teal',
      },
    ],
  },
  {
    number: 3,
    kicker: 'At a Glance',
    title: 'Everything you need in five clean views',
    subtitle: 'One top navigation bar keeps every tool a single click away.',
    layout: 'grid-3',
    cards: [
      {
        heading: 'Editor',
        body: 'Fill in invoice fields on the left and watch a live print-ready sheet update instantly on the right.',
        accent: 'teal',
      },
      {
        heading: 'Invoices',
        body: 'See KPI totals, filter by Draft, Sent, or Paid, search by client or number, sort, and paginate.',
        accent: 'amber',
      },
      {
        heading: 'Clients',
        body: 'Store reusable client contacts, addresses, and tax IDs with invoice counts and paid history.',
        accent: 'slate',
      },
      {
        heading: 'Profile',
        body: 'Save your business details, default currency, tax label/rate, bank info, and brand accent once.',
        accent: 'green',
      },
      {
        heading: 'Overview',
        body: 'Shareable visual guide explaining every part of the platform, downloadable as a PowerPoint file.',
        accent: 'teal',
      },
      {
        heading: 'New Invoice',
        body: 'Always visible top-right button that starts a fresh numbered invoice pre-filled with your defaults.',
        accent: 'slate',
      },
    ],
  },
  {
    number: 4,
    kicker: 'Core Workflow',
    title: 'How the Live Invoice Editor works',
    subtitle: 'Build a complete, accurate invoice in four quick steps with zero guesswork.',
    layout: 'steps',
    cards: [
      {
        heading: '1. Details & Dates',
        body: 'Auto-numbered invoice ID, issue date, payment terms (Due on receipt to Net 60), PO/Ref, and currency.',
      },
      {
        heading: '2. Bill To & From',
        body: 'Pick a saved client or type fresh details. Save new clients to your directory in one click.',
      },
      {
        heading: '3. Line Items',
        body: 'Add deliverables with optional notes, quantity, unit, and rate. Reorder, duplicate, or remove rows.',
      },
      {
        heading: '4. Live Preview',
        body: 'Zoom Fit or 100% on the right pane. Export a vector PDF or print straight from your browser.',
      },
    ],
    footnote: 'Tip: Click "Fill sample" inside the editor anytime to cycle through realistic sample invoices.',
  },
  {
    number: 5,
    kicker: 'Accurate Calculations',
    title: 'Automatic discounts, tax, and multi-currency math',
    subtitle: 'Every figure recalculates instantly with clean decimal alignment across every line.',
    layout: 'math',
    cards: [
      {
        heading: 'Flexible Discounts',
        body: 'Toggle between percentage (%) and fixed amount discounts with an optional custom label such as "Returning client" or "Early booking".',
        accent: 'amber',
      },
      {
        heading: 'Custom Tax Rules',
        body: 'Rename the tax label to Tax, VAT, GST, or Sales Tax. Set any rate from 0% to 100% and choose whether tax applies before or after discount.',
        accent: 'teal',
      },
      {
        heading: '9 Global Currencies',
        body: 'Bill in USD, EUR, GBP, INR, CAD, AUD, JPY, SGD, or CHF. Mixed currencies are never falsely summed together in tracker totals.',
        accent: 'green',
      },
    ],
    footnote: 'Example: Subtotal ($4,760.00) − 5% Discount ($238.00) + 8.5% Tax ($384.37) = Total Due ($4,906.37)',
  },
  {
    number: 6,
    kicker: 'Design & Output',
    title: 'Print-ready templates and crisp PDF export',
    subtitle: 'Send clean, professional documents that look sharp on screen and on paper.',
    layout: 'grid-3',
    cards: [
      {
        heading: 'Editorial Template',
        body: 'Subtle top accent rule, strong invoice header, crisp hairline dividers, and generous print margins.',
        accent: 'teal',
      },
      {
        heading: 'Minimal Template',
        body: 'Monochrome Swiss-style header rule designed for clean, understated consulting and legal bills.',
        accent: 'slate',
      },
      {
        heading: 'Modern Template',
        body: 'Full-width accent banner across the top with crisp white typography for a bold studio presence.',
        accent: 'teal',
      },
      {
        heading: '6 Accent Swatches',
        body: 'Deep Teal, Graphite, Cobalt, Olive, Burnt Umber, or Plum applied seamlessly to web preview and PDF.',
        accent: 'slate',
      },
      {
        heading: 'Optional Status Stamp',
        body: 'Show or hide the Draft, Sent, or Paid stamp right on the invoice before sending to your client.',
        accent: 'amber',
      },
      {
        heading: 'Vector PDF & Print',
        body: 'One-click Download PDF builds a true vector file. Print button isolates only the clean A4 sheet.',
        accent: 'green',
      },
    ],
  },
  {
    number: 7,
    kicker: 'Payment Lifecycle',
    title: 'Track every invoice from Draft to Paid',
    subtitle: 'Clear labels — never color alone — show the exact stage of every bill.',
    layout: 'lifecycle',
    cards: [
      {
        heading: 'Draft',
        body: 'Work in progress. Edit line items, rates, client info, discounts, and templates freely before sending.',
        accent: 'slate',
      },
      {
        heading: 'Sent',
        body: 'Shared with your client and awaiting payment. Past-due invoices are flagged automatically as Overdue.',
        accent: 'amber',
      },
      {
        heading: 'Paid',
        body: 'Payment received. Locked as a read-only receipt to protect completed records. Duplicate to revise.',
        accent: 'green',
      },
    ],
    footnote: 'Change status directly inside the Invoices table or using the quick buttons above the live preview.',
  },
  {
    number: 8,
    kicker: 'Tracker Dashboard',
    title: 'Stay on top of cash flow at a glance',
    subtitle: 'Built to stay fast and scannable whether you have 3 invoices or over 100.',
    layout: 'grid-3',
    cards: [
      {
        heading: 'KPI Summary Strip',
        body: 'Live totals for Collected (Paid), Outstanding (Sent), Drafts, and Overdue invoice count.',
        accent: 'teal',
      },
      {
        heading: 'Status Filter Tabs',
        body: 'One-click All, Draft, Sent, and Paid tabs showing exact counts for each group.',
        accent: 'amber',
      },
      {
        heading: 'Search & Sort',
        body: 'Filter instantly by invoice number, client name, company, or email. Sort by date, due date, amount, or A–Z.',
        accent: 'slate',
      },
      {
        heading: '20-Row Pagination',
        body: 'Large ledgers split cleanly into 20-invoice pages with Previous and Next controls.',
        accent: 'slate',
      },
      {
        heading: 'Quick Row Actions',
        body: 'Edit, Download PDF, Duplicate as draft, or Delete with inline confirmation directly from each row.',
        accent: 'green',
      },
      {
        heading: '100 Sample Invoices',
        body: 'Load 100 realistic sample invoices across 20 clients to explore every feature without typing data.',
        accent: 'teal',
      },
    ],
  },
  {
    number: 9,
    kicker: 'Saved Defaults',
    title: 'Clients directory and business profile',
    subtitle: 'Set up your details once so creating the next invoice takes less than a minute.',
    layout: 'two-column',
    cards: [
      {
        heading: 'Clients Directory',
        body: 'Save name, company, email, phone, billing address, and tax ID\nSearch your client list quickly as your business grows\nSee invoice count and total paid per client automatically\nLaunch a pre-filled invoice for any client in one click',
        accent: 'teal',
      },
      {
        heading: 'Business Profile Defaults',
        body: 'Store your studio name, contact, address, and EIN / VAT / GST ID\nSet default currency, tax label, tax rate, and payment terms\nSave default bank transfer instructions and thank-you notes\nPick your preferred default template and accent color',
        accent: 'green',
      },
    ],
  },
  {
    number: 10,
    kicker: 'Security & Getting Started',
    title: 'Private cloud sync — start in under a minute',
    subtitle: 'Try the full editor immediately without signing up, or sign in with Google to save everything safely.',
    layout: 'closing',
    cards: [
      {
        heading: '1. Try Right Away',
        body: 'Edit the live preview, load 100 sample invoices, and export real PDFs with no login required.',
        accent: 'slate',
      },
      {
        heading: '2. Sign In With Google',
        body: 'Your invoices, clients, and profile sync privately in the cloud, strictly isolated to your account.',
        accent: 'teal',
      },
      {
        heading: '3. Send & Get Paid',
        body: 'Mark invoices Sent when emailed, watch due dates automatically, and lock them as Paid receipts.',
        accent: 'green',
      },
    ],
    footnote: 'Folio · Freelance Invoice Generator & Tracker',
  },
];

const ACCENT_HEX = {
  teal: '0F3D3E',
  slate: '475569',
  amber: 'B45309',
  green: '15803D',
} as const;

const ACCENT_BG_HEX = {
  teal: 'ECF5F5',
  slate: 'F1F5F9',
  amber: 'FFFBEB',
  green: 'F0FDF4',
} as const;

export async function downloadOverviewPptx(): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Folio';
  pptx.company = 'Folio';
  pptx.subject = 'Platform Overview';
  pptx.title = 'Folio — Freelance Invoice Generator & Tracker';

  const totalSlides = OVERVIEW_SLIDES.length;

  for (const slideData of OVERVIEW_SLIDES) {
    const slide = pptx.addSlide();

    if (slideData.layout === 'cover') {
      // Deep Teal Cover Slide
      slide.background = { color: '0F3D3E' };

      // Subtle light accent strip at bottom
      slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 5.45,
        w: 10,
        h: 0.18,
        fill: { color: '1F6364' },
        line: { type: 'none' },
      });

      slide.addText(slideData.kicker.toUpperCase(), {
        x: 0.75,
        y: 1.05,
        w: 8.5,
        h: 0.35,
        fontFace: 'Calibri',
        fontSize: 11,
        bold: true,
        color: 'A7D1D1',
        charSpacing: 3,
      });

      slide.addText(slideData.title, {
        x: 0.75,
        y: 1.45,
        w: 8.5,
        h: 1.0,
        fontFace: 'Calibri',
        fontSize: 54,
        bold: true,
        color: 'FFFFFF',
      });

      slide.addText(slideData.subtitle, {
        x: 0.75,
        y: 2.55,
        w: 7.4,
        h: 0.85,
        fontFace: 'Calibri',
        fontSize: 18,
        color: 'DCE9E9',
        lineSpacingMultiple: 1.25,
      });

      // Three clean pillar boxes across bottom half
      slideData.cards.forEach((card, idx) => {
        const cardX = 0.75 + idx * 2.9;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cardX,
          y: 3.75,
          w: 2.65,
          h: 1.2,
          rectRadius: 0.08,
          fill: { color: '164F50' },
          line: { color: '2B6D6E', width: 1 },
        });
        slide.addText(card.heading, {
          x: cardX + 0.22,
          y: 3.92,
          w: 2.2,
          h: 0.35,
          fontFace: 'Calibri',
          fontSize: 15,
          bold: true,
          color: 'FFFFFF',
        });
        slide.addText(card.body, {
          x: cardX + 0.22,
          y: 4.3,
          w: 2.2,
          h: 0.52,
          fontFace: 'Calibri',
          fontSize: 11,
          color: 'CDE2E2',
        });
      });

      slide.addText(`1 / ${totalSlides}`, {
        x: 8.6,
        y: 5.08,
        w: 0.7,
        h: 0.28,
        align: 'right',
        fontFace: 'Calibri',
        fontSize: 10,
        color: 'A7D1D1',
      });
      continue;
    }

    // Standard Light Studio Slide
    slide.background = { color: 'F4F5F7' };

    // Top thin brand rule
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.08,
      fill: { color: '0F3D3E' },
      line: { type: 'none' },
    });

    // Kicker + Title + Subtitle
    slide.addText(slideData.kicker.toUpperCase(), {
      x: 0.65,
      y: 0.38,
      w: 8,
      h: 0.26,
      fontFace: 'Calibri',
      fontSize: 9.5,
      bold: true,
      color: '0F3D3E',
      charSpacing: 2,
    });

    slide.addText(slideData.title, {
      x: 0.65,
      y: 0.64,
      w: 8.7,
      h: 0.5,
      fontFace: 'Calibri',
      fontSize: 24,
      bold: true,
      color: '111827',
    });

    slide.addText(slideData.subtitle, {
      x: 0.65,
      y: 1.15,
      w: 8.7,
      h: 0.45,
      fontFace: 'Calibri',
      fontSize: 12.5,
      color: '4B5563',
    });

    if (slideData.layout === 'two-column') {
      slideData.cards.forEach((card, idx) => {
        const x = 0.65 + idx * 4.48;
        const accentKey = card.accent || 'teal';
        const lines = card.body.split('\n').filter(Boolean);

        slide.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 1.85,
          w: 4.22,
          h: 2.9,
          rectRadius: 0.08,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E5EA', width: 1 },
        });
        slide.addShape(pptx.ShapeType.rect, {
          x,
          y: 1.85,
          w: 4.22,
          h: 0.08,
          fill: { color: ACCENT_HEX[accentKey] },
          line: { type: 'none' },
        });
        slide.addText(card.heading, {
          x: x + 0.3,
          y: 2.15,
          w: 3.6,
          h: 0.38,
          fontFace: 'Calibri',
          fontSize: 16,
          bold: true,
          color: ACCENT_HEX[accentKey],
        });
        slide.addText(
          lines.map((line) => ({
            text: line,
            options: { bullet: true, breakLine: true, paraSpaceAfter: 10 },
          })),
          {
            x: x + 0.3,
            y: 2.68,
            w: 3.62,
            h: 1.85,
            fontFace: 'Calibri',
            fontSize: 12,
            color: '374151',
          }
        );
      });
    } else if (slideData.layout === 'grid-3') {
      slideData.cards.forEach((card, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 0.65 + col * 2.98;
        const y = 1.8 + row * 1.56;
        const accentKey = card.accent || 'teal';

        slide.addShape(pptx.ShapeType.roundRect, {
          x,
          y,
          w: 2.74,
          h: 1.38,
          rectRadius: 0.07,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E5EA', width: 1 },
        });
        slide.addShape(pptx.ShapeType.rect, {
          x: x + 0.2,
          y: y + 0.2,
          w: 0.32,
          h: 0.05,
          fill: { color: ACCENT_HEX[accentKey] },
          line: { type: 'none' },
        });
        slide.addText(card.heading, {
          x: x + 0.2,
          y: y + 0.3,
          w: 2.34,
          h: 0.3,
          fontFace: 'Calibri',
          fontSize: 13.5,
          bold: true,
          color: '111827',
        });
        slide.addText(card.body, {
          x: x + 0.2,
          y: y + 0.62,
          w: 2.34,
          h: 0.65,
          fontFace: 'Calibri',
          fontSize: 10.5,
          color: '4B5563',
          valign: 'top',
        });
      });
    } else if (slideData.layout === 'steps') {
      slideData.cards.forEach((card, idx) => {
        const x = 0.65 + idx * 2.22;
        slide.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 1.95,
          w: 2.04,
          h: 2.35,
          rectRadius: 0.08,
          fill: { color: 'FFFFFF' },
          line: { color: 'E2E5EA', width: 1 },
        });
        slide.addShape(pptx.ShapeType.ellipse, {
          x: x + 0.2,
          y: 2.2,
          w: 0.42,
          h: 0.42,
          fill: { color: '0F3D3E' },
          line: { type: 'none' },
        });
        slide.addText(String(idx + 1), {
          x: x + 0.2,
          y: 2.2,
          w: 0.42,
          h: 0.42,
          align: 'center',
          valign: 'middle',
          fontFace: 'Calibri',
          fontSize: 13,
          bold: true,
          color: 'FFFFFF',
        });
        slide.addText(card.heading.replace(/^\d+\.\s*/, ''), {
          x: x + 0.2,
          y: 2.78,
          w: 1.66,
          h: 0.34,
          fontFace: 'Calibri',
          fontSize: 13,
          bold: true,
          color: '111827',
        });
        slide.addText(card.body, {
          x: x + 0.2,
          y: 3.16,
          w: 1.66,
          h: 0.98,
          fontFace: 'Calibri',
          fontSize: 10.5,
          color: '4B5563',
          valign: 'top',
        });
      });
    } else if (slideData.layout === 'math' || slideData.layout === 'lifecycle' || slideData.layout === 'closing') {
      slideData.cards.forEach((card, idx) => {
        const x = 0.65 + idx * 2.98;
        const accentKey = card.accent || 'teal';

        slide.addShape(pptx.ShapeType.roundRect, {
          x,
          y: 1.9,
          w: 2.74,
          h: 2.25,
          rectRadius: 0.08,
          fill: { color: slideData.layout === 'lifecycle' ? ACCENT_BG_HEX[accentKey] : 'FFFFFF' },
          line: { color: slideData.layout === 'lifecycle' ? ACCENT_HEX[accentKey] : 'E2E5EA', width: 1.1 },
        });

        slide.addText(card.heading, {
          x: x + 0.24,
          y: 2.18,
          w: 2.26,
          h: 0.4,
          fontFace: 'Calibri',
          fontSize: 16,
          bold: true,
          color: ACCENT_HEX[accentKey],
        });

        slide.addText(card.body, {
          x: x + 0.24,
          y: 2.66,
          w: 2.26,
          h: 1.25,
          fontFace: 'Calibri',
          fontSize: 11.5,
          color: '374151',
          valign: 'top',
          lineSpacingMultiple: 1.2,
        });

        if (slideData.layout === 'lifecycle' && idx < 2) {
          slide.addText('→', {
            x: x + 2.72,
            y: 2.78,
            w: 0.28,
            h: 0.4,
            align: 'center',
            fontFace: 'Calibri',
            fontSize: 18,
            bold: true,
            color: '6B7280',
          });
        }
      });
    }

    if (slideData.footnote) {
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65,
        y: 4.5,
        w: 8.7,
        h: 0.48,
        rectRadius: 0.05,
        fill: { color: 'FFFFFF' },
        line: { color: 'E2E5EA', width: 0.8 },
      });
      slide.addText(slideData.footnote, {
        x: 0.85,
        y: 4.5,
        w: 8.3,
        h: 0.48,
        valign: 'middle',
        fontFace: 'Calibri',
        fontSize: 10.5,
        color: '374151',
      });
    }

    // Quiet footer with slide number
    slide.addText('Folio · Platform Overview', {
      x: 0.65,
      y: 5.2,
      w: 4.5,
      h: 0.28,
      fontFace: 'Calibri',
      fontSize: 9,
      color: '9CA3AF',
    });
    slide.addText(`${slideData.number} / ${totalSlides}`, {
      x: 8.6,
      y: 5.2,
      w: 0.75,
      h: 0.28,
      align: 'right',
      fontFace: 'Calibri',
      fontSize: 9,
      color: '9CA3AF',
    });
  }

  await pptx.writeFile({ fileName: 'Folio-Platform-Overview.pptx' });
}
