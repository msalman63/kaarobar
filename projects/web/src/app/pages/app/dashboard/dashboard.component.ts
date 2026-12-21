import { DatePipe, UpperCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from 'shared';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, UpperCasePipe],
  template: `
    <div class="mx-auto max-w-5xl space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-teal-700">Shop Dashboard</span>
          <h1 class="mt-1 text-2xl font-extrabold text-slate-900">
            {{ auth.currentShop()?.name || 'Welcome to Kaarobar' }}
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            {{ auth.currentShop()?.shop_type | uppercase }}
            @if (auth.currentShop()?.city) {
              · {{ auth.currentShop()?.city }}
            }
            @if (auth.currentShop()?.trial_ends_at) {
              · Trial ends {{ auth.currentShop()?.trial_ends_at | date: 'mediumDate' }}
            }
          </p>
        </div>

        <a
          routerLink="/app/pos"
          class="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
        >
          + New Sale Slip
        </a>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <a routerLink="/app/inventory" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-500">
          <div class="text-xs font-bold uppercase text-slate-400">Step 1</div>
          <div class="mt-1 text-base font-bold text-slate-900">Add Products &amp; Packs</div>
          <p class="mt-1 text-xs text-slate-500">Set retail piece prices and wholesale Tray/Peti packs.</p>
        </a>

        <a routerLink="/app/pos" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-500">
          <div class="text-xs font-bold uppercase text-slate-400">Step 2</div>
          <div class="mt-1 text-base font-bold text-slate-900">Create &amp; Print Slips</div>
          <p class="mt-1 text-xs text-slate-500">Sell by Piece or Peti, auto-deduct stock, print 80mm receipts.</p>
        </a>

        <a routerLink="/app/udhaar" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-500">
          <div class="text-xs font-bold uppercase text-slate-400">Step 3</div>
          <div class="mt-1 text-base font-bold text-slate-900">Manage Udhaar &amp; Parchis</div>
          <p class="mt-1 text-xs text-slate-500">Track customer credit and verify supplier balances.</p>
        </a>
      </div>
    </div>
  `,
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
}
