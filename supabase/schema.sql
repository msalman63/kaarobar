-- ============================================================================
-- Kaarobar (کاروبار) — Multi-Tenant SaaS Database Schema & RLS
-- Target: Supabase (PostgreSQL 15+)
-- Rules:
--   1. Every business table has shop_id (indexed) + RLS via is_shop_member(shop_id).
--   2. No deprecated auth.role(); always use TO authenticated + (select auth.uid()).
--   3. All RPCs use SECURITY INVOKER with explicit search_path = ''.
--   4. sale_items snapshots unit_price & cost_price so daily price edits never mutate history.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. SHOPS & MEMBERSHIPS (Multi-Tenant Root)
-- ----------------------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  name text not null,
  shop_type text not null default 'grocery', -- grocery, stationery, wholesale, general, other
  city text,
  phone text,
  plan_tier text not null default 'trial' check (plan_tier in ('trial', 'basic', 'pro', 'growth')),
  subscription_status text not null default 'trialing' check (subscription_status in ('trialing', 'active', 'past_due', 'canceled')),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  rtl_enabled boolean not null default false,
  workers_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shops_owner_id on public.shops(owner_id);

create table if not exists public.shop_members (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager', 'cashier')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (shop_id, user_id)
);

create index if not exists idx_shop_members_user_id on public.shop_members(user_id);
create index if not exists idx_shop_members_shop_id on public.shop_members(shop_id);

-- Helper function: checks if current authenticated user is an active member of p_shop_id
create or replace function public.is_shop_member(p_shop_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.shop_members sm
    where sm.shop_id = p_shop_id
      and sm.user_id = (select auth.uid())
      and sm.is_active = true
  );
$$;

