-- Marketlane foundation schema
-- Chat/messaging tables are intentionally excluded.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Identity and access
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  account_status text not null default 'active'
    check (account_status in ('active', 'suspended', 'pending')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role_id uuid not null references public.roles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, role_id)
);

create table public.role_permissions (
  role_id uuid not null references public.roles (id) on delete cascade,
  permission_id uuid not null references public.permissions (id) on delete cascade,
  primary key (role_id, permission_id)
);

-- Sellers
create table public.sellers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'suspended', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.seller_profiles (
  seller_id uuid primary key references public.sellers (id) on delete cascade,
  store_name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.seller_settings (
  seller_id uuid primary key references public.sellers (id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Catalog
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers (id) on delete restrict,
  category_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  sku text not null,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'archived')),
  base_price numeric(12, 2) not null check (base_price >= 0),
  currency text not null default 'USD',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (seller_id, sku)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  name text not null,
  price numeric(12, 2) not null check (price >= 0),
  attributes jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Inventory
create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  unique nulls not distinct (product_id, variant_id)
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  inventory_id uuid not null references public.inventory (id) on delete cascade,
  movement_type text not null
    check (movement_type in ('adjustment', 'sale', 'return', 'restock', 'reservation', 'release')),
  quantity_delta integer not null,
  reason text,
  actor_id uuid references public.profiles (id) on delete set null,
  reference_type text,
  reference_id uuid,
  created_at timestamptz not null default timezone('utc', now())
);

-- Cart
create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique nulls not distinct (cart_id, product_id, variant_id)
);

