insert into public.roles (name, description) values
  ('super_admin', 'Full system access'),
  ('admin', 'Operational administration assigned by Super Admin'),
  ('manager', 'Assigned products, orders, inventory, and reports'),
  ('seller', 'Own seller profile, catalog, fulfillment, and sales analytics'),
  ('customer', 'Storefront shopping and own account records')
on conflict (name) do nothing;

insert into public.permissions (key, description) values
  ('users.manage', 'Search users, assign roles, and manage account status'),
  ('roles.manage', 'Manage roles and permission mappings'),
  ('sellers.manage', 'Review and manage seller status'),
  ('products.manage', 'Manage marketplace products'),
  ('categories.manage', 'Manage product categories'),
  ('orders.manage', 'Manage marketplace orders'),
  ('inventory.manage', 'Manage marketplace inventory'),
  ('payments.manage', 'Review payments and refunds'),
  ('analytics.global', 'View marketplace-wide order analytics'),
  ('analytics.seller', 'View own seller analytics'),
  ('settings.manage', 'Manage approved site settings'),
  ('seller.own', 'Manage own seller catalog, orders, and stock')
on conflict (key) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on true
where r.name = 'super_admin'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'users.manage',
  'sellers.manage',
  'products.manage',
  'categories.manage',
  'orders.manage',
  'inventory.manage',
  'payments.manage',
  'analytics.global',
  'settings.manage'
)
where r.name = 'admin'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in (
  'products.manage',
  'orders.manage',
  'inventory.manage',
  'analytics.global'
)
where r.name = 'manager'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key in ('seller.own', 'analytics.seller')
where r.name = 'seller'
on conflict do nothing;

insert into public.site_settings (key, value) values
  ('currency', '"USD"'::jsonb),
  ('business_timezone', '"America/New_York"'::jsonb),
  ('guest_checkout', 'false'::jsonb),
  ('seller_approval_required', 'true'::jsonb)
on conflict (key) do nothing;
