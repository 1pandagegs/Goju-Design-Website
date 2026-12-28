-- Brand kit templates that automations (n8n) can use: a background image, a layout card (JSON)
-- saying where each piece of text goes, a name and a type. Only templates switched on for
-- automations are public, and only through the read-only automation_templates view.
alter table public.brand_assets
  add column if not exists slug text unique,
  add column if not exists kind text,
  add column if not exists layout jsonb,
  add column if not exists for_automation boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- Anyone may read the automation templates, nothing else in the brand kit.
create policy "anyone reads automation templates" on public.brand_assets
  for select to anon, authenticated using (for_automation);
revoke select on public.brand_assets from anon;
grant select (id, slug, title, kind, category, tag, meta, thumb_url, file_url, layout, sort, updated_at, for_automation)
  on public.brand_assets to anon;

create or replace view public.automation_templates with (security_invoker = true) as
  select slug, title as name, kind as type, file_url as image_url, thumb_url as preview_url, layout, updated_at
  from public.brand_assets
  where for_automation
  order by sort, title;
revoke all on public.automation_templates from anon, authenticated;
grant select on public.automation_templates to anon, authenticated;