-- Customer
create table public.shipping_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text,
  full_name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  region text,
  postal_code text not null,
  country text not null default 'US',
  phone text,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  order_number text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'partially_refunded', 'refunded')),
  currency text not null default 'USD',
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  shipping_total numeric(12, 2) not null default 0 check (shipping_total >= 0),
  tax_total numeric(12, 2) not null default 0 check (tax_total >= 0),
  discount_total numeric(12, 2) not null default 0 check (discount_total >= 0),
  grand_total numeric(12, 2) not null default 0 check (grand_total >= 0),
  shipping_full_name text,
  shipping_line1 text,
  shipping_line2 text,
  shipping_city text,
  shipping_region text,
  shipping_postal_code text,
  shipping_country text,
  shipping_phone text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.seller_orders (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  seller_id uuid not null references public.sellers (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  shipping_total numeric(12, 2) not null default 0 check (shipping_total >= 0),
  grand_total numeric(12, 2) not null default 0 check (grand_total >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (order_id, seller_id)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  seller_order_id uuid not null references public.seller_orders (id) on delete cascade,
  seller_id uuid not null references public.sellers (id) on delete restrict,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null,
  sku text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  variant_details jsonb not null default '{}'::jsonb,
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  seller_order_id uuid references public.seller_orders (id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Payments
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text,
  provider_reference text,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null default 'USD',
  status text not null default 'unpaid'
    check (status in ('unpaid', 'pending', 'paid', 'failed', 'partially_refunded', 'refunded')),
  raw_event jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  amount numeric(12, 2) not null check (amount >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'succeeded', 'failed')),
  reason text,
  provider_reference text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- System
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value numeric(12, 2) not null check (discount_value >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  usage_limit integer,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Indexes
create index profiles_account_status_idx on public.profiles (account_status);
create index user_roles_role_id_idx on public.user_roles (role_id);
create index sellers_status_idx on public.sellers (status);
create index products_seller_id_idx on public.products (seller_id);
create index products_category_id_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create index product_images_product_id_idx on public.product_images (product_id);
create index product_variants_product_id_idx on public.product_variants (product_id);
create index inventory_product_id_idx on public.inventory (product_id);
create index inventory_movements_inventory_id_idx on public.inventory_movements (inventory_id);
create index cart_items_cart_id_idx on public.cart_items (cart_id);
create index shipping_addresses_user_id_idx on public.shipping_addresses (user_id);
create index orders_customer_id_idx on public.orders (customer_id);
create index orders_status_idx on public.orders (status);
create index orders_payment_status_idx on public.orders (payment_status);
create index orders_created_at_idx on public.orders (created_at);
create index seller_orders_seller_id_idx on public.seller_orders (seller_id);
create index seller_orders_order_id_idx on public.seller_orders (order_id);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_seller_id_idx on public.order_items (seller_id);
create index order_status_history_order_id_idx on public.order_status_history (order_id);
create index payments_order_id_idx on public.payments (order_id);
create index refunds_order_id_idx on public.refunds (order_id);
create index audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index notifications_user_id_idx on public.notifications (user_id);

-- updated_at triggers
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger sellers_set_updated_at before update on public.sellers
for each row execute function public.set_updated_at();
create trigger seller_profiles_set_updated_at before update on public.seller_profiles
for each row execute function public.set_updated_at();
create trigger seller_settings_set_updated_at before update on public.seller_settings
for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
create trigger product_variants_set_updated_at before update on public.product_variants
for each row execute function public.set_updated_at();
create trigger inventory_set_updated_at before update on public.inventory
for each row execute function public.set_updated_at();
create trigger carts_set_updated_at before update on public.carts
for each row execute function public.set_updated_at();
create trigger cart_items_set_updated_at before update on public.cart_items
for each row execute function public.set_updated_at();
create trigger shipping_addresses_set_updated_at before update on public.shipping_addresses
for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();
create trigger seller_orders_set_updated_at before update on public.seller_orders
for each row execute function public.set_updated_at();
create trigger payments_set_updated_at before update on public.payments
for each row execute function public.set_updated_at();
create trigger refunds_set_updated_at before update on public.refunds
for each row execute function public.set_updated_at();
create trigger coupons_set_updated_at before update on public.coupons
for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

-- Authorization helpers
create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.name = role_name
  );
$$;

create or replace function public.has_permission(permission_key text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('super_admin')
    or exists (
      select 1
      from public.user_roles ur
      join public.role_permissions rp on rp.role_id = ur.role_id
      join public.permissions p on p.id = rp.permission_id
      where ur.user_id = auth.uid()
        and p.key = permission_key
    );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('super_admin')
    or public.has_role('admin')
    or public.has_role('manager');
$$;

create or replace function public.current_seller_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.id
  from public.sellers s
  where s.user_id = auth.uid()
  limit 1;
$$;

create or replace function public.is_approved_seller()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.sellers s
    where s.user_id = auth.uid()
      and s.status = 'approved'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  customer_role_id uuid;
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );

  select id into customer_role_id
  from public.roles
  where name = 'customer';

  if customer_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, customer_role_id);
  end if;

  insert into public.carts (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.sellers enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.seller_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.shipping_addresses enable row level security;
alter table public.orders enable row level security;
alter table public.seller_orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.audit_logs enable row level security;
alter table public.coupons enable row level security;
alter table public.notifications enable row level security;
alter table public.site_settings enable row level security;

-- Profiles
create policy profiles_select_own_or_staff
on public.profiles for select
using (id = auth.uid() or public.has_permission('users.manage') or public.is_staff());

create policy profiles_update_own
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

create policy profiles_staff_update
on public.profiles for update
using (public.has_permission('users.manage'))
with check (public.has_permission('users.manage'));

-- Roles and permissions: readable by authenticated users, writable by super admin
create policy roles_read_authenticated
on public.roles for select
to authenticated
using (true);

create policy permissions_read_authenticated
on public.permissions for select
to authenticated
using (true);

create policy user_roles_select_own_or_staff
on public.user_roles for select
using (user_id = auth.uid() or public.has_permission('users.manage') or public.has_permission('roles.manage'));

create policy role_permissions_read_authenticated
on public.role_permissions for select
to authenticated
using (true);

create policy roles_manage_super_admin
on public.roles for all
using (public.has_permission('roles.manage'))
with check (public.has_permission('roles.manage'));

create policy permissions_manage_super_admin
on public.permissions for all
using (public.has_permission('roles.manage'))
with check (public.has_permission('roles.manage'));

create policy user_roles_manage_staff
on public.user_roles for all
using (public.has_permission('users.manage') or public.has_permission('roles.manage'))
with check (public.has_permission('users.manage') or public.has_permission('roles.manage'));

create policy role_permissions_manage_super_admin
on public.role_permissions for all
using (public.has_permission('roles.manage'))
with check (public.has_permission('roles.manage'));

-- Sellers
create policy sellers_select_own_staff_or_approved
on public.sellers for select
using (
  user_id = auth.uid()
  or public.has_permission('sellers.manage')
  or public.is_staff()
  or status = 'approved'
);

create policy sellers_insert_own
on public.sellers for insert
with check (user_id = auth.uid());

create policy sellers_update_staff
on public.sellers for update
using (public.has_permission('sellers.manage'))
with check (public.has_permission('sellers.manage'));

create policy seller_profiles_select_visible
on public.seller_profiles for select
using (
  seller_id = public.current_seller_id()
  or public.has_permission('sellers.manage')
  or public.is_staff()
  or exists (
    select 1 from public.sellers s
    where s.id = seller_id and s.status = 'approved'
  )
);

create policy seller_profiles_write_own_or_staff
on public.seller_profiles for all
using (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('sellers.manage')
)
with check (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('sellers.manage')
);

create policy seller_settings_own_or_staff
on public.seller_settings for all
using (
  seller_id = public.current_seller_id()
  or public.has_permission('sellers.manage')
)
with check (
  seller_id = public.current_seller_id()
  or public.has_permission('sellers.manage')
);

-- Catalog
create policy categories_public_read
on public.categories for select
using (is_active or public.has_permission('categories.manage') or public.is_staff());

create policy categories_manage_staff
on public.categories for all
using (public.has_permission('categories.manage'))
with check (public.has_permission('categories.manage'));

create policy products_public_or_owner_read
on public.products for select
using (
  status = 'active'
  or seller_id = public.current_seller_id()
  or public.has_permission('products.manage')
  or public.is_staff()
);

create policy products_seller_write
on public.products for all
using (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('products.manage')
)
with check (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('products.manage')
);

create policy product_images_read
on public.product_images for select
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        p.status = 'active'
        or p.seller_id = public.current_seller_id()
        or public.has_permission('products.manage')
        or public.is_staff()
      )
  )
);

