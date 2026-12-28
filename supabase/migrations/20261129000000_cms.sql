-- Goju Design CMS: content tables, team access, enquiries, media and brand kit.
-- Public visitors can read published content and submit enquiries.
-- Only people on the team (a row in public.profiles) can read drafts, edit content or see enquiries.

create extension if not exists pgcrypto;

-- ---------- Team access ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- Admins add an email here; when that person creates an account they join the team with this role.
create table public.team_invites (
  email text primary key,
  full_name text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  invited_at timestamptz not null default now(),
  accepted_at timestamptz
);

create or replace function public.is_team() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()));
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare inv public.team_invites;
begin
  select * into inv from public.team_invites where lower(email) = lower(new.email);
  if found then
    insert into public.profiles (id, email, full_name, role)
    values (new.id, new.email, inv.full_name, inv.role)
    on conflict (id) do nothing;
    update public.team_invites set accepted_at = now() where lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Content ----------
-- Each content row keeps its fields in `data`, in the same shape the website already uses.
create table public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  published boolean not null default false,
  sort integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  published boolean not null default true,
  sort integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  visible boolean not null default true,
  sort integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  visible boolean not null default true,
  sort integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.faq_groups (
  id text primary key,
  title text not null,
  sort integer not null default 0
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  group_id text not null references public.faq_groups (id) on delete cascade,
  question text not null,
  answer text not null default '',
  sort integer not null default 0
);
create index faq_items_group_idx on public.faq_items (group_id);

create table public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Enquiries ----------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null default 'enquiry' check (type in ('enquiry', 'booking', 'waitlist')),
  name text, email text, phone text, company text, service text, budget text, timeline text,
  reply text, details text, when_text text, platform text, source text,
  status text not null default 'new' check (status in ('new', 'replied', 'archived')),
  note text
);
create index enquiries_created_idx on public.enquiries (created_at desc);

-- ---------- Media and brand kit ----------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  name text not null,
  alt text not null default '',
  mime text, size integer, width integer, height integer,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.brand_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Social posts',
  tag text,
  meta text,
  thumb_url text,
  file_url text,
  figma_url text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.activity (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid references public.profiles (id) on delete set null,
  actor_name text,
  action text not null
);
create index activity_at_idx on public.activity (at desc);

-- ---------- Row level security ----------
alter table public.profiles enable row level security;
alter table public.team_invites enable row level security;
alter table public.case_studies enable row level security;
alter table public.services enable row level security;
alter table public.team_members enable row level security;
alter table public.testimonials enable row level security;
alter table public.faq_groups enable row level security;
alter table public.faq_items enable row level security;
alter table public.settings enable row level security;
alter table public.enquiries enable row level security;
alter table public.media enable row level security;
alter table public.brand_assets enable row level security;
alter table public.activity enable row level security;

-- Profiles and invites
create policy "team reads profiles" on public.profiles for select to authenticated using ((select public.is_team()));
create policy "admins manage profiles" on public.profiles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins remove profiles" on public.profiles for delete to authenticated using ((select public.is_admin()) and id <> (select auth.uid()));
create policy "team reads invites" on public.team_invites for select to authenticated using ((select public.is_team()));
create policy "admins add invites" on public.team_invites for insert to authenticated with check ((select public.is_admin()));
create policy "admins remove invites" on public.team_invites for delete to authenticated using ((select public.is_admin()));

-- Published content is public; the team sees and edits everything.
create policy "public reads published case studies" on public.case_studies for select to anon, authenticated using (published or (select public.is_team()));
create policy "team writes case studies" on public.case_studies for insert to authenticated with check ((select public.is_team()));
create policy "team updates case studies" on public.case_studies for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes case studies" on public.case_studies for delete to authenticated using ((select public.is_team()));

create policy "public reads published services" on public.services for select to anon, authenticated using (published or (select public.is_team()));
create policy "team writes services" on public.services for insert to authenticated with check ((select public.is_team()));
create policy "team updates services" on public.services for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes services" on public.services for delete to authenticated using ((select public.is_team()));