-- Helper function: checks if current authenticated user is owner/manager of p_shop_id
create or replace function public.is_shop_admin(p_shop_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.shop_members sm
    where sm.shop_id = p_shop_id
      and sm.user_id = (select auth.uid())
      and sm.is_active = true
      and sm.role in ('owner', 'manager')
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. PRODUCTS (Dual-Unit: Base Unit + Optional Wholesale Pack / Peti / Tray)
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  name_ur text,                               -- Optional; UI renders coalesce(name_ur, name)
  sku text,
  barcode text,
  image_url text,                             -- Optional compact thumbnail path
  base_unit text not null default 'Piece',    -- Piece, Egg, Bottle, Kg, Dozen, Copy
  cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
  retail_price numeric(12, 2) not null default 0 check (retail_price >= 0),
  stock_qty numeric(12, 3) not null default 0, -- Always stored in base units
  low_stock_threshold numeric(12, 3) not null default 10,
  has_pack boolean not null default false,
  pack_name text,                             -- Tray, Peti, Pack, Carton
  pack_size numeric(12, 3) check (pack_size is null or pack_size > 0),
  pack_price numeric(12, 2) check (pack_price is null or pack_price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_shop_name on public.products(shop_id, name);
create index if not exists idx_products_shop_barcode on public.products(shop_id, barcode) where barcode is not null;

-- ----------------------------------------------------------------------------
-- 3. CUSTOMERS & SUPPLIERS (Owner-Blind PII Ready + Udhaar Balances)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  name_ur text,
  phone_encrypted text,                       -- Client-side encrypted phone
  phone_last4 text,                           -- Last 4 digits for quick UI lookup
  notes_encrypted text,
  is_wholesale boolean not null default false,
  udhaar_balance numeric(12, 2) not null default 0, -- Positive = customer owes shop
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_shop_id on public.customers(shop_id);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  phone_encrypted text,
  phone_last4 text,
  notes_encrypted text,
  payable_balance numeric(12, 2) not null default 0, -- Positive = shop owes supplier
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_suppliers_shop_id on public.suppliers(shop_id);

-- ----------------------------------------------------------------------------
-- 4. SALES & SALE ITEMS (Saved Slips + Price/Cost Snapshots)
-- ----------------------------------------------------------------------------
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  slip_number text not null,
  customer_id uuid references public.customers(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete restrict,
  sale_type text not null default 'retail' check (sale_type in ('retail', 'wholesale')),
  subtotal numeric(12, 2) not null default 0,
  discount numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null default 0,
  paid_amount numeric(12, 2) not null default 0,
  udhaar_amount numeric(12, 2) not null default 0,
  payment_method text not null default 'cash' check (payment_method in ('cash', 'jazzcash', 'easypaisa', 'bank', 'udhaar')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_shop_created on public.sales(shop_id, created_at desc);
create index if not exists idx_sales_customer_id on public.sales(customer_id) where customer_id is not null;

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_mode text not null default 'base' check (unit_mode in ('base', 'pack')),
  unit_label_snapshot text not null,          -- e.g. 'Piece' or 'Tray (30)'
  quantity numeric(12, 3) not null check (quantity > 0),
  base_units_deducted numeric(12, 3) not null check (base_units_deducted > 0),
  unit_price_snapshot numeric(12, 2) not null, -- Locked price at sale time
  cost_price_snapshot numeric(12, 2) not null, -- Locked cost per sold unit at sale time
  line_total numeric(12, 2) not null
);

create index if not exists idx_sale_items_sale_id on public.sale_items(sale_id);
create index if not exists idx_sale_items_shop_id on public.sale_items(shop_id);

-- ----------------------------------------------------------------------------
-- 5. PURCHASES & SUPPLIER PARCHI (Stock In + Supplier Udhaar)
-- ----------------------------------------------------------------------------
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  parchi_number text,                         -- Supplier's manual bill/parchi number
  total_amount numeric(12, 2) not null default 0,
  paid_amount numeric(12, 2) not null default 0,
  credit_amount numeric(12, 2) not null default 0,
  payment_method text not null default 'cash' check (payment_method in ('cash', 'jazzcash', 'easypaisa', 'bank', 'udhaar')),
  notes text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_purchases_shop_created on public.purchases(shop_id, created_at desc);
create index if not exists idx_purchases_supplier_id on public.purchases(supplier_id) where supplier_id is not null;

create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  quantity_base_units numeric(12, 3) not null check (quantity_base_units > 0),
  unit_cost numeric(12, 2) not null check (unit_cost >= 0),
  line_total numeric(12, 2) not null
);

create index if not exists idx_purchase_items_purchase_id on public.purchase_items(purchase_id);
create index if not exists idx_purchase_items_shop_id on public.purchase_items(shop_id);
create index if not exists idx_purchase_items_product_id on public.purchase_items(product_id) where product_id is not null;
create index if not exists idx_purchases_created_by on public.purchases(created_by);
create index if not exists idx_sale_items_product_id on public.sale_items(product_id) where product_id is not null;
create index if not exists idx_sales_created_by on public.sales(created_by);
create index if not exists idx_udhaar_ledger_created_by on public.udhaar_ledger(created_by);

-- ----------------------------------------------------------------------------
-- 6. UNIFIED UDHAAR LEDGER (Customer Receivables & Supplier Payables)
-- ----------------------------------------------------------------------------
create table if not exists public.udhaar_ledger (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  party_type text not null check (party_type in ('customer', 'supplier')),
  customer_id uuid references public.customers(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete cascade,
  entry_type text not null check (entry_type in ('sale_credit', 'customer_payment', 'purchase_credit', 'supplier_payment', 'adjustment')),
  amount numeric(12, 2) not null check (amount > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'jazzcash', 'easypaisa', 'bank', 'udhaar')),
  reference_id uuid,                          -- Optional sale_id or purchase_id
  note_encrypted text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (
    (party_type = 'customer' and customer_id is not null and supplier_id is null) or
    (party_type = 'supplier' and supplier_id is not null and customer_id is null)
  )
);

create index if not exists idx_udhaar_ledger_shop_created on public.udhaar_ledger(shop_id, created_at desc);
create index if not exists idx_udhaar_ledger_customer on public.udhaar_ledger(customer_id) where customer_id is not null;
create index if not exists idx_udhaar_ledger_supplier on public.udhaar_ledger(supplier_id) where supplier_id is not null;

-- ----------------------------------------------------------------------------
-- 7. OPTIONAL WORKERS & SALARIES MODULE
-- ----------------------------------------------------------------------------
create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  phone_last4 text,
  role_title text default 'Helper',
  monthly_salary numeric(12, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_workers_shop_id on public.workers(shop_id);

create table if not exists public.worker_salaries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  worker_id uuid not null references public.workers(id) on delete cascade,
  month_year text not null,                   -- e.g. '2026-12'
  amount_paid numeric(12, 2) not null check (amount_paid > 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'jazzcash', 'easypaisa', 'bank')),
  paid_at timestamptz not null default now(),
  note text
);

create index if not exists idx_worker_salaries_shop_id on public.worker_salaries(shop_id);
create index if not exists idx_worker_salaries_worker_id on public.worker_salaries(worker_id);

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.shops enable row level security;
alter table public.shop_members enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.suppliers enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.udhaar_ledger enable row level security;
alter table public.workers enable row level security;
alter table public.worker_salaries enable row level security;

-- SHOPS
create policy "shops_select_member" on public.shops
  for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_shop_member(id));

