# Security Specification — Folio Invoice Generator & Tracker

## 1. Data Invariants

1. **Owner & Verified Identity Isolation**: Every document under `/users/{userId}/...` belongs strictly to `userId`, and requires `request.auth != null`, `request.auth.uid == userId`, and `request.auth.token.email_verified == true`.
2. **PII Isolation**: Client emails, phone numbers, addresses, tax IDs, and freelancer bank details live strictly inside owner-scoped subcollections (`/users/{userId}/profile`, `/users/{userId}/clients`, `/users/{userId}/invoices`). No cross-user reads or blanket `isSignedIn()` reads exist.
3. **Invoice Header ↔ Line Item Master Gate**: Every line item in `/users/{userId}/invoices/{invoiceId}/items/{itemId}` must belong to an existing (or atomically created via `getAfter`) parent invoice owned by `request.auth.uid` with matching `invoiceId`.
4. **Paid Receipt Terminal Locking**: Once an invoice reaches `status == 'paid'`, updates to the invoice header and creates/updates/deletes on its line items subcollection are denied. Users duplicate paid invoices as drafts to issue revisions.
5. **Immutable Audit Fields & Server Timestamps**: `ownerId`, `createdAt`, and `invoiceId` (on items) cannot change after creation. `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
6. **Strict Schema & Volumetric Bounds**: No shadow fields (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update). Every string enforces `.size()` matching `firebase-blueprint.json`. Document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack | Target Path | Expected Result |
|---|--------|-------------|-----------------|
| 1 | Unauthenticated read of invoices | `/users/u1/invoices` | `PERMISSION_DENIED` |
| 2 | Cross-user read of another user's client PII | `/users/u2/clients/cli_1` (as `u1`) | `PERMISSION_DENIED` |
| 3 | Unverified email token writing a profile | `/users/u1/profile/default` (`email_verified: false`) | `PERMISSION_DENIED` |
| 4 | Identity spoofing (`ownerId: 'u2'` in payload) | `/users/u1/invoices/inv_1` (as `u1`) | `PERMISSION_DENIED` |
| 5 | Shadow field injection (`isAdmin: true`) | `/users/u1/clients/cli_1` | `PERMISSION_DENIED` |
| 6 | Client-forged `createdAt` timestamp | `/users/u1/invoices/inv_1` | `PERMISSION_DENIED` |
| 7 | Oversized ID poisoning (`inv_` + 1,500 chars) | `/users/u1/invoices/<long>` | `PERMISSION_DENIED` |
| 8 | Mutating a `paid` invoice's `total` or `status` | `/users/u1/invoices/inv_paid` | `PERMISSION_DENIED` |
| 9 | Adding a line item to a `paid` invoice | `/users/u1/invoices/inv_paid/items/item_9` | `PERMISSION_DENIED` |
| 10 | Orphaned line item pointing to non-existent invoice | `/users/u1/invoices/missing/items/item_1` | `PERMISSION_DENIED` |
| 11 | Negative or >100% tax rate / invalid currency enum | `/users/u1/invoices/inv_1` | `PERMISSION_DENIED` |
| 12 | Unscoped list query without `ownerId == request.auth.uid` | `list /users/u2/invoices` (as `u1`) | `PERMISSION_DENIED` |
