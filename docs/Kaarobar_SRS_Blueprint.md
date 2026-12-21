# Kaarobar (کاروبار) — Product Blueprint & SRS

> **Stack:** Angular + Tailwind CSS + Spartan UI + Supabase + Ionic (Future) · **Domain:** `usekaarobar.com` (Dynadot + Vercel) · **Mode:** Online-First (Offline Sync Later) · **Pilot Client #1:** Hannan Stationers

---

## 1. Problem Statement & Solution

### The Problem
- **Manual *Khata* & Lost *Udhaar*:** Paper registers cause calculation errors, forgotten balances, and disputes with both customers and suppliers.
- **Retail + Small Wholesale Confusion:** Local shops sell both loose pieces (Level 0) and cartons/*petis*/trays (Level 1) to smaller *karyana* stores—standard retail apps don't handle both from one stock pool.
- **Daily Price Fluctuations:** Commodities like eggs, oil, and sugar change price daily. Updating prices must apply to remaining stock immediately without altering yesterday's slips or profit reports.
- **Supplier Bill (*Parchi*) Verification:** Suppliers bring manual paper bills while claiming old *udhaar*; shopkeepers lack instant proof of exact payable balances.
- **High Upfront Software Cost:** Existing local tools charge PKR 6,999–39,999 upfront, creating a barrier for small shops.

### The Kaarobar Solution
- **Dual-Unit Inventory:** Base-unit stock with optional Wholesale Pack/*Peti*/Tray pricing and human-readable stock display (`5 Trays (150 Pcs)`).
- **Snapshot POS & Thermal Slips:** Fast billing with 58mm/80mm thermal printing, saved slip history, and locked `unit_price` + `cost_price` snapshots per sale item.
- **Customer & Supplier *Udhaar* Ledgers:** Real-time running balances for receivables and payables across Cash, JazzCash, Easypaisa, and Bank.
- **7-Day Free Trial + Affordable SaaS:** 7-day risk-free trial, followed by a **Basic plan at PKR 1,000/month**; Pro plans unlock **Urdu/RTL**, Wholesale Packs, Profit Analytics, and Workers.
- **Owner-Blind Privacy:** Multi-tenant Supabase RLS + shop-scoped encryption for sensitive customer/*udhaar* records.

---

## 2. Why Kaarobar is Better Than Competitors

| Capability | Paper Register / Excel | Existing Apps (e.g., AsaanDukaan) | **Kaarobar** |
| :--- | :--- | :--- | :--- |
| **Pricing Barrier** | Low cost, high error loss | PKR 6,999 – 39,999 upfront | **7-Day Free Trial + PKR 1,000/mo Basic Plan** |
| **Retail + Wholesale** | Manual mental math | Retail-focused | **Native Piece + Pack/*Peti* Toggle** |
| **Daily Price Updates** | Overwrites/confuses old rates | Standard price edit | **Live Stock Re-pricing + Locked Slip Snapshots** |
| **Supplier *Parchi* Check** | Hard to verify old balances | Generic ledger | **Bill-by-Bill *Parchi* + Running *Udhaar* Proof** |
| **Urdu & Data Safety** | Manual | Bilingual UI | **Premium Urdu/RTL + `name_ur \|\| name` Fallback** |
| **Privacy** | Physical book | Standard server DB | **Supabase RLS + Client-Side PII Encryption** |

---

## 3. Software Requirements Specification (SRS)

### Functional Requirements
| ID | Module | Requirement & Logic | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | Public Site & Auth | Homepage, pricing page, and `/auth` with direct Sign In / Free Trial tabs and proper SPA routing (`vercel.json`). | **MVP P0** |
| **FR-02** | Multi-Tenant Onboarding | Shop creation links owner via `shop_members`. Pilot client **Hannan Stationers** runs as an isolated tenant. | **MVP P0** |
| **FR-03** | Dual-Unit Inventory | Stock stored in base units with optional `pack_name`, `pack_size`, `pack_price`. Displayed as `X Trays + Y Pcs`. | **MVP P0** |
| **FR-04** | Daily Price Updates | Quick-edit updates `retail_price` & `pack_price` for remaining stock without mutating past slips. | **MVP P0** |
| **FR-05** | POS & Saved Slips | 1-tap Piece vs. Pack toggle, base-unit stock deduction, saved slip archive, 58mm/80mm thermal + A4/PDF print. | **MVP P0** |
| **FR-06** | Customer *Udhaar* | Partial/full payments (Cash, JazzCash, Easypaisa, Bank), running balance, WhatsApp reminders. | **MVP P0** |
| **FR-07** | Supplier *Parchi* | Log manual bills, paid vs. credit amounts, and verify old *udhaar* on supplier profile. | **MVP P0** |
| **FR-08** | Reports & Profit | Daily sales, cash-in-hand, receivables/payables, and profit comparison using locked `sale_items` snapshots. | **MVP P1** |
| **FR-09** | Workers & Salaries | Optional/togglable module for staff profiles, permissions, and salary tracking. | **Phase 2** |
| **FR-10** | English + Urdu/RTL | Premium Urdu RTL UI; stores `name` + optional `name_ur` with `name_ur \|\| name` fallback & Bulk Urdu Setup on upgrade. | **Phase 2** |

### Non-Functional Requirements
- **NFR-01 (Tenant Isolation):** Every table includes indexed `shop_id` enforced by Supabase RLS (`is_shop_member(shop_id)`).
- **NFR-02 (Owner-Blind Privacy):** No SaaS admin UI queries tenant business tables; sensitive PII/*udhaar* notes use shop-scoped client-side encryption.
- **NFR-03 (RTL Readiness):** Tailwind CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`) used across all components.
- **NFR-04 (Performance):** Online-first on Supabase with <300ms POS search/billing queries.

---

## 4. Subscription Strategy & Roadmap
- **7-Day Free Trial:** Risk-free onboarding for 7 days (no credit card required) before choosing a plan.
- **Basic (PKR 1,000/month):** 1 shop, 1 user, English UI, core POS & Thermal Slips, Inventory, and Customer/Supplier *Udhaar*.
- **Pro (Monthly/Yearly PKR):** Unlimited products, **Urdu + RTL**, Wholesale *Peti*/Pack pricing, Profit Reports, Workers module, WhatsApp PDF slips.
- **Growth:** Multi-branch shops & consolidated reporting.
