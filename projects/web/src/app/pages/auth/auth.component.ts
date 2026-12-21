import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from 'shared';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <div class="mx-auto w-full max-w-md">
        <a routerLink="/" class="mb-6 flex items-center justify-center gap-2.5">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 font-bold text-white shadow-sm">K</div>
          <span class="text-2xl font-extrabold text-slate-900">Kaarobar</span>
          <span class="text-base font-semibold text-teal-700">کاروبار</span>
        </a>

        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          @if (needsShopOnboarding()) {
            <h2 class="text-xl font-bold text-slate-900">Complete Your Shop Setup</h2>
            <p class="mt-1 text-sm text-slate-500">One last step before entering your Shop Dashboard.</p>

            <form class="mt-5 space-y-4" (ngSubmit)="submitShopOnly()">
              <div>
                <label class="block text-xs font-semibold text-slate-700">Shop Name *</label>
                <input
                  [(ngModel)]="shopName"
                  name="shopNameOnly"
                  required
                  placeholder="e.g. Al-Madina Karyana Store"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700">Shop Type *</label>
                <select
                  [(ngModel)]="shopType"
                  name="shopTypeOnly"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="grocery">Grocery / Karyana (کریانہ)</option>
                  <option value="stationery">Stationery / Books (اسٹیشنری)</option>
                  <option value="general">General / Utility Store</option>
                  <option value="wholesale">Wholesale / Distributor</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">City</label>
                  <input
                    [(ngModel)]="city"
                    name="cityOnly"
                    placeholder="Lahore / Karachi"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">WhatsApp Phone</label>
                  <input
                    [(ngModel)]="phone"
                    name="phoneOnly"
                    placeholder="03001234567"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              @if (errorMsg()) {
                <p class="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{{ errorMsg() }}</p>
              }
              <button
                type="submit"
                [disabled]="loading()"
                class="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {{ loading() ? 'Creating Shop...' : 'Open My Shop Dashboard' }}
              </button>
            </form>
          } @else {
            <!-- Tabs -->
            <div class="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
              <button
                type="button"
                (click)="switchTab('signin')"
                [class]="activeTab() === 'signin' ? 'rounded-lg bg-white py-2 text-slate-900 shadow-sm' : 'py-2 text-slate-500'"
              >
                Shop Login
              </button>
              <button
                type="button"
                (click)="switchTab('signup')"
                [class]="activeTab() === 'signup' ? 'rounded-lg bg-white py-2 text-teal-800 shadow-sm' : 'py-2 text-slate-500'"
              >
                7-Day Free Trial
              </button>
            </div>

            @if (infoMsg()) {
              <div class="mt-4 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {{ infoMsg() }}
              </div>
            }
            @if (errorMsg()) {
              <div class="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {{ errorMsg() }}
              </div>
            }

            @if (activeTab() === 'signin') {
              @if (forgotMode()) {
                <form class="mt-5 space-y-4" (ngSubmit)="submitForgot()">
                  <p class="text-xs text-slate-600">Enter your registered email to receive a password reset link.</p>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700">Email</label>
                    <input
                      [(ngModel)]="email"
                      name="resetEmail"
                      type="email"
                      required
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    [disabled]="loading()"
                    class="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
                  >
                    {{ loading() ? 'Sending...' : 'Send Reset Link' }}
                  </button>
                  <button
                    type="button"
                    (click)="forgotMode.set(false)"
                    class="w-full text-center text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    ← Back to Login
                  </button>
                </form>
              } @else {
                <form class="mt-5 space-y-4" (ngSubmit)="submitSignIn()">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700">Email</label>
                    <input
                      [(ngModel)]="email"
                      name="loginEmail"
                      type="email"
                      required
                      placeholder="owner@shop.com"
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <div class="flex items-center justify-between">
                      <label class="block text-xs font-semibold text-slate-700">Password</label>
                      <button
                        type="button"
                        (click)="forgotMode.set(true)"
                        class="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      [(ngModel)]="password"
                      name="loginPassword"
                      type="password"
                      required
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    [disabled]="loading()"
                    class="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                  >
                    {{ loading() ? 'Signing In...' : 'Open My Shop →' }}
                  </button>
                </form>
              }
            } @else {
              <!-- Free Trial Sign Up -->
              <form class="mt-5 space-y-3.5" (ngSubmit)="submitSignUp()">
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    [(ngModel)]="email"
                    name="regEmail"
                    type="email"
                    required
                    placeholder="you@email.com"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Password *</label>
                  <input
                    [(ngModel)]="password"
                    name="regPassword"
                    type="password"
                    minlength="6"
                    required
                    placeholder="At least 6 characters"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Shop Name *</label>
                  <input
                    [(ngModel)]="shopName"
                    name="regShopName"
                    required
                    placeholder="e.g. Bilal General Store"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700">Shop Type *</label>
                  <select
                    [(ngModel)]="shopType"
                    name="regShopType"
                    class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    <option value="grocery">Grocery / Karyana (کریانہ)</option>
                    <option value="stationery">Stationery / Books (اسٹیشنری)</option>
                    <option value="general">General / Utility Store</option>
                    <option value="wholesale">Wholesale / Distributor</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700">City</label>
                    <input
                      [(ngModel)]="city"
                      name="regCity"
                      placeholder="Lahore"
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700">WhatsApp Number</label>
                    <input
                      [(ngModel)]="phone"
                      name="regPhone"
                      placeholder="+923001234567"
                      class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  [disabled]="loading()"
                  class="w-full rounded-xl bg-teal-700 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {{ loading() ? 'Creating Your Shop...' : 'Start 7-Day Free Trial' }}
                </button>
                <p class="text-center text-[11px] text-slate-500">
                  7 days free, then PKR 1,000/month Basic. Cancel anytime.
                </p>
              </form>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class AuthComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly activeTab = signal<'signin' | 'signup'>('signin');
  readonly forgotMode = signal(false);
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly infoMsg = signal<string | null>(null);
  readonly needsShopOnboarding = signal(false);

  email = '';
  password = '';
  shopName = '';
  shopType = 'grocery';
  city = '';
  phone = '';

  async ngOnInit(): Promise<void> {
    this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      if (tab === 'signup' || tab === 'signin') {
        this.activeTab.set(tab);
      }
    });

    await this.auth.ensureInitialized();
    if (this.auth.user()) {
      if (this.auth.currentShop()) {
        await this.router.navigate(['/app/dashboard']);
      } else {
        this.needsShopOnboarding.set(true);
      }
    }
  }

  switchTab(tab: 'signin' | 'signup'): void {
    this.activeTab.set(tab);
    this.forgotMode.set(false);
    this.errorMsg.set(null);
    this.infoMsg.set(null);
  }

  async submitSignIn(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set(null);
    const { error } = await this.auth.signIn(this.email, this.password);
    this.loading.set(false);
    if (error) {
      this.errorMsg.set(error);
      return;
    }
    if (this.auth.currentShop()) {
      await this.router.navigate(['/app/dashboard']);
    } else {
      this.needsShopOnboarding.set(true);
    }
  }

  async submitSignUp(): Promise<void> {
    if (!this.shopName.trim()) {
      this.errorMsg.set('Please enter your shop name.');
      return;
    }
    this.loading.set(true);
    this.errorMsg.set(null);
    const res = await this.auth.signUpWithShop(this.email, this.password, {
      name: this.shopName,
      shop_type: this.shopType,
      city: this.city,
      phone: this.phone,
    });
    this.loading.set(false);

    if (res.error) {
      this.errorMsg.set(res.error);
      return;
    }
    if (res.needsEmailConfirmation) {
      this.infoMsg.set('Account created! Please check your email to confirm, then sign in.');
      this.activeTab.set('signin');
      return;
    }
    await this.router.navigate(['/app/dashboard']);
  }

  async submitShopOnly(): Promise<void> {
    if (!this.shopName.trim()) {
      this.errorMsg.set('Please enter your shop name.');
      return;
    }
    this.loading.set(true);
    this.errorMsg.set(null);
    const { error } = await this.auth.createShopAndOwner({
      name: this.shopName,
      shop_type: this.shopType,
      city: this.city,
      phone: this.phone,
    });
    this.loading.set(false);
    if (error) {
      this.errorMsg.set(error);
      return;
    }
    await this.router.navigate(['/app/dashboard']);
  }

  async submitForgot(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set(null);
    const { error } = await this.auth.resetPassword(this.email);
    this.loading.set(false);
    if (error) {
      this.errorMsg.set(error);
      return;
    }
    this.infoMsg.set('Password reset link sent to your email.');
    this.forgotMode.set(false);
  }
}