create policy "public reads visible team" on public.team_members for select to anon, authenticated using (visible or (select public.is_team()));
create policy "team writes team" on public.team_members for insert to authenticated with check ((select public.is_team()));
create policy "team updates team" on public.team_members for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes team" on public.team_members for delete to authenticated using ((select public.is_team()));

create policy "public reads visible testimonials" on public.testimonials for select to anon, authenticated using (visible or (select public.is_team()));
create policy "team writes testimonials" on public.testimonials for insert to authenticated with check ((select public.is_team()));
create policy "team updates testimonials" on public.testimonials for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes testimonials" on public.testimonials for delete to authenticated using ((select public.is_team()));

create policy "public reads faq groups" on public.faq_groups for select to anon, authenticated using (true);
create policy "team writes faq groups" on public.faq_groups for insert to authenticated with check ((select public.is_team()));
create policy "team updates faq groups" on public.faq_groups for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes faq groups" on public.faq_groups for delete to authenticated using ((select public.is_team()));
create policy "public reads faq items" on public.faq_items for select to anon, authenticated using (true);
create policy "team writes faq items" on public.faq_items for insert to authenticated with check ((select public.is_team()));
create policy "team updates faq items" on public.faq_items for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes faq items" on public.faq_items for delete to authenticated using ((select public.is_team()));

create policy "public reads settings" on public.settings for select to anon, authenticated using (true);
create policy "admins write settings" on public.settings for insert to authenticated with check ((select public.is_admin()));
create policy "admins update settings" on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Anyone can submit an enquiry; only the team can read or change them.
create policy "visitors submit enquiries" on public.enquiries for insert to anon, authenticated with check (status = 'new' and note is null);
create policy "team reads enquiries" on public.enquiries for select to authenticated using ((select public.is_team()));
create policy "team updates enquiries" on public.enquiries for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes enquiries" on public.enquiries for delete to authenticated using ((select public.is_team()));

create policy "team reads media" on public.media for select to authenticated using ((select public.is_team()));
create policy "team adds media" on public.media for insert to authenticated with check ((select public.is_team()));
create policy "team updates media" on public.media for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes media" on public.media for delete to authenticated using ((select public.is_team()));

create policy "team reads brand kit" on public.brand_assets for select to authenticated using ((select public.is_team()));
create policy "team adds brand kit" on public.brand_assets for insert to authenticated with check ((select public.is_team()));
create policy "team updates brand kit" on public.brand_assets for update to authenticated using ((select public.is_team())) with check ((select public.is_team()));
create policy "team deletes brand kit" on public.brand_assets for delete to authenticated using ((select public.is_team()));

create policy "team reads activity" on public.activity for select to authenticated using ((select public.is_team()));
create policy "team logs activity" on public.activity for insert to authenticated with check ((select public.is_team()) and actor = (select auth.uid()));

-- ---------- Storage: public files, team uploads ----------
insert into storage.buckets (id, name, public) values ('media', 'media', true), ('brand-kit', 'brand-kit', true)
on conflict (id) do nothing;

create policy "team uploads files" on storage.objects for insert to authenticated
  with check (bucket_id in ('media', 'brand-kit') and (select public.is_team()));
create policy "team updates files" on storage.objects for update to authenticated
  using (bucket_id in ('media', 'brand-kit') and (select public.is_team()));
create policy "team deletes files" on storage.objects for delete to authenticated
  using (bucket_id in ('media', 'brand-kit') and (select public.is_team()));
create policy "team lists files" on storage.objects for select to authenticated
  using (bucket_id in ('media', 'brand-kit') and (select public.is_team()));

-- First admin: the studio inbox. Create an account with this email in the CMS to become admin.
insert into public.team_invites (email, full_name, role) values ('info@gojudesign.com', 'Goju Design', 'admin');
