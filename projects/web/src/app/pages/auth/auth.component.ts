import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from 'shared';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css',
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

  readonly shopTypes = [
    { value: 'grocery', label: 'Grocery / Karyana (کریانہ)' },
    { value: 'stationery', label: 'Stationery / Books (اسٹیشنری)' },
    { value: 'general', label: 'General / Utility Store' },
    { value: 'wholesale', label: 'Wholesale / Distributor' },
    { value: 'other', label: 'Other' },
  ];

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
    const currentUser = this.auth.user();
    if (currentUser) {
      if (this.auth.currentShop()) {
        await this.router.navigate(['/app/dashboard'], { replaceUrl: true });
      } else {
        this.prefillPendingShop();
        this.needsShopOnboarding.set(true);
      }
    }
  }

  private prefillPendingShop(): void {
    const pending = this.auth.user()?.user_metadata?.['pending_shop'] as
      | { name?: string; shop_type?: string; city?: string; phone?: string }
      | undefined;
    if (!pending) return;
    if (!this.shopName && pending.name) this.shopName = pending.name;
    if (pending.shop_type) this.shopType = pending.shop_type;
    if (!this.city && pending.city) this.city = pending.city;
    if (!this.phone && pending.phone) this.phone = pending.phone;
  }

  async signOutAndReset(): Promise<void> {
    this.loading.set(true);
    await this.auth.signOut();
    this.needsShopOnboarding.set(false);
    this.errorMsg.set(null);
    this.infoMsg.set(null);
    this.loading.set(false);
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
      await this.router.navigate(['/app/dashboard'], { replaceUrl: true });
    } else {
      this.prefillPendingShop();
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
    await this.router.navigate(['/app/dashboard'], { replaceUrl: true });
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
      if (!this.auth.user()) {
        this.needsShopOnboarding.set(false);
      }
      return;
    }
    await this.router.navigate(['/app/dashboard'], { replaceUrl: true });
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