create policy "shops_insert_owner" on public.shops
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "shops_update_admin" on public.shops
  for update to authenticated
  using (public.is_shop_admin(id))
  with check (public.is_shop_admin(id));

-- SHOP MEMBERS
create policy "shop_members_select" on public.shop_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_shop_member(shop_id));

create policy "shop_members_insert_owner" on public.shop_members
  for insert to authenticated
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = (select auth.uid())
    )
    or public.is_shop_admin(shop_id)
  );

create policy "shop_members_update_admin" on public.shop_members
  for update to authenticated
  using (public.is_shop_admin(shop_id))
  with check (public.is_shop_admin(shop_id));

create policy "shop_members_delete_admin" on public.shop_members
  for delete to authenticated
  using (public.is_shop_admin(shop_id));

-- MACRO-STYLE PER-TABLE TENANT ISOLATION POLICIES
-- PRODUCTS
create policy "products_select" on public.products for select to authenticated using (public.is_shop_member(shop_id));
create policy "products_insert" on public.products for insert to authenticated with check (public.is_shop_member(shop_id));
create policy "products_update" on public.products for update to authenticated using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));
create policy "products_delete" on public.products for delete to authenticated using (public.is_shop_admin(shop_id));

-- CUSTOMERS
create policy "customers_select" on public.customers for select to authenticated using (public.is_shop_member(shop_id));
create policy "customers_insert" on public.customers for insert to authenticated with check (public.is_shop_member(shop_id));
create policy "customers_update" on public.customers for update to authenticated using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));
create policy "customers_delete" on public.customers for delete to authenticated using (public.is_shop_admin(shop_id));

-- SUPPLIERS
create policy "suppliers_select" on public.suppliers for select to authenticated using (public.is_shop_member(shop_id));
create policy "suppliers_insert" on public.suppliers for insert to authenticated with check (public.is_shop_member(shop_id));
create policy "suppliers_update" on public.suppliers for update to authenticated using (public.is_shop_member(shop_id)) with check (public.is_shop_member(shop_id));
create policy "suppliers_delete" on public.suppliers for delete to authenticated using (public.is_shop_admin(shop_id));

-- SALES & SALE ITEMS
create policy "sales_select" on public.sales for select to authenticated using (public.is_shop_member(shop_id));
create policy "sales_insert" on public.sales for insert to authenticated with check (public.is_shop_member(shop_id));
create policy "sales_update" on public.sales for update to authenticated using (public.is_shop_admin(shop_id)) with check (public.is_shop_admin(shop_id));

create policy "sale_items_select" on public.sale_items for select to authenticated using (public.is_shop_member(shop_id));
create policy "sale_items_insert" on public.sale_items for insert to authenticated with check (public.is_shop_member(shop_id));

-- PURCHASES & PURCHASE ITEMS
create policy "purchases_select" on public.purchases for select to authenticated using (public.is_shop_member(shop_id));
create policy "purchases_insert" on public.purchases for insert to authenticated with check (public.is_shop_member(shop_id));
create policy "purchases_update" on public.purchases for update to authenticated using (public.is_shop_admin(shop_id)) with check (public.is_shop_admin(shop_id));

create policy "purchase_items_select" on public.purchase_items for select to authenticated using (public.is_shop_member(shop_id));
create policy "purchase_items_insert" on public.purchase_items for insert to authenticated with check (public.is_shop_member(shop_id));

