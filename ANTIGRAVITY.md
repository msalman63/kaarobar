# ANTIGRAVITY.md — Kaarobar Project Context & Engineering Rules

This file preserves all product, business, and architectural decisions for **Kaarobar** so no AI session has to guess.

---

## 1. Identity, Domain & Pilot
- **Product Name:** Kaarobar (کاروبار)
- **Brand Logo:** Custom SVG identity (`Piece & Peti` mark) at `projects/web/public/logo-kaarobar.svg`
- **Planned Domain:** `usekaarobar.com` (to be purchased via Dynadot and hosted on Vercel with automatic SSL)
- **Vercel SPA Rule:** Always maintain `vercel.json` rewriting all routes to `/index.html` so `/auth`, `/app`, etc. never 404 on refresh.
- **Test & First Client Account:** Keep the codebase completely generic. After full completion, **Hannan Stationers** will be used as a standard test account and then converted/onboarded as a normal client account (no hardcoded shop-specific logic).
- **Target Market:** Small & medium Pakistani retail + small wholesale shops (*karyana*, general/utility stores, stationery shops). **Not** an e-commerce marketplace.

---

## 2. Tech Stack & Workspace Strategy
- **Frontend (Web):** Angular 21 + Tailwind CSS v4 (`.postcssrc.json`) + **Spartan UI** (`@spartan-ng/brain`) + `lucide-angular`
- **Typography (Google Fonts):** `Plus Jakarta Sans` (headings) + `Inter` (body/POS numbers) + `Noto Sans Arabic` (Urdu/RTL)
- **Component Structure Rule:** Every Angular component MUST have separate `.ts`, `.html`, and `.css` files (`templateUrl` + `styleUrl`), skipping `.spec.ts` files. Never inline HTML templates inside `.ts`.
- **Backend / DB / Auth / Storage:** Supabase (Postgres + Row Level Security)
- **Mobile (Future):** Ionic + Angular (added later inside the same monorepo)
- **Monorepo Structure:**
  - `projects/web` — Angular web application (MVP priority)
  - `projects/shared` — Shared TypeScript models, Supabase client/services, stock/pack & *udhaar* math, i18n keys
  - `projects/mobile` — Future Ionic app reusing `projects/shared`
- **Connectivity Mode:** **Online-first** for MVP. Offline sync will only be added later if customers request it.

---

## 3. Core Business Logic (Never Violate These Rules)

### A. Dual-Unit Inventory (Level 0 Retail + Level 1 Wholesale)
- Always store `stock_qty` in the **smallest base unit** (e.g., `150` eggs, `24` bottles).
- Each product has: `base_unit`, `retail_price`, `cost_price`, optional `image_url` (nullable), and optional wholesale pack fields: `pack_name` (`Tray`, `Peti`, `Pack`), `pack_size` (e.g., `30`, `24`, `12`), `pack_price` (e.g., `850` when 1 egg is `30`).
- **Product Image Rule:** `image_url` is 100% optional. Never render e-commerce-style large product cards—display only a compact `32×32px` / `40×40px` thumbnail (or initial/icon fallback) in Inventory/POS rows, and compress uploads client-side (`<= 200×200px`) into shop-isolated Supabase Storage (`product-images/{shop_id}/`).
- **POS Rule:** Selling `1 Pack` deducts `pack_size` from `stock_qty` and bills at `pack_price`. Selling `1 Base Unit` deducts `1` and bills at `retail_price`.
- **UI Display Rule:** Format stock human-readably: e.g., `5 Trays (150 Pcs)` or `4 Trays + 20 Pcs`.

### B. Daily Price Fluctuations & Historical Snapshots
- Updating a product's `retail_price` or `pack_price` immediately applies to all **remaining stock** in `products`.
- **Never mutate historical sales.** Every row in `sale_items` must store `unit_price_snapshot` and `cost_price_snapshot` at the time of sale so yesterday's slips and profit reports remain exact.

### C. Customer & Supplier *Udhaar* Ledgers
- Track running balances for both **Customer *Udhaar* (receivables)** and **Supplier *Udhaar* (payables)**.
- Supplier flow must support logging manual paper bills (*parchi*), recording paid vs. credit amounts, and verifying old *udhaar* balances directly from the supplier profile.
- Support Pakistani payment modes: `Cash`, `JazzCash`, `Easypaisa`, `Bank`.

### D. Printing & Saved Slips
- Every POS sale is saved in the database and searchable in a **Saved Slips** archive.
- Support **58mm / 80mm thermal receipt** print layout (`@media print`) plus A4/PDF export for WhatsApp sharing.

### E. English + Premium Urdu / RTL
- Use Tailwind CSS **logical properties** (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) everywhere so `dir="ltr"` ↔ `dir="rtl"` works cleanly.
- **Never auto-translate or overwrite user-entered data** (e.g., `doodh` or `دودھ` stays intact when toggling languages).
- Products store `name` (required) + `name_ur` (optional). Urdu mode always renders `name_ur || name` so items entered during Basic/Trial never disappear on upgrade. Provide a Bulk Urdu Setup screen upon Pro upgrade.

### F. Workers & Salaries
- Optional/togglable module (off or unobtrusive for 1-person shops; available for larger shops with staff profiles, permissions, and salary tracking).

---

## 4. Security, Privacy & Roles
- **Multi-Tenant Isolation:** Every business table has an indexed `shop_id` protected by Supabase RLS (`is_shop_member(shop_id)`).
- **Owner-Blind Privacy:** The SaaS Product Owner panel (`/owner`) manages only subscriptions, plans, and aggregate counts—**never** unrestricted browsing of shopkeepers' customer or *udhaar* records. Sensitive PII/*udhaar* notes should use shop-scoped client-side encryption.
- **Auth & Session Integrity:** `AuthService.ensureInitialized()` validates cached sessions with `supabase.auth.getUser()` so deleted/revoked accounts never leave a stale `localStorage` session.
- **Terminology:** Call the customer's workspace **"Shop Dashboard"** (`/app`), not "Admin Panel". Reserve `/owner` for the SaaS founder.

---

## 5. Subscription Model
- **7-Day Free Trial:** Full onboarding, no credit card required.
- **Basic:** **PKR 1,000/month** (1 shop, 1 user, English UI, POS, Thermal Slips, Inventory, Customer/Supplier *Udhaar*).
- **Pro (Monthly/Yearly PKR):** Unlimited products, **Urdu + RTL**, Wholesale *Peti*/Pack pricing, Profit Reports, Workers module, WhatsApp PDF slips.
- **Growth:** Multi-branch shops.
