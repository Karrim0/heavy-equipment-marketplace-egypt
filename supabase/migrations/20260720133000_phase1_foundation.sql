begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table public.governorates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_ar text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  governorate_id uuid not null references public.governorates(id) on delete cascade,
  name_ar text not null,
  is_industrial_zone boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (governorate_id, name_ar)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  account_type text not null default 'individual' check (account_type in ('individual','company')),
  phone text,
  whatsapp_number text,
  governorate_id uuid references public.governorates(id) on delete set null,
  city_id uuid references public.cities(id) on delete set null,
  city_or_area text check (city_or_area is null or char_length(city_or_area) <= 120),
  profile_image_path text,
  short_description text check (short_description is null or char_length(short_description) <= 600),
  commercial_registration_number text,
  tax_registration_number text,
  years_experience integer check (years_experience between 0 and 100),
  preferred_category_ids uuid[] not null default '{}',
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected','suspended')),
  profile_completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 160),
  logo_path text,
  description text check (description is null or char_length(description) <= 1000),
  commercial_registration_number text,
  tax_registration_number text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected','suspended')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles
  add column company_id uuid references public.companies(id) on delete set null;

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','moderator','admin')),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, role)
);

create table public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  request_type text not null check (request_type in ('individual','company','supplier')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled')),
  document_paths text[] not null default '{}',
  user_note text check (user_note is null or char_length(user_note) <= 1000),
  admin_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  description text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default timezone('utc', now())
);

create index profiles_governorate_idx on public.profiles(governorate_id);
create index profiles_company_idx on public.profiles(company_id);
create index profiles_verification_idx on public.profiles(verification_status);
create index companies_verification_idx on public.companies(verification_status);
create index cities_governorate_idx on public.cities(governorate_id,is_active);
create index verification_requester_idx on public.verification_requests(requester_id,created_at desc);
create index verification_status_idx on public.verification_requests(status,created_at desc);
create index audit_entity_idx on public.audit_logs(entity_type,entity_id,created_at desc);

create trigger governorates_updated before update on public.governorates for each row execute function public.set_updated_at();
create trigger cities_updated before update on public.cities for each row execute function public.set_updated_at();
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger companies_updated before update on public.companies for each row execute function public.set_updated_at();
create trigger verification_updated before update on public.verification_requests for each row execute function public.set_updated_at();
create trigger settings_updated before update on public.site_settings for each row execute function public.set_updated_at();

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = required_role
  );
$$;
revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id,full_name)
  values(new.id,coalesce(new.raw_user_meta_data ->> 'full_name',''))
  on conflict(id) do nothing;

  insert into public.user_roles(user_id,role)
  values(new.id,'user')
  on conflict(user_id,role) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles(id,full_name)
select id,coalesce(raw_user_meta_data ->> 'full_name','') from auth.users
on conflict(id) do nothing;
insert into public.user_roles(user_id,role)
select id,'user' from auth.users
on conflict(user_id,role) do nothing;

alter table public.governorates enable row level security;
alter table public.cities enable row level security;
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.user_roles enable row level security;
alter table public.verification_requests enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

create policy "public reads active governorates" on public.governorates for select to anon,authenticated using(is_active);
create policy "admins manage governorates" on public.governorates for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));
create policy "public reads active cities" on public.cities for select to anon,authenticated using(is_active);
create policy "admins manage cities" on public.cities for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "users read own profile" on public.profiles for select to authenticated using(id=auth.uid() or public.has_role('admin'));
create policy "users update own profile" on public.profiles for update to authenticated using(id=auth.uid() or public.has_role('admin')) with check(id=auth.uid() or public.has_role('admin'));

create policy "owners read company" on public.companies for select to authenticated using(owner_id=auth.uid() or public.has_role('admin'));
create policy "owners create company" on public.companies for insert to authenticated with check(owner_id=auth.uid() or public.has_role('admin'));
create policy "owners update company" on public.companies for update to authenticated using(owner_id=auth.uid() or public.has_role('admin')) with check(owner_id=auth.uid() or public.has_role('admin'));

create policy "users read own roles" on public.user_roles for select to authenticated using(user_id=auth.uid() or public.has_role('admin'));
create policy "admins manage roles" on public.user_roles for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "users submit verification" on public.verification_requests for insert to authenticated with check(requester_id=auth.uid());
create policy "users read own verification" on public.verification_requests for select to authenticated using(requester_id=auth.uid() or public.has_role('admin'));
create policy "admins manage verification" on public.verification_requests for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "public reads public settings" on public.site_settings for select to anon,authenticated using(is_public);
create policy "admins manage settings" on public.site_settings for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));
create policy "admins read audit logs" on public.audit_logs for select to authenticated using(public.has_role('admin'));

-- Explicit grants. Moderation-only columns remain server-admin only.
grant select on public.governorates,public.cities,public.site_settings to anon,authenticated;
grant select on public.profiles,public.companies,public.user_roles,public.verification_requests,public.audit_logs to authenticated;
grant insert on public.companies,public.verification_requests to authenticated;
revoke update on public.profiles from authenticated;
grant update(full_name,account_type,company_id,phone,whatsapp_number,governorate_id,city_id,city_or_area,profile_image_path,short_description,commercial_registration_number,tax_registration_number,years_experience,preferred_category_ids,profile_completed_at,updated_at) on public.profiles to authenticated;
revoke update on public.companies from authenticated;
grant update(name,logo_path,description,commercial_registration_number,tax_registration_number,updated_at) on public.companies to authenticated;

insert into public.site_settings(key,value,is_public,description) values
('brand_name',to_jsonb('سوق المعدات'::text),true,'اسم العلامة'),
('default_currency',to_jsonb('EGP'::text),true,'العملة الافتراضية'),
('daily_interest_request_limit','10'::jsonb,false,'حد طلبات التواصل اليومي')
on conflict(key) do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('profile-media','profile-media',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "profile media read own" on storage.objects for select to authenticated
using(bucket_id='profile-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "profile media upload own" on storage.objects for insert to authenticated
with check(bucket_id='profile-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "profile media update own" on storage.objects for update to authenticated
using(bucket_id='profile-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')))
with check(bucket_id='profile-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "profile media delete own" on storage.objects for delete to authenticated
using(bucket_id='profile-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));

commit;