create policy product_images_write
on public.product_images for all
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        (p.seller_id = public.current_seller_id() and public.is_approved_seller())
        or public.has_permission('products.manage')
      )
  )
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        (p.seller_id = public.current_seller_id() and public.is_approved_seller())
        or public.has_permission('products.manage')
      )
  )
);

create policy product_variants_read
on public.product_variants for select
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        (p.status = 'active' and is_active)
        or p.seller_id = public.current_seller_id()
        or public.has_permission('products.manage')
        or public.is_staff()
      )
  )
);

create policy product_variants_write
on public.product_variants for all
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        (p.seller_id = public.current_seller_id() and public.is_approved_seller())
        or public.has_permission('products.manage')
      )
  )
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (
        (p.seller_id = public.current_seller_id() and public.is_approved_seller())
        or public.has_permission('products.manage')
      )
  )
);

-- Inventory: never public
create policy inventory_owner_or_staff
on public.inventory for select
using (
  public.has_permission('inventory.manage')
  or public.is_staff()
  or exists (
    select 1 from public.products p
    where p.id = product_id
      and p.seller_id = public.current_seller_id()
  )
);

create policy inventory_write_owner_or_staff
on public.inventory for all
using (
  public.has_permission('inventory.manage')
  or (
    public.is_approved_seller()
    and exists (
      select 1 from public.products p
      where p.id = product_id
        and p.seller_id = public.current_seller_id()
    )
  )
)
with check (
  public.has_permission('inventory.manage')
  or (
    public.is_approved_seller()
    and exists (
      select 1 from public.products p
      where p.id = product_id
        and p.seller_id = public.current_seller_id()
    )
  )
);

create policy inventory_movements_owner_or_staff
on public.inventory_movements for select
using (
  public.has_permission('inventory.manage')
  or public.is_staff()
  or exists (
    select 1
    from public.inventory i
    join public.products p on p.id = i.product_id
    where i.id = inventory_id
      and p.seller_id = public.current_seller_id()
  )
);

