-- Keep the access helpers out of the public API (/rest/v1/rpc). Policies keep working: they reference the functions directly.
create schema if not exists private;
grant usage on schema private to anon, authenticated;
alter function public.is_team() set schema private;
alter function public.is_admin() set schema private;
alter function public.handle_new_user() set schema private;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.is_team() from public;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_team() to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
