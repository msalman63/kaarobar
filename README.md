# Kaarobar (کاروبار) — Multi-Tenant Shop Management SaaS

Shop management platform for Pakistani retail & small wholesale stores (*karyana*, general/utility stores, stationery shops).

- **Tech Stack:** Angular 19 + Tailwind CSS + Spartan UI + Supabase + Ionic (future mobile)
- **Planned Domain:** `usekaarobar.com` (Dynadot + Vercel)

## Project Structure
- `projects/web` — Angular web application (`apps/web` equivalent)
- `projects/shared` — Shared TypeScript models, Supabase client/services, stock/pack & *udhaar* math
- `supabase/schema.sql` — Complete PostgreSQL schema, Multi-Tenant RLS, and atomic RPCs
- `docs/` — Product Blueprint & SRS (`Kaarobar_SRS_Blueprint.md` & `.html`)
- `ANTIGRAVITY.md` — Core product & engineering rules

## AI Consistency Note (For Any Laptop / AI Assistant)
Before modifying code or database logic, always read:
1. `ANTIGRAVITY.md`
2. `supabase/schema.sql`
3. `docs/Kaarobar_SRS_Blueprint.md`

## Local Setup
```bash
npm install
npx ng serve web
```
