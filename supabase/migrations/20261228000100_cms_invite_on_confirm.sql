-- Join the team only once the invited email address is confirmed, so nobody can claim an invite by signing up with someone else's email.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare inv public.team_invites;
begin
  if new.email_confirmed_at is null then return new; end if;
  select * into inv from public.team_invites where lower(email) = lower(new.email);
  if found then
    insert into public.profiles (id, email, full_name, role)
    values (new.id, new.email, coalesce(inv.full_name, new.raw_user_meta_data ->> 'full_name'), inv.role)
    on conflict (id) do nothing;
    update public.team_invites set accepted_at = now() where lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function private.handle_new_user();
