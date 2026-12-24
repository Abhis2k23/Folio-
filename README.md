# Folio — Freelance Invoice Generator & Tracker

A clean, print-ready freelance invoice generator and payment tracker built with **React**, **TypeScript**, **Tailwind CSS**, and **Firebase (Auth + Firestore)**. Create polished invoices with live preview, calculate discounts and taxes across multiple currencies, export vector PDFs, track payments across `Draft`, `Sent`, and `Paid` states, and generate a downloadable PowerPoint overview deck.

## Features

- **Live Split-Pane Invoice Studio** — Fill in invoice metadata, sender/client details, line items (quantity, unit, rate, optional notes), discounts (% or fixed), and custom tax labels/rates while watching a print-ready A4 invoice update instantly on the right.
- **Templates & Branding** — Switch between **Editorial**, **Minimal**, and **Modern** layouts, pick from 6 accent color swatches, and toggle the status stamp on or off.
- **Vector PDF Export & Printing** — Export crisp, vector-quality PDFs directly in the browser with `jsPDF` (matching the selected template and accent), or print cleanly using isolated `@media print` styles.
- **Payment Lifecycle Tracking** — Track every invoice across **Draft**, **Sent** (with automatic overdue detection), and **Paid** (locked as an immutable receipt; duplicate as a draft to revise).
- **Dashboard & Large Ledger Support** — Flat KPI summary strip (with proper mixed-currency handling), status filter tabs, live search, sorting, and 20-row pagination.
- **100-Invoice Sample Dataset** — Load 100 realistic sample invoices across 20 clients and 15 service categories—works immediately in preview mode or saves in chunked Firestore batches when signed in.
- **Clients Directory & Business Profile** — Save reusable client contacts (with invoice count and paid history) and pre-fill new invoices with your business details, tax ID, currency, payment terms, bank info, and default notes.
- **Built-in Presentation Deck** — Browse a 10-slide platform overview under the **Overview** tab and download `Folio-Platform-Overview.pptx` directly via `pptxgenjs`.
- **Hardened Security Rules** — Owner-isolated Firestore rules with email verification checks, schema & length validation, server timestamp enforcement, Master Gate subcollection checks for line items, and terminal locking for paid invoices.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Exports:** `jsPDF` (vector PDF), `pptxgenjs` (PowerPoint `.pptx`)
- **Backend / Persistence:** Firebase Authentication (Google Sign-In) & Cloud Firestore
- **Security & Testing:** `@firebase/eslint-plugin-security-rules`, Node built-in test runner (`tsx --test`)

## Project Structure

```text
├── firebase-blueprint.json              # Data model schema IR
├── firebase-applet-config.example.json  # Example config for forks
├── firestore.rules                      # Hardened Firestore security rules
├── security_spec.md                     # Data invariants & adversarial test payloads
├── eslint.config.js                     # ESLint config for Firestore rules
└── src/
    ├── App.tsx                          # App shell, navigation, auth & state coordination
    ├── components/
    │   ├── ErrorBoundary.tsx            # Structured Firestore & quota error handler
    │   ├── InvoiceEditor.tsx            # Split-pane form + live preview toolbar
    │   ├── InvoicePreview.tsx           # Print-ready A4 sheet (3 templates)
    │   ├── InvoiceTracker.tsx           # KPI strip, filters, search, sort & pagination
    │   ├── ClientsView.tsx              # Saved clients directory & history
    │   ├── ProfileView.tsx              # Business defaults & branding settings
    │   └── OverviewDeckView.tsx         # 10-slide in-app viewer & .pptx export
    ├── lib/
    │   ├── firebase.ts                  # Firebase SDK init, connection test & error wrapper
    │   ├── firestoreService.ts          # Scoped queries, atomic batches & bulk seeder
    │   ├── pdf.ts                       # Vector PDF generator (jsPDF)
    │   ├── pptxDeck.ts                  # 10-slide model & .pptx exporter (pptxgenjs)
    │   ├── sampleData.ts                # Starter invoice & 100-invoice deterministic generator
    │   ├── validation.ts                # Blueprint-synced sanitizers & validators
    │   └── __tests__/invoice.test.ts    # Unit tests for calculations & validation
    └── types/
        └── invoice.ts                   # Domain types, currencies & math helpers
```

## Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Firebase (optional — preview mode works without login):**
   - Copy `firebase-applet-config.example.json` to `firebase-applet-config.json` and fill in your Firebase project credentials.
   - Enable **Google Sign-In** in Firebase Authentication and create a **Cloud Firestore** database.
   - Deploy `firestore.rules` to your project and review the rules carefully for your use case.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Run checks & tests:**
   ```bash
   npm test
   npm run lint
   npm run build
   npx eslint firestore.rules
   ```

## Security Notes

- `firebase-applet-config.json` is listed in `.gitignore` so personal project identifiers are not committed to GitHub. Copy `firebase-applet-config.example.json` locally when setting up your own project.
- Even though Firebase web `apiKey` values are client identifiers (protected by `firestore.rules`), restrict your browser key in **Google Cloud Console → APIs & Services → Credentials** using HTTP referrer restrictions and API restrictions (Firebase Auth & Firestore only).
- Review `firestore.rules` and `security_spec.md` before deploying to production or accepting external users.

## License

MIT
