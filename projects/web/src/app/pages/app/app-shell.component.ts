import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from 'shared';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex min-h-screen bg-slate-50 text-slate-800">
      <!-- Sidebar -->
      <aside class="no-print hidden w-64 flex-col border-e border-slate-200 bg-white md:flex">
        <div class="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 font-bold text-white">K</div>
          <div class="min-w-0">
            <div class="truncate text-sm font-extrabold text-slate-900">
              {{ auth.currentShop()?.name || 'My Shop' }}
            </div>
            <div class="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
              {{ auth.currentShop()?.plan_tier || 'trial' }} plan
            </div>
          </div>
        </div>

        <nav class="flex-1 space-y-1 p-3 text-sm font-medium">
          <a
            routerLink="/app/dashboard"
            routerLinkActive="bg-teal-50 text-teal-800 font-semibold"
            class="block rounded-lg px-3.5 py-2.5 text-slate-600 hover:bg-slate-100"
          >
            Dashboard
          </a>
          <a
            routerLink="/app/pos"
            routerLinkActive="bg-teal-50 text-teal-800 font-semibold"
            class="block rounded-lg px-3.5 py-2.5 text-slate-600 hover:bg-slate-100"
          >
            POS &amp; Saved Slips
          </a>
          <a
            routerLink="/app/inventory"
            routerLinkActive="bg-teal-50 text-teal-800 font-semibold"
            class="block rounded-lg px-3.5 py-2.5 text-slate-600 hover:bg-slate-100"
          >
            Inventory &amp; Prices
          </a>
          <a
            routerLink="/app/udhaar"
            routerLinkActive="bg-teal-50 text-teal-800 font-semibold"
            class="block rounded-lg px-3.5 py-2.5 text-slate-600 hover:bg-slate-100"
          >
            Customer &amp; Supplier Udhaar
          </a>
          <a
            routerLink="/app/reports"
            routerLinkActive="bg-teal-50 text-teal-800 font-semibold"
            class="block rounded-lg px-3.5 py-2.5 text-slate-600 hover:bg-slate-100"
          >
            Sales &amp; Profit Reports
          </a>
        </nav>

        <div class="border-t border-slate-100 p-3">
          <button
            type="button"
            (click)="logout()"
            class="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Main Area -->
      <div class="flex flex-1 flex-col">
        <header class="no-print flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <span class="font-bold text-slate-900">{{ auth.currentShop()?.name || 'Kaarobar' }}</span>
          <button
            type="button"
            (click)="logout()"
            class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
          >
            Sign Out
          </button>
        </header>

        <main class="flex-1 p-4 sm:p-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/']);
  }
}
