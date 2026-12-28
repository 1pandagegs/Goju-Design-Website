create policy "admins update invites" on public.team_invites for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- People can edit their own name; only admins can change roles.
create policy "people update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create or replace function private.guard_role() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from old.role and not private.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end;
$$;
revoke execute on function private.guard_role() from public, anon, authenticated;
create trigger profiles_guard_role before update on public.profiles for each row execute function private.guard_role();

-- Inviting someone who already has a confirmed account gives them access straight away.
create or replace function private.apply_invite() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  select u.id, u.email, coalesce(new.full_name, u.raw_user_meta_data ->> 'full_name'), new.role
  from auth.users u where lower(u.email) = lower(new.email) and u.email_confirmed_at is not null
  on conflict (id) do nothing;
  if found then
    update public.team_invites set accepted_at = now() where email = new.email and accepted_at is null;
  end if;
  return null;
end;
$$;
revoke execute on function private.apply_invite() from public, anon, authenticated;
create trigger team_invites_apply after insert or update of role, invited_at on public.team_invites for each row execute function private.apply_invite();
