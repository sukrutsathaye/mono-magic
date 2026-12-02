-- Local-only demo accounts for development and e2e tests (`supabase db reset`).
-- Hosted projects never run this file. Every account's password is "password123".

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000',
  u.id,
  'authenticated',
  'authenticated',
  u.email,
  extensions.crypt('password123', extensions.gen_salt('bf')),
  now(),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', u.role),
  jsonb_build_object('full_name', u.full_name, 'email_verified', true),
  now(),
  now(),
  '', '', '', ''
from (values
  ('11111111-1111-4111-8111-111111111111'::uuid, 'admin@reflective.local', 'admin', 'Demo Admin'),
  ('22222222-2222-4222-8222-222222222222'::uuid, 'teacher@reflective.local', 'teacher', 'Demo Teacher'),
  ('33333333-3333-4333-8333-333333333333'::uuid, 'student@reflective.local', 'student', 'Demo Student')
) as u(id, email, role, full_name);

insert into auth.identities (
  id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id, u.id::text, 'email',
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  now(), now(), now()
from auth.users as u
where u.email like '%@reflective.local';
