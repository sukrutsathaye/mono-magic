-- Copy the role a user picked at sign-up into app_metadata.
--
-- The sign-up form sends `options.data.requested_role` ("student" or "teacher"), which
-- Supabase stores in raw_user_meta_data. Users can edit user_metadata later, so the API
-- never trusts it; this trigger copies the value once, at insert time, into
-- raw_app_meta_data, which only the service role can change. Anything else, including
-- "admin", falls back to "student": admins are created by seed or promotion only.
-- A role already present in raw_app_meta_data (set by the seed or the service role)
-- is kept, since only trusted callers can write that column.

create or replace function reflective.set_requested_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := lower(coalesce(new.raw_user_meta_data ->> 'requested_role', ''));
begin
  if new.raw_app_meta_data ? 'role' then
    return new;
  end if;
  new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object(
      'role',
      case when requested in ('student', 'teacher') then requested else 'student' end
    );
  return new;
end;
$$;

revoke all on function reflective.set_requested_role() from public, anon, authenticated;

create trigger on_auth_user_created_set_role
  before insert on auth.users
  for each row execute function reflective.set_requested_role();
