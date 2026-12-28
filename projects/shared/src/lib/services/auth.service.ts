import { Inject, Injectable, InjectionToken, signal } from '@angular/core';
import { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { MemberRole, Shop } from '../models/kaarobar.models';
import { getSupabaseClient } from '../supabase.client';

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export const SUPABASE_CONFIG = new InjectionToken<SupabaseConfig>('SUPABASE_CONFIG');

export interface CreateShopInput {
  name: string;
  shop_type: string;
  city?: string;
  phone?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly supabase: SupabaseClient;
  readonly session = signal<Session | null>(null);
  readonly user = signal<User | null>(null);
  readonly currentShop = signal<Shop | null>(null);
  readonly memberRole = signal<MemberRole | null>(null);
  readonly initialized = signal(false);

  private initPromise: Promise<void> | null = null;
  private loadShopPromise: Promise<void> | null = null;

  constructor(@Inject(SUPABASE_CONFIG) config: SupabaseConfig) {
    this.supabase = getSupabaseClient(config.supabaseUrl, config.supabaseAnonKey);

    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.session.set(session);
      this.user.set(session?.user ?? null);
      if (session?.user) {
        void this.loadCurrentShop();
      } else {
        this.currentShop.set(null);
        this.memberRole.set(null);
      }
    });
  }

  ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = (async () => {
        const { data } = await this.supabase.auth.getSession();
        if (data.session?.user) {
          // Verify against Supabase Auth server so deleted/revoked users don't leave a stale localStorage session
          const { data: userData, error: userError } = await this.supabase.auth.getUser();
          if (userError || !userData.user) {
            const isAuthInvalid =
              !userError ||
              userError.name === 'AuthApiError' ||
              userError.status === 400 ||
              userError.status === 401 ||
              userError.status === 403 ||
              userError.status === 404;
            if (isAuthInvalid) {
              await this.signOut();
              this.initialized.set(true);
              return;
            }
          } else {
            this.session.set(data.session);
            this.user.set(userData.user);
            await this.loadCurrentShop();
            this.initialized.set(true);
            return;
          }
        }
        this.session.set(null);
        this.user.set(null);
        this.currentShop.set(null);
        this.memberRole.set(null);
        this.initialized.set(true);
      })();
    }
    return this.initPromise;
  }

  async signIn(email: string, password: string): Promise<{ error: string | null }> {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: error.message };
    }
    this.session.set(data.session);
    this.user.set(data.user);
    await this.loadCurrentShop();
    return { error: null };
  }

  async signUpWithShop(
    email: string,
    password: string,
    shop: CreateShopInput
  ): Promise<{ error: string | null; needsEmailConfirmation: boolean }> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          pending_shop: {
            name: shop.name.trim(),
            shop_type: shop.shop_type,
            city: shop.city?.trim() || '',
            phone: shop.phone?.trim() || '',
          },
        },
      },
    });

    if (error) {
      return { error: error.message, needsEmailConfirmation: false };
    }

    if (!data.session || !data.user) {
      return { error: null, needsEmailConfirmation: true };
    }

    this.session.set(data.session);
    this.user.set(data.user);

    const shopResult = await this.createShopAndOwner(shop);
    if (shopResult.error) {
      return { error: shopResult.error, needsEmailConfirmation: false };
    }

    return { error: null, needsEmailConfirmation: false };
  }

  async createShopAndOwner(input: CreateShopInput): Promise<{ error: string | null }> {
    const user = this.user();
    if (!user) {
      return { error: 'You must be signed in to create a shop.' };
    }

    const { data: shopData, error: shopError } = await this.supabase
      .from('shops')
      .insert({
        owner_id: user.id,
        name: input.name.trim(),
        shop_type: input.shop_type,
        city: input.city?.trim() || null,
        phone: input.phone?.trim() || null,
      })
      .select('*')
      .single();

    if (shopError || !shopData) {
      if (shopError?.code === '23503') {
        await this.signOut();
        return { error: 'Your session expired or account was removed. Please sign up or sign in again.' };
      }
      return { error: shopError?.message || 'Failed to create shop.' };
    }

    const { error: memberError } = await this.supabase.from('shop_members').insert({
      shop_id: shopData.id,
      user_id: user.id,
      role: 'owner',
      is_active: true,
    });

    if (memberError) {
      return { error: memberError.message };
    }

    this.currentShop.set(shopData as Shop);
    this.memberRole.set('owner');
    return { error: null };
  }

  async loadCurrentShop(): Promise<void> {
    const user = this.user();
    if (!user) {
      this.currentShop.set(null);
      this.memberRole.set(null);
      return;
    }

    if (this.loadShopPromise) {
      return this.loadShopPromise;
    }

    this.loadShopPromise = (async () => {
      try {
        const { data } = await this.supabase
          .from('shop_members')
          .select('role, shops(*)')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .limit(1)
          .maybeSingle();

        if (data && data.shops) {
          const shop = Array.isArray(data.shops) ? data.shops[0] : data.shops;
          this.currentShop.set(shop as Shop);
          this.memberRole.set(data.role as MemberRole);
        } else {
          this.currentShop.set(null);
          this.memberRole.set(null);
        }
      } finally {
        this.loadShopPromise = null;
      }
    })();

    return this.loadShopPromise;
  }

  async resetPassword(email: string): Promise<{ error: string | null }> {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth?tab=signin`,
    });
    return { error: error?.message ?? null };
  }

  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
    this.session.set(null);
    this.user.set(null);
    this.currentShop.set(null);
    this.memberRole.set(null);
  }
}
