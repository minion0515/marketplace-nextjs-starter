-- Promote an existing auth user to Super Admin.
-- 1. Create the user by signing up or in the Supabase Auth dashboard.
-- 2. Replace the email below.
-- 3. Run this in the Supabase SQL editor.

insert into public.user_roles (user_id, role_id)
select p.id, r.id
from public.profiles p
join public.roles r on r.name = 'super_admin'
where p.email = 'admin@example.com'
on conflict do nothing;

insert into public.user_roles (user_id, role_id)
select p.id, r.id
from public.profiles p
join public.roles r on r.name = 'admin'
where p.email = 'admin@example.com'
on conflict do nothing;
