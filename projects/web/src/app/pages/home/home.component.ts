import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800">
      <!-- Navbar -->
      <header class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a routerLink="/" class="flex items-center gap-2.5">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 font-bold text-white shadow-sm">
              K
            </div>
            <div>
              <span class="text-lg font-extrabold tracking-tight text-slate-900">Kaarobar</span>
              <span class="ms-1.5 text-sm font-semibold text-teal-700">کاروبار</span>
            </div>
          </a>

          <nav class="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" class="hover:text-teal-700">Features</a>
            <a href="#why-us" class="hover:text-teal-700">Why Kaarobar</a>
            <a href="#pricing" class="hover:text-teal-700">Pricing</a>
          </nav>

          <div class="flex items-center gap-2.5">
            <a
              routerLink="/auth"
              [queryParams]="{ tab: 'signin' }"
              class="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Shop Login
            </a>
            <a
              routerLink="/auth"
              [queryParams]="{ tab: 'signup' }"
              class="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              Start 7-Day Free Trial
            </a>
          </div>
        </div>
      </header>

      <!-- Hero -->
      <section class="bg-gradient-to-b from-teal-950 via-teal-900 to-teal-800 text-white">
        <div class="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <span class="inline-flex items-center rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
              Built for Pakistani Karyana, Stationery &amp; Wholesale Shops
            </span>
            <h1 class="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Manage Daily Sales, <span class="text-amber-300">Piece &amp; Peti</span> Stock, and Udhaar in Minutes.
            </h1>
            <p class="mt-4 text-base text-teal-100 sm:text-lg">
              Stop losing money to paper <em>khata</em> mistakes and daily egg/oil price changes.
              Bill retail &amp; wholesale from one stock pool, verify supplier <em>parchis</em>, and print 80mm thermal slips.
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-3">
              <a
                routerLink="/auth"
                [queryParams]="{ tab: 'signup' }"
                class="rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-amber-400"
              >
                Start 7-Day Free Trial — No Card Needed
              </a>
              <a
                href="#pricing"
                class="rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                View Plans (From PKR 1,000/mo)
              </a>
            </div>

            <div class="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-teal-100">
              <span>✓ Retail + Wholesale (Piece / Tray / Peti)</span>
              <span>✓ Daily Price Updates</span>
              <span>✓ Cash, JazzCash, Easypaisa &amp; Udhaar</span>
            </div>
          </div>

          <!-- Live Concept Preview Card -->
          <div class="rounded-2xl border border-white/15 bg-white p-5 text-slate-800 shadow-2xl">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-teal-700">Live POS Concept</p>
                <p class="text-sm font-bold text-slate-900">Quick Piece vs. Wholesale Pack</p>
              </div>
              <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                Stock: 5 Trays (150 Eggs)
              </span>
            </div>

            <div class="mt-4 space-y-3">
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-slate-900">Farm Eggs (انڈے)</span>
                  <span class="text-xs font-medium text-slate-500">1 Tray = 30 Eggs</span>
                </div>
                <div class="mt-3 grid grid-cols-2 gap-2">
                  <div class="rounded-lg border border-slate-300 bg-white p-2.5 text-center">
                    <div class="text-xs text-slate-500">Retail (1 Piece)</div>
                    <div class="text-base font-extrabold text-slate-900">Rs. 30</div>
                  </div>
                  <div class="rounded-lg border-2 border-teal-600 bg-teal-50 p-2.5 text-center">
                    <div class="text-xs font-semibold text-teal-700">Wholesale (1 Tray)</div>
                    <div class="text-base font-extrabold text-teal-900">Rs. 850</div>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="rounded-xl bg-amber-50 p-3 text-amber-900">
                  <div class="font-bold">Daily Price Protection</div>
                  <p class="mt-1 text-amber-800">Updating today's rate re-prices remaining stock while locking yesterday's slips.</p>
                </div>
                <div class="rounded-xl bg-teal-50 p-3 text-teal-900">
                  <div class="font-bold">Supplier Parchi Check</div>
                  <p class="mt-1 text-teal-800">Verify old supplier <em>udhaar</em> instantly before paying new manual bills.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section id="features" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="text-center">
          <h2 class="text-2xl font-extrabold text-slate-900 sm:text-3xl">Everything Your Dukaan Needs — Nothing Extra</h2>
          <p class="mt-2 text-sm text-slate-600 sm:text-base">Designed around real Pakistani shopkeepers, not complicated corporate ERPs.</p>
        </div>

        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">1. Piece + Peti / Tray Inventory</h3>
            <p class="mt-2 text-sm text-slate-600">Store stock in base units and sell either 1 loose piece or a full 30-egg tray / 24-bottle peti with 1 tap.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">2. Daily Price Updates &amp; Snapshots</h3>
            <p class="mt-2 text-sm text-slate-600">Change daily rates in seconds. Remaining stock sells at the new rate while past slips &amp; profit reports stay untouched.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">3. Saved Slips &amp; 80mm Thermal Print</h3>
            <p class="mt-2 text-sm text-slate-600">Every slip is saved and searchable. Print 58mm/80mm thermal receipts or export A4/PDF slips.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">4. Customer &amp; Supplier Udhaar</h3>
            <p class="mt-2 text-sm text-slate-600">Walk-in cash sales take 1 click (no customer form). Track udhaar customers and verify supplier <em>parchis</em> accurately.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">5. Owner-Blind Data Privacy</h3>
            <p class="mt-2 text-sm text-slate-600">Strict shop-level isolation (Supabase RLS) and client-side encryption for sensitive customer &amp; udhaar notes.</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 class="text-base font-bold text-slate-900">6. English + Urdu / RTL (Pro)</h3>
            <p class="mt-2 text-sm text-slate-600">Switch to full Urdu RTL anytime without overwriting or losing your English/Roman-Urdu product names.</p>
          </div>
        </div>
      </section>

      <!-- Why Kaarobar -->
      <section id="why-us" class="border-y border-slate-200 bg-white py-14">
        <div class="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 class="text-center text-2xl font-extrabold text-slate-900">Why Shopkeepers Switch to Kaarobar</h2>
          <div class="mt-8 overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-start text-sm">
              <thead class="bg-slate-900 text-white">
                <tr>
                  <th class="px-4 py-3 text-start">Feature</th>
                  <th class="px-4 py-3 text-start">Paper Khata</th>
                  <th class="px-4 py-3 text-start">Other Local Apps</th>
                  <th class="px-4 py-3 text-start text-amber-300">Kaarobar</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr>
                  <td class="px-4 py-3 font-semibold">Starting Cost</td>
                  <td class="px-4 py-3 text-slate-600">Register cost, high error loss</td>
                  <td class="px-4 py-3 text-slate-600">PKR 6,999 – 39,999 upfront</td>
                  <td class="px-4 py-3 font-bold text-teal-700">7-Day Trial, then PKR 1,000/mo</td>
                </tr>
                <tr class="bg-slate-50">
                  <td class="px-4 py-3 font-semibold">Piece + Peti Wholesale</td>
                  <td class="px-4 py-3 text-slate-600">Manual mental math</td>
                  <td class="px-4 py-3 text-slate-600">Retail-only</td>
                  <td class="px-4 py-3 font-bold text-teal-700">Built-in Piece &amp; Pack Toggle</td>
                </tr>
                <tr>
                  <td class="px-4 py-3 font-semibold">Daily Rate Changes</td>
                  <td class="px-4 py-3 text-slate-600">Messes up old totals</td>
                  <td class="px-4 py-3 text-slate-600">Basic price edit</td>
                  <td class="px-4 py-3 font-bold text-teal-700">Live Stock + Locked Slip Snapshots</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Pricing -->
      <section id="pricing" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div class="text-center">
          <h2 class="text-2xl font-extrabold text-slate-900 sm:text-3xl">Simple, Affordable PKR Pricing</h2>
          <p class="mt-2 text-sm text-slate-600">Start with a 7-day free trial. No credit card required.</p>
        </div>

        <div class="mt-10 grid gap-6 lg:grid-cols-3">
          <!-- Trial -->
          <div class="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-500">Try Risk-Free</div>
            <h3 class="mt-2 text-xl font-extrabold text-slate-900">7-Day Free Trial</h3>
            <div class="mt-3 text-3xl font-extrabold text-slate-900">PKR 0 <span class="text-sm font-medium text-slate-500">/ 7 days</span></div>
            <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
              <li>✓ Full onboarding in 2 minutes</li>
              <li>✓ Add products, stock &amp; prices</li>
              <li>✓ Test POS slips &amp; Udhaar ledger</li>
              <li>✓ No credit card required</li>
            </ul>
            <a
              routerLink="/auth"
              [queryParams]="{ tab: 'signup' }"
              class="mt-7 block rounded-xl border border-teal-700 py-2.5 text-center text-sm font-bold text-teal-700 hover:bg-teal-50"
            >
              Start 7-Day Free Trial
            </a>
          </div>

          <!-- Basic -->
          <div class="relative rounded-2xl border-2 border-teal-700 bg-white p-7 shadow-lg">
            <span class="absolute -top-3 end-6 rounded-full bg-teal-700 px-3 py-0.5 text-xs font-bold text-white">
              MOST POPULAR
            </span>
            <div class="text-xs font-bold uppercase tracking-wider text-teal-700">For Local Shops</div>
            <h3 class="mt-2 text-xl font-extrabold text-slate-900">Basic Plan</h3>
            <div class="mt-3 text-3xl font-extrabold text-slate-900">PKR 1,000 <span class="text-sm font-medium text-slate-500">/ month</span></div>
            <ul class="mt-6 space-y-2.5 text-sm text-slate-600">
              <li>✓ 1 Shop, 1 Owner Account</li>
              <li>✓ POS Billing &amp; 80mm Thermal Slips</li>
              <li>✓ Inventory &amp; Daily Price Updates</li>
              <li>✓ Customer &amp; Supplier Udhaar Ledgers</li>
              <li>✓ English Interface</li>
            </ul>
            <a
              routerLink="/auth"
              [queryParams]="{ tab: 'signup' }"
              class="mt-7 block rounded-xl bg-teal-700 py-2.5 text-center text-sm font-bold text-white hover:bg-teal-800"
            >
              Start 7-Day Free Trial
            </a>
          </div>

          <!-- Pro -->
          <div class="rounded-2xl border border-slate-200 bg-slate-900 p-7 text-white shadow-sm">
            <div class="text-xs font-bold uppercase tracking-wider text-amber-300">Retail + Wholesale</div>
            <h3 class="mt-2 text-xl font-extrabold">Pro Plan</h3>
            <div class="mt-3 text-3xl font-extrabold">Custom / Yearly <span class="text-sm font-medium text-slate-400">PKR</span></div>
            <ul class="mt-6 space-y-2.5 text-sm text-slate-300">
              <li>✓ Everything in Basic</li>
              <li>✓ <strong class="text-white">Full Urdu + RTL</strong> Interface</li>
              <li>✓ <strong class="text-white">Wholesale Piece + Peti/Tray</strong> Pricing</li>
              <li>✓ Profit Comparison &amp; Analytics</li>
              <li>✓ Staff / Workers &amp; Salary Module</li>
            </ul>
            <a
              routerLink="/auth"
              [queryParams]="{ tab: 'signup' }"
              class="mt-7 block rounded-xl bg-amber-500 py-2.5 text-center text-sm font-bold text-slate-950 hover:bg-amber-400"
            >
              Try Pro Free for 7 Days
            </a>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p>© 2026 Kaarobar (کاروبار) · Built for Pakistani Retail &amp; Wholesale</p>
      </footer>
    </div>
  `,
})
export class HomeComponent {}
