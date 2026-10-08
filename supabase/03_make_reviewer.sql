-- Make your account the one that reviews contributions.
-- Run this in the Supabase dashboard -> SQL Editor (it runs as the database owner).
-- Sign up / sign in to Tipri with this email at least once first, so your profile row exists.

-- 1) SECURITY FIX: the schema lets every signed-in user update their own profile row,
--    including the `role` column, so anyone could make themselves admin from the browser.
--    This trigger blocks role changes coming through the app API. Changes made here in the
--    SQL editor (where auth.uid() is null) still work.
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'Role can only be changed by an administrator.';
  end if;
  return new;
end $$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
for each row execute function public.protect_profile_role();

-- 2) Make your account the reviewer.
--    'reviewer'  -> can open /moderation and approve / reject contributions
--    'moderator' -> same + reports and policy pages
--    'admin'     -> everything
update public.profiles
set role = 'reviewer'            -- change to 'admin' if you also want settings/reports
where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');

-- 3) Check it worked: should return one row with role = reviewer
select p.id, u.email, p.role
from public.profiles p join auth.users u on u.id = p.id
where u.email = 'YOUR_EMAIL_HERE';