create policy inventory_movements_write_owner_or_staff
on public.inventory_movements for insert
with check (
  public.has_permission('inventory.manage')
  or (
    public.is_approved_seller()
    and exists (
      select 1
      from public.inventory i
      join public.products p on p.id = i.product_id
      where i.id = inventory_id
        and p.seller_id = public.current_seller_id()
    )
  )
);

-- Cart and addresses: owner only
create policy carts_owner_all
on public.carts for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy cart_items_owner_all
on public.cart_items for all
using (
  exists (
    select 1 from public.carts c
    where c.id = cart_id and c.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.carts c
    where c.id = cart_id and c.user_id = auth.uid()
  )
);

create policy shipping_addresses_owner_all
on public.shipping_addresses for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Orders
create policy orders_customer_or_staff_read
on public.orders for select
using (
  customer_id = auth.uid()
  or public.has_permission('orders.manage')
  or public.is_staff()
);

create policy orders_customer_insert
on public.orders for insert
with check (customer_id = auth.uid());

create policy orders_staff_update
on public.orders for update
using (public.has_permission('orders.manage') or public.is_staff())
with check (public.has_permission('orders.manage') or public.is_staff());

create policy seller_orders_visible
on public.seller_orders for select
using (
  seller_id = public.current_seller_id()
  or public.has_permission('orders.manage')
  or public.is_staff()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
);

create policy seller_orders_seller_update
on public.seller_orders for update
using (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('orders.manage')
)
with check (
  (seller_id = public.current_seller_id() and public.is_approved_seller())
  or public.has_permission('orders.manage')
);

create policy order_items_visible
on public.order_items for select
using (
  seller_id = public.current_seller_id()
  or public.has_permission('orders.manage')
  or public.is_staff()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
);

create policy order_status_history_visible
on public.order_status_history for select
using (
  public.has_permission('orders.manage')
  or public.is_staff()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
  or exists (
    select 1 from public.seller_orders so
    where so.id = seller_order_id
      and so.seller_id = public.current_seller_id()
  )
);

-- Payments: customer sees own order payments; staff see all. Sellers do not see other sellers' payment records.
create policy payments_customer_or_staff
on public.payments for select
using (
  public.has_permission('payments.manage')
  or public.is_staff()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
);

create policy refunds_customer_or_staff
on public.refunds for select
using (
  public.has_permission('payments.manage')
  or public.is_staff()
  or exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  )
);

-- System
create policy audit_logs_staff_read
on public.audit_logs for select
using (public.has_permission('users.manage') or public.has_role('super_admin') or public.has_role('admin'));

create policy coupons_staff_manage
on public.coupons for all
using (public.has_permission('settings.manage') or public.is_staff())
with check (public.has_permission('settings.manage') or public.is_staff());

create policy coupons_public_active_read
on public.coupons for select
using (is_active = true);

create policy notifications_owner
on public.notifications for select
using (user_id = auth.uid());

create policy notifications_owner_update
on public.notifications for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy site_settings_public_read
on public.site_settings for select
using (true);

create policy site_settings_manage
on public.site_settings for all
using (public.has_permission('settings.manage'))
with check (public.has_permission('settings.manage'));

-- Storage for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy product_images_public_read
on storage.objects for select
using (bucket_id = 'product-images');

create policy product_images_seller_write
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and (
    public.has_permission('products.manage')
    or public.is_approved_seller()
  )
);

create policy product_images_seller_update
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and (
    public.has_permission('products.manage')
    or public.is_approved_seller()
  )
)
with check (
  bucket_id = 'product-images'
  and (
    public.has_permission('products.manage')
    or public.is_approved_seller()
  )
);

grant execute on function public.has_role(text) to authenticated, anon;
grant execute on function public.has_permission(text) to authenticated, anon;
grant execute on function public.is_staff() to authenticated, anon;
grant execute on function public.current_seller_id() to authenticated, anon;
grant execute on function public.is_approved_seller() to authenticated, anon;
