begin;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete restrict,
  slug text not null unique,
  name_ar text not null,
  description_ar text,
  icon_name text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (parent_id is null or parent_id <> id)
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  name_ar text,
  logo_path text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.equipment_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  title_ar text not null check (char_length(title_ar) between 8 and 140),
  slug text not null unique,
  category_id uuid not null references public.categories(id) on delete restrict,
  subcategory_id uuid references public.categories(id) on delete restrict,
  brand_id uuid references public.brands(id) on delete set null,
  model text check (model is null or char_length(model) <= 100),
  manufacturing_year integer check (manufacturing_year is null or manufacturing_year between 1900 and 2100),
  condition text not null check (condition in ('new','like_new','used_excellent','used_good','needs_maintenance','parts')),
  usage_status text check (usage_status is null or usage_status in ('unused','light','normal','heavy','stopped')),
  operating_hours integer check (operating_hours is null or operating_hours >= 0),
  country_of_origin text check (country_of_origin is null or char_length(country_of_origin) <= 80),
  price numeric(14,2) check (price is null or price >= 0),
  currency text not null default 'EGP' check (currency in ('EGP','USD','EUR')),
  price_visibility text not null default 'visible' check (price_visibility in ('visible','contact','range')),
  is_negotiable boolean not null default false,
  transaction_type text not null default 'sale' check (transaction_type in ('sale','rent','sale_or_rent')),
  governorate_id uuid not null references public.governorates(id) on delete restrict,
  city_or_area text not null check (char_length(city_or_area) between 2 and 120),
  location_description text check (location_description is null or char_length(location_description) <= 300),
  description_ar text not null check (char_length(description_ar) between 30 and 5000),
  engine_type text check (engine_type is null or char_length(engine_type) <= 120),
  engine_power text check (engine_power is null or char_length(engine_power) <= 120),
  fuel_type text check (fuel_type is null or fuel_type in ('diesel','gasoline','electric','hybrid','other')),
  capacity text check (capacity is null or char_length(capacity) <= 160),
  included_attachments text check (included_attachments is null or char_length(included_attachments) <= 1000),
  maintenance_history text check (maintenance_history is null or char_length(maintenance_history) <= 1500),
  availability_status text not null default 'available' check (availability_status in ('available','reserved','sold','rented','unavailable')),
  video_url text,
  seller_display_name text not null default 'بائع على المنصة',
  seller_verification_status text not null default 'unverified' check (seller_verification_status in ('unverified','pending','verified','rejected','suspended')),
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft','pending_review','approved','rejected','paused','sold','expired','archived')),
  view_count bigint not null default 0 check (view_count >= 0),
  interest_count integer not null default 0 check (interest_count >= 0),
  published_at timestamptz,
  expires_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (subcategory_id is null or subcategory_id <> category_id)
);