-- UDHAAR LEDGER
create policy "udhaar_ledger_select" on public.udhaar_ledger for select to authenticated using (public.is_shop_member(shop_id));
create policy "udhaar_ledger_insert" on public.udhaar_ledger for insert to authenticated with check (public.is_shop_member(shop_id));

-- WORKERS & SALARIES
create policy "workers_select" on public.workers for select to authenticated using (public.is_shop_member(shop_id));
create policy "workers_insert" on public.workers for insert to authenticated with check (public.is_shop_admin(shop_id));
create policy "workers_update" on public.workers for update to authenticated using (public.is_shop_admin(shop_id)) with check (public.is_shop_admin(shop_id));
create policy "workers_delete" on public.workers for delete to authenticated using (public.is_shop_admin(shop_id));

create policy "worker_salaries_select" on public.worker_salaries for select to authenticated using (public.is_shop_member(shop_id));
create policy "worker_salaries_insert" on public.worker_salaries for insert to authenticated with check (public.is_shop_admin(shop_id));

-- ----------------------------------------------------------------------------
-- 9. ATOMIC POS SALE RPC (Deducts Stock, Snapshots Prices, Logs Udhaar)
-- ----------------------------------------------------------------------------
create or replace function public.create_sale_with_items(
  p_shop_id uuid,
  p_slip_number text,
  p_customer_id uuid,
  p_sale_type text,
  p_discount numeric,
  p_paid_amount numeric,
  p_payment_method text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_sale_id uuid;
  v_subtotal numeric(12, 2) := 0;
  v_total numeric(12, 2) := 0;
  v_udhaar numeric(12, 2) := 0;
  v_item jsonb;
  v_prod record;
  v_qty numeric(12, 3);
  v_unit_mode text;
  v_deduct numeric(12, 3);
  v_unit_price numeric(12, 2);
  v_unit_cost numeric(12, 2);
  v_unit_label text;
  v_line_total numeric(12, 2);
begin
  if not public.is_shop_member(p_shop_id) then
    raise exception 'Access denied for shop %', p_shop_id;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must contain at least one item';
  end if;

  -- Pre-calculate subtotal and validate products
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::numeric(12, 3);
    v_unit_mode := coalesce(v_item->>'unit_mode', 'base');

    select * into v_prod
    from public.products
    where id = (v_item->>'product_id')::uuid
      and shop_id = p_shop_id
    for update;

    if not found then
      raise exception 'Product not found in shop';
    end if;

    if v_unit_mode = 'pack' and v_prod.has_pack and v_prod.pack_size is not null then
      v_unit_price := coalesce(v_prod.pack_price, v_prod.retail_price * v_prod.pack_size);
    else
      v_unit_price := v_prod.retail_price;
    end if;

    v_subtotal := v_subtotal + round(v_qty * v_unit_price, 2);
  end loop;

  v_total := greatest(0, v_subtotal - coalesce(p_discount, 0));
  v_udhaar := greatest(0, v_total - coalesce(p_paid_amount, 0));

  if v_udhaar > 0 and p_customer_id is null then
    raise exception 'Customer is required when sale has remaining udhaar';
  end if;

  insert into public.sales (
    shop_id, slip_number, customer_id, created_by, sale_type,
    subtotal, discount, total_amount, paid_amount, udhaar_amount, payment_method, notes
  ) values (
    p_shop_id, p_slip_number, p_customer_id, (select auth.uid()), p_sale_type,
    v_subtotal, coalesce(p_discount, 0), v_total, coalesce(p_paid_amount, 0), v_udhaar, p_payment_method, p_notes
  ) returning id into v_sale_id;

  -- Insert sale_items snapshots and deduct base_units from products.stock_qty
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::numeric(12, 3);
    v_unit_mode := coalesce(v_item->>'unit_mode', 'base');

    select * into v_prod
    from public.products
    where id = (v_item->>'product_id')::uuid
      and shop_id = p_shop_id;

    if v_unit_mode = 'pack' and v_prod.has_pack and v_prod.pack_size is not null then
      v_deduct := v_qty * v_prod.pack_size;
      v_unit_price := coalesce(v_prod.pack_price, v_prod.retail_price * v_prod.pack_size);
      v_unit_cost := v_prod.cost_price * v_prod.pack_size;
      v_unit_label := coalesce(v_prod.pack_name, 'Pack') || ' (' || v_prod.pack_size::text || ')';
    else
      v_deduct := v_qty;
      v_unit_price := v_prod.retail_price;
      v_unit_cost := v_prod.cost_price;
      v_unit_label := v_prod.base_unit;
    end if;

    v_line_total := round(v_qty * v_unit_price, 2);

    insert into public.sale_items (
      shop_id, sale_id, product_id, product_name_snapshot, unit_mode,
      unit_label_snapshot, quantity, base_units_deducted,
      unit_price_snapshot, cost_price_snapshot, line_total
    ) values (
      p_shop_id, v_sale_id, v_prod.id, v_prod.name, v_unit_mode,
      v_unit_label, v_qty, v_deduct,
      v_unit_price, v_unit_cost, v_line_total
    );

    update public.products
    set stock_qty = stock_qty - v_deduct,
        updated_at = now()
    where id = v_prod.id;
  end loop;

  -- Record udhaar if unpaid balance remains
  if v_udhaar > 0 then
    insert into public.udhaar_ledger (
      shop_id, party_type, customer_id, entry_type, amount, payment_method, reference_id, created_by
    ) values (
      p_shop_id, 'customer', p_customer_id, 'sale_credit', v_udhaar, 'udhaar', v_sale_id, (select auth.uid())
    );

    update public.customers
    set udhaar_balance = udhaar_balance + v_udhaar,
        updated_at = now()
    where id = p_customer_id and shop_id = p_shop_id;
  end if;

  return v_sale_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- 10. ATOMIC UDHAAR PAYMENT RPC (Customer Receivable or Supplier Payable)
-- ----------------------------------------------------------------------------
create or replace function public.record_udhaar_payment(
  p_shop_id uuid,
  p_party_type text,
  p_party_id uuid,
  p_amount numeric,
  p_payment_method text,
  p_note_encrypted text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_ledger_id uuid;
begin
  if not public.is_shop_member(p_shop_id) then
    raise exception 'Access denied for shop %', p_shop_id;
  end if;

  if p_amount <= 0 then
    raise exception 'Payment amount must be greater than zero';
  end if;

  if p_party_type = 'customer' then
    insert into public.udhaar_ledger (
      shop_id, party_type, customer_id, entry_type, amount, payment_method, note_encrypted, created_by
    ) values (
      p_shop_id, 'customer', p_party_id, 'customer_payment', p_amount, p_payment_method, p_note_encrypted, (select auth.uid())
    ) returning id into v_ledger_id;

    update public.customers
    set udhaar_balance = udhaar_balance - p_amount,
        updated_at = now()
    where id = p_party_id and shop_id = p_shop_id;

  elsif p_party_type = 'supplier' then
    insert into public.udhaar_ledger (
      shop_id, party_type, supplier_id, entry_type, amount, payment_method, note_encrypted, created_by
    ) values (
      p_shop_id, 'supplier', p_party_id, 'supplier_payment', p_amount, p_payment_method, p_note_encrypted, (select auth.uid())
    ) returning id into v_ledger_id;

    update public.suppliers
    set payable_balance = payable_balance - p_amount,
        updated_at = now()
    where id = p_party_id and shop_id = p_shop_id;
  else
    raise exception 'Invalid party_type: %', p_party_type;
  end if;

  return v_ledger_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- 11. STORAGE BUCKET & RLS FOR OPTIONAL PRODUCT THUMBNAILS
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', false)
on conflict (id) do nothing;

create policy "product_images_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_shop_member(((storage.foldername(name))[1])::uuid)
  );

create policy "product_images_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and public.is_shop_member(((storage.foldername(name))[1])::uuid)
  );

create policy "product_images_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_shop_member(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'product-images'
    and public.is_shop_member(((storage.foldername(name))[1])::uuid)
  );

create policy "product_images_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'product-images'
    and public.is_shop_admin(((storage.foldername(name))[1])::uuid)
  );