create table public.equipment_listing_private (
  listing_id uuid primary key references public.equipment_listings(id) on delete cascade,
  serial_number text check (serial_number is null or char_length(serial_number) <= 160),
  internal_owner_note text check (internal_owner_note is null or char_length(internal_owner_note) <= 1000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.equipment_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.equipment_listings(id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  width integer,
  height integer,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create unique index equipment_one_cover_idx on public.equipment_images(listing_id) where is_cover;

create table public.equipment_specifications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.equipment_listings(id) on delete cascade,
  label_ar text not null check (char_length(label_ar) between 1 and 100),
  value_ar text not null check (char_length(value_ar) between 1 and 300),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.equipment_listing_reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.equipment_listings(id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete set null,
  decision text not null check (decision in ('approved','rejected','hidden','featured','unfeatured')),
  reason text check (reason is null or char_length(reason) <= 1000),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.listing_views (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.equipment_listings(id) on delete cascade,
  viewer_id uuid references auth.users(id) on delete set null,
  viewed_at timestamptz not null default timezone('utc', now())
);

create index categories_parent_idx on public.categories(parent_id,is_active,sort_order);
create index brands_active_idx on public.brands(is_active,sort_order);
create index equipment_public_feed_idx on public.equipment_listings(status,is_featured desc,published_at desc,created_at desc);
create index equipment_category_idx on public.equipment_listings(category_id,subcategory_id,status);
create index equipment_brand_idx on public.equipment_listings(brand_id,status);
create index equipment_governorate_idx on public.equipment_listings(governorate_id,status);
create index equipment_price_idx on public.equipment_listings(currency,price) where status='approved';
create index equipment_year_idx on public.equipment_listings(manufacturing_year) where status='approved';
create index equipment_hours_idx on public.equipment_listings(operating_hours) where status='approved';
create index equipment_seller_idx on public.equipment_listings(seller_id,status,updated_at desc);
create index equipment_images_listing_idx on public.equipment_images(listing_id,sort_order);
create index equipment_specs_listing_idx on public.equipment_specifications(listing_id,sort_order);
create index equipment_reviews_listing_idx on public.equipment_listing_reviews(listing_id,created_at desc);
create index listing_views_listing_idx on public.listing_views(listing_id,viewed_at desc);

create or replace function public.validate_category_hierarchy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare parent_parent_id uuid;
begin
  if new.parent_id is null then return new; end if;
  if new.parent_id = new.id then raise exception 'category_cannot_parent_itself'; end if;
  select parent_id into parent_parent_id from public.categories where id=new.parent_id;
  if not found or parent_parent_id is not null then raise exception 'category_parent_must_be_root'; end if;
  if tg_op='UPDATE' and exists(select 1 from public.categories where parent_id=new.id) then
    raise exception 'category_with_children_cannot_become_child';
  end if;
  return new;
end;
$$;

create trigger category_hierarchy_validation
before insert or update of parent_id on public.categories
for each row execute function public.validate_category_hierarchy();

create trigger categories_updated before update on public.categories for each row execute function public.set_updated_at();
create trigger brands_updated before update on public.brands for each row execute function public.set_updated_at();
create trigger equipment_listings_updated before update on public.equipment_listings for each row execute function public.set_updated_at();
create trigger equipment_private_updated before update on public.equipment_listing_private for each row execute function public.set_updated_at();

create or replace function public.set_equipment_seller_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_record public.profiles;
  company_name text;
begin
  select * into profile_record from public.profiles where id = new.seller_id;
  if profile_record.company_id is not null then
    select name into company_name from public.companies where id = profile_record.company_id;
  end if;
  new.seller_display_name := coalesce(nullif(company_name,''),nullif(profile_record.full_name,''),'بائع على المنصة');
  new.seller_verification_status := profile_record.verification_status;
  return new;
end;
$$;

create trigger equipment_seller_snapshot
before insert or update of seller_id on public.equipment_listings
for each row execute function public.set_equipment_seller_snapshot();

create or replace function public.validate_equipment_references()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(
    select 1 from public.categories
    where id=new.category_id and parent_id is null and is_active
  ) then
    raise exception 'invalid_equipment_category';
  end if;

  if new.subcategory_id is not null and not exists(
    select 1 from public.categories
    where id=new.subcategory_id and parent_id=new.category_id and is_active
  ) then
    raise exception 'invalid_equipment_subcategory';
  end if;

  if new.brand_id is not null and not exists(
    select 1 from public.brands where id=new.brand_id and is_active
  ) then
    raise exception 'invalid_equipment_brand';
  end if;

  if not exists(
    select 1 from public.governorates where id=new.governorate_id and is_active
  ) then
    raise exception 'invalid_equipment_governorate';
  end if;

  return new;
end;
$$;

create trigger equipment_reference_validation
before insert or update of category_id,subcategory_id,brand_id,governorate_id on public.equipment_listings
for each row execute function public.validate_equipment_references();

create or replace function public.refresh_equipment_seller_snapshot_from_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare company_name text;
begin
  if new.company_id is not null then
    select name into company_name from public.companies where id=new.company_id;
  end if;
  update public.equipment_listings
  set seller_display_name=coalesce(nullif(company_name,''),nullif(new.full_name,''),'بائع على المنصة'),
      seller_verification_status=new.verification_status
  where seller_id=new.id;
  return new;
end;
$$;

create trigger refresh_equipment_seller_after_profile_update
after update of full_name,company_id,verification_status on public.profiles
for each row execute function public.refresh_equipment_seller_snapshot_from_profile();

create or replace function public.refresh_equipment_seller_snapshot_from_company()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.equipment_listings
  set seller_display_name=coalesce(nullif(new.name,''),'بائع على المنصة')
  where seller_id=new.owner_id;
  return new;
end;
$$;

create trigger refresh_equipment_seller_after_company_update
after update of name on public.companies
for each row execute function public.refresh_equipment_seller_snapshot_from_company();

create or replace function public.is_equipment_owner(target_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists(
    select 1 from public.equipment_listings
    where id=target_listing_id and seller_id=auth.uid()
  );
$$;
revoke all on function public.is_equipment_owner(uuid) from public;
grant execute on function public.is_equipment_owner(uuid) to authenticated;

create or replace function public.submit_equipment_listing(target_listing_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.equipment_listings;
  completed_at timestamptz;
begin
  select * into target from public.equipment_listings where id=target_listing_id for update;
  if target.id is null or target.seller_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if target.status not in ('draft','rejected') then raise exception 'invalid_status'; end if;
  select profile_completed_at into completed_at from public.profiles where id=auth.uid() and verification_status <> 'suspended';
  if completed_at is null then raise exception 'profile_incomplete_or_suspended'; end if;
  if not exists(select 1 from public.equipment_images where listing_id=target_listing_id) then raise exception 'image_required'; end if;
  update public.equipment_listings
  set status='pending_review',published_at=null
  where id=target_listing_id;
end;
$$;
revoke all on function public.submit_equipment_listing(uuid) from public;
grant execute on function public.submit_equipment_listing(uuid) to authenticated;

create or replace function public.set_equipment_owner_status(target_listing_id uuid, target_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare current_status text;
begin
  select status into current_status from public.equipment_listings
  where id=target_listing_id and seller_id=auth.uid() for update;
  if current_status is null then raise exception 'not_allowed'; end if;
  if target_status='paused' and current_status='approved' then
    update public.equipment_listings set status='paused' where id=target_listing_id;
  elsif target_status='approved' and current_status='paused' then
    update public.equipment_listings set status='approved' where id=target_listing_id;
  elsif target_status='sold' and current_status in ('approved','paused') then
    update public.equipment_listings set status='sold',availability_status='sold' where id=target_listing_id;
  else
    raise exception 'invalid_transition';
  end if;
end;
$$;
revoke all on function public.set_equipment_owner_status(uuid,text) from public;
grant execute on function public.set_equipment_owner_status(uuid,text) to authenticated;

create or replace function public.increment_equipment_view(target_listing_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.equipment_listings
  set view_count=view_count+1
  where id=target_listing_id and status='approved';
  if found and auth.uid() is not null then
    insert into public.listing_views(listing_id,viewer_id) values(target_listing_id,auth.uid());
  end if;
end;
$$;
revoke all on function public.increment_equipment_view(uuid) from public;
grant execute on function public.increment_equipment_view(uuid) to anon,authenticated;

alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.equipment_listings enable row level security;
alter table public.equipment_listing_private enable row level security;
alter table public.equipment_images enable row level security;
alter table public.equipment_specifications enable row level security;
alter table public.equipment_listing_reviews enable row level security;
alter table public.listing_views enable row level security;

create policy "public reads active categories" on public.categories for select to anon,authenticated using(is_active);
create policy "admins read all categories" on public.categories for select to authenticated using(public.has_role('admin'));
create policy "admins manage categories" on public.categories for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));
create policy "public reads active brands" on public.brands for select to anon,authenticated using(is_active);
create policy "admins read all brands" on public.brands for select to authenticated using(public.has_role('admin'));
create policy "admins manage brands" on public.brands for all to authenticated using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "public reads approved equipment" on public.equipment_listings for select to anon,authenticated
using(status='approved');
create policy "owners and admins read equipment" on public.equipment_listings for select to authenticated
using(seller_id=auth.uid() or public.has_role('admin'));
create policy "users create own draft equipment" on public.equipment_listings for insert to authenticated
with check(
  seller_id=auth.uid() and status='draft' and is_featured=false
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.verification_status <> 'suspended')
);
create policy "users edit editable equipment" on public.equipment_listings for update to authenticated
using((seller_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'))
with check((seller_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'));
create policy "users delete draft equipment" on public.equipment_listings for delete to authenticated
using((seller_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'));

create policy "owners manage private listing data" on public.equipment_listing_private for all to authenticated
using(public.is_equipment_owner(listing_id) or public.has_role('admin'))
with check(public.is_equipment_owner(listing_id) or public.has_role('admin'));

create policy "public reads approved equipment images" on public.equipment_images for select to anon,authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.status='approved'));
create policy "owners and admins read equipment images" on public.equipment_images for select to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and (l.seller_id=auth.uid() or public.has_role('admin'))));
create policy "owners insert equipment images" on public.equipment_images for insert to authenticated
with check(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'));
create policy "owners update equipment images" on public.equipment_images for update to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'))
with check(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'));
create policy "owners delete equipment images" on public.equipment_images for delete to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'));

create policy "public reads approved equipment specs" on public.equipment_specifications for select to anon,authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.status='approved'));
create policy "owners and admins read equipment specs" on public.equipment_specifications for select to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and (l.seller_id=auth.uid() or public.has_role('admin'))));
create policy "owners manage equipment specs" on public.equipment_specifications for all to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'))
with check(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) or public.has_role('admin'));

create policy "owners read own equipment reviews" on public.equipment_listing_reviews for select to authenticated
using(exists(select 1 from public.equipment_listings l where l.id=listing_id and l.seller_id=auth.uid()) or public.has_role('admin'));
create policy "admins manage equipment reviews" on public.equipment_listing_reviews for all to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));
create policy "admins read listing views" on public.listing_views for select to authenticated using(public.has_role('admin'));

revoke all on public.categories,public.brands,public.equipment_listings,public.equipment_listing_private,public.equipment_images,public.equipment_specifications,public.equipment_listing_reviews,public.listing_views from anon,authenticated;

grant select on public.categories,public.brands,public.equipment_listings,public.equipment_images,public.equipment_specifications to anon,authenticated;
grant insert,update,delete on public.categories,public.brands to authenticated;
grant select on public.equipment_listing_private,public.equipment_listing_reviews to authenticated;
grant insert(id,seller_id,title_ar,slug,category_id,subcategory_id,brand_id,model,manufacturing_year,condition,usage_status,operating_hours,country_of_origin,price,currency,price_visibility,is_negotiable,transaction_type,governorate_id,city_or_area,location_description,description_ar,engine_type,engine_power,fuel_type,capacity,included_attachments,maintenance_history,availability_status,video_url,is_demo) on public.equipment_listings to authenticated;
grant update(title_ar,slug,category_id,subcategory_id,brand_id,model,manufacturing_year,condition,usage_status,operating_hours,country_of_origin,price,currency,price_visibility,is_negotiable,transaction_type,governorate_id,city_or_area,location_description,description_ar,engine_type,engine_power,fuel_type,capacity,included_attachments,maintenance_history,availability_status,video_url,updated_at) on public.equipment_listings to authenticated;
grant delete on public.equipment_listings to authenticated;
grant insert,update,delete on public.equipment_listing_private,public.equipment_images,public.equipment_specifications to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('equipment-media','equipment-media',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "equipment media owner reads metadata" on storage.objects for select to authenticated
using(bucket_id='equipment-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "equipment media owner uploads" on storage.objects for insert to authenticated
with check(bucket_id='equipment-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "equipment media owner updates" on storage.objects for update to authenticated
using(bucket_id='equipment-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')))
with check(bucket_id='equipment-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "equipment media owner deletes" on storage.objects for delete to authenticated
using(bucket_id='equipment-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));

commit;
