begin;

create table public.wanted_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title_ar text not null check (char_length(title_ar) between 8 and 160),
  slug text not null unique,
  request_type text not null check (request_type in ('spare_part','equipment_purchase','equipment_rental','maintenance','technician','generator','engine','hydraulic','other')),
  category_id uuid not null references public.categories(id) on delete restrict,
  brand_id uuid references public.brands(id) on delete set null,
  equipment_model text check (equipment_model is null or char_length(equipment_model) <= 120),
  manufacturing_year integer check (manufacturing_year is null or manufacturing_year between 1900 and 2200),
  part_name text check (part_name is null or char_length(part_name) <= 160),
  part_number text check (part_number is null or char_length(part_number) <= 160),
  alternative_part_number text check (alternative_part_number is null or char_length(alternative_part_number) <= 160),
  required_condition text not null default 'any' check (required_condition in ('new','original','aftermarket','used','any')),
  quantity integer not null default 1 check (quantity between 1 and 100000),
  description_ar text not null check (char_length(description_ar) between 30 and 5000),
  urgency text not null default 'normal' check (urgency in ('normal','within_week','urgent','machine_stopped')),
  urgency_rank smallint generated always as (
    case urgency when 'machine_stopped' then 4 when 'urgent' then 3 when 'within_week' then 2 else 1 end
  ) stored,
  required_delivery_date date,
  budget_min numeric(14,2) check (budget_min is null or budget_min >= 0),
  budget_max numeric(14,2) check (budget_max is null or budget_max >= 0),
  currency text not null default 'EGP' check (currency in ('EGP','USD','EUR')),
  governorate_id uuid not null references public.governorates(id) on delete restrict,
  delivery_location text not null check (char_length(delivery_location) between 2 and 180),
  installation_required boolean not null default false,
  delivery_required boolean not null default false,
  status text not null default 'draft' check (status in ('draft','pending_review','published','receiving_responses','matched','fulfilled','expired','rejected','cancelled','archived')),
  response_count integer not null default 0 check (response_count >= 0),
  view_count integer not null default 0 check (view_count >= 0),
  has_public_media boolean not null default false,
  owner_display_name text not null default 'عميل على المنصة',
  owner_verification_status text not null default 'unverified'
    check (owner_verification_status in ('unverified','pending','verified','rejected','suspended')),
  is_demo boolean not null default false,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (budget_min is null or budget_max is null or budget_max >= budget_min),
  check (request_type <> 'spare_part' or part_name is not null)
);

create table public.wanted_request_private (
  request_id uuid primary key references public.wanted_requests(id) on delete cascade,
  serial_number text check (serial_number is null or char_length(serial_number) <= 180),
  internal_owner_note text check (internal_owner_note is null or char_length(internal_owner_note) <= 1200),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.wanted_request_media (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.wanted_requests(id) on delete cascade,
  storage_path text not null,
  bucket_name text not null check (bucket_name in ('wanted-request-images','wanted-request-private')),
  media_kind text not null check (media_kind in ('general','old_part','nameplate','document')),
  visibility text not null check (visibility in ('public','private')),
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 12582912),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique(bucket_name,storage_path),
  check (
    (visibility='public' and bucket_name='wanted-request-images' and media_kind in ('general','old_part'))
    or
    (visibility='private' and bucket_name='wanted-request-private' and media_kind in ('nameplate','document'))
  )
);

create table public.request_responses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.wanted_requests(id) on delete cascade,
  responder_id uuid not null references auth.users(id) on delete cascade,
  responder_display_name text not null default 'مورد على المنصة',
  responder_verification_status text not null default 'unverified'
    check (responder_verification_status in ('unverified','pending','verified','rejected','suspended')),
  message text not null check (char_length(message) between 20 and 3000),
  availability_status text not null check (availability_status in ('available_now','available_to_order','alternative_available','service_available')),
  proposed_price numeric(14,2) check (proposed_price is null or proposed_price >= 0),
  currency text not null default 'EGP' check (currency in ('EGP','USD','EUR')),
  delivery_time text not null check (char_length(delivery_time) between 2 and 160),
  item_condition text not null check (item_condition in ('new','original','aftermarket','used','service')),
  warranty_information text check (warranty_information is null or char_length(warranty_information) <= 600),
  installation_available boolean not null default false,
  delivery_available boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','viewed','shortlisted','accepted','rejected','withdrawn')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(request_id,responder_id)
);

create unique index request_one_accepted_response_idx on public.request_responses(request_id) where status='accepted';

create table public.response_attachments (
  id uuid primary key default gen_random_uuid(),
  response_id uuid not null references public.request_responses(id) on delete cascade,
  storage_path text not null unique,
  bucket_name text not null default 'response-attachments' check (bucket_name='response-attachments'),
  media_kind text not null check (media_kind in ('general','quotation')),
  visibility text not null default 'private' check (visibility='private'),
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 12582912),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.wanted_request_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.wanted_requests(id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete set null,
  decision text not null check (decision in ('approved','rejected','archived')),
  reason text check (reason is null or char_length(reason) <= 1000),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.request_views (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.wanted_requests(id) on delete cascade,
  viewer_id uuid references auth.users(id) on delete set null,
  viewed_at timestamptz not null default timezone('utc', now())
);

create index wanted_requests_public_feed_idx on public.wanted_requests(status,urgency_rank desc,published_at desc,created_at desc);
create index wanted_requests_owner_idx on public.wanted_requests(owner_id,status,updated_at desc);
create index wanted_requests_category_idx on public.wanted_requests(category_id,status);
create index wanted_requests_brand_idx on public.wanted_requests(brand_id,status);
create index wanted_requests_governorate_idx on public.wanted_requests(governorate_id,status);
create index wanted_requests_type_idx on public.wanted_requests(request_type,status);
create index wanted_requests_urgency_idx on public.wanted_requests(urgency,status);
create index wanted_request_media_request_idx on public.wanted_request_media(request_id,visibility,sort_order);
create index request_responses_request_idx on public.request_responses(request_id,status,created_at desc);
create index request_responses_responder_idx on public.request_responses(responder_id,status,updated_at desc);
create index response_attachments_response_idx on public.response_attachments(response_id,sort_order);
create index wanted_request_reviews_request_idx on public.wanted_request_reviews(request_id,created_at desc);
create index request_views_request_idx on public.request_views(request_id,viewed_at desc);

create trigger wanted_requests_updated before update on public.wanted_requests for each row execute function public.set_updated_at();
create trigger wanted_request_private_updated before update on public.wanted_request_private for each row execute function public.set_updated_at();
create trigger request_responses_updated before update on public.request_responses for each row execute function public.set_updated_at();

create or replace function public.validate_wanted_request_references()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(select 1 from public.categories where id=new.category_id and parent_id is null and is_active) then
    raise exception 'invalid_request_category';
  end if;
  if new.brand_id is not null and not exists(select 1 from public.brands where id=new.brand_id and is_active) then
    raise exception 'invalid_request_brand';
  end if;
  if not exists(select 1 from public.governorates where id=new.governorate_id and is_active) then
    raise exception 'invalid_request_governorate';
  end if;
  return new;
end;
$$;

create trigger wanted_request_reference_validation
before insert or update of category_id,brand_id,governorate_id on public.wanted_requests
for each row execute function public.validate_wanted_request_references();

create or replace function public.set_wanted_request_owner_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_record public.profiles;
  company_name text;
begin
  select * into profile_record from public.profiles where id=new.owner_id;
  if profile_record.company_id is not null then
    select name into company_name from public.companies where id=profile_record.company_id;
  end if;
  new.owner_display_name := coalesce(nullif(company_name,''),nullif(profile_record.full_name,''),'عميل على المنصة');
  new.owner_verification_status := profile_record.verification_status;
  return new;
end;
$$;

create trigger wanted_request_owner_snapshot
before insert or update of owner_id on public.wanted_requests
for each row execute function public.set_wanted_request_owner_snapshot();

create or replace function public.set_request_response_responder_snapshot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_record public.profiles;
  company_name text;
begin
  select * into profile_record from public.profiles where id=new.responder_id;
  if profile_record.company_id is not null then
    select name into company_name from public.companies where id=profile_record.company_id;
  end if;
  new.responder_display_name := coalesce(nullif(company_name,''),nullif(profile_record.full_name,''),'مورد على المنصة');
  new.responder_verification_status := profile_record.verification_status;
  return new;
end;
$$;

create trigger request_response_responder_snapshot
before insert or update of responder_id on public.request_responses
for each row execute function public.set_request_response_responder_snapshot();

create or replace function public.refresh_request_snapshots_from_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare company_name text;
begin
  if new.company_id is not null then select name into company_name from public.companies where id=new.company_id; end if;
  update public.wanted_requests
  set owner_display_name=coalesce(nullif(company_name,''),nullif(new.full_name,''),'عميل على المنصة'),
      owner_verification_status=new.verification_status
  where owner_id=new.id;
  update public.request_responses
  set responder_display_name=coalesce(nullif(company_name,''),nullif(new.full_name,''),'مورد على المنصة'),
      responder_verification_status=new.verification_status
  where responder_id=new.id;
  return new;
end;
$$;

create trigger refresh_request_snapshots_after_profile_update
after update of full_name,company_id,verification_status on public.profiles
for each row execute function public.refresh_request_snapshots_from_profile();

create or replace function public.refresh_request_snapshots_from_company()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.wanted_requests set owner_display_name=coalesce(nullif(new.name,''),'عميل على المنصة') where owner_id=new.owner_id;
  update public.request_responses set responder_display_name=coalesce(nullif(new.name,''),'مورد على المنصة') where responder_id=new.owner_id;
  return new;
end;
$$;

create trigger refresh_request_snapshots_after_company_update
after update of name on public.companies
for each row execute function public.refresh_request_snapshots_from_company();

create or replace function public.refresh_wanted_request_public_media()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare target_id uuid;
begin
  if tg_op='DELETE' then target_id := old.request_id; else target_id := new.request_id; end if;
  update public.wanted_requests
  set has_public_media=exists(
    select 1 from public.wanted_request_media
    where request_id=target_id and visibility='public' and mime_type like 'image/%'
  )
  where id=target_id;
  if tg_op='DELETE' then return old; else return new; end if;
end;
$$;

create trigger wanted_request_media_refresh
after insert or update or delete on public.wanted_request_media
for each row execute function public.refresh_wanted_request_public_media();

create or replace function public.refresh_wanted_request_response_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare target_id uuid;
declare active_count integer;
begin
  if tg_op='DELETE' then target_id := old.request_id; else target_id := new.request_id; end if;
  select count(*) into active_count from public.request_responses
  where request_id=target_id and status <> 'withdrawn';

  update public.wanted_requests
  set response_count=active_count,
      status=case
        when status='published' and active_count>0 then 'receiving_responses'
        when status='receiving_responses' and active_count=0 then 'published'
        else status
      end
  where id=target_id;
  if tg_op='DELETE' then return old; else return new; end if;
end;
$$;

create trigger wanted_request_response_count_refresh
after insert or update or delete on public.request_responses
for each row execute function public.refresh_wanted_request_response_count();

create or replace function public.is_wanted_request_owner(target_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists(select 1 from public.wanted_requests where id=target_request_id and owner_id=auth.uid());
$$;
revoke all on function public.is_wanted_request_owner(uuid) from public;
grant execute on function public.is_wanted_request_owner(uuid) to authenticated;

create or replace function public.can_read_request_response(target_response_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists(
    select 1
    from public.request_responses r
    join public.wanted_requests w on w.id=r.request_id
    where r.id=target_response_id
      and (r.responder_id=auth.uid() or w.owner_id=auth.uid() or public.has_role('admin'))
  );
$$;
revoke all on function public.can_read_request_response(uuid) from public;
grant execute on function public.can_read_request_response(uuid) to authenticated;

create or replace function public.submit_wanted_request(target_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare target public.wanted_requests;
declare completed_at timestamptz;
begin
  select * into target from public.wanted_requests where id=target_request_id for update;
  if target.id is null or target.owner_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if target.status not in ('draft','rejected') then raise exception 'invalid_status'; end if;
  select profile_completed_at into completed_at from public.profiles where id=auth.uid() and verification_status <> 'suspended';
  if completed_at is null then raise exception 'profile_incomplete_or_suspended'; end if;
  update public.wanted_requests set status='pending_review',published_at=null where id=target_request_id;
end;
$$;
revoke all on function public.submit_wanted_request(uuid) from public;
grant execute on function public.submit_wanted_request(uuid) to authenticated;

create or replace function public.set_wanted_request_owner_status(target_request_id uuid,target_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare current_status text;
begin
  select status into current_status from public.wanted_requests
  where id=target_request_id and owner_id=auth.uid() for update;
  if current_status is null then raise exception 'not_allowed'; end if;
  if target_status='cancelled' and current_status in ('pending_review','published','receiving_responses','matched') then
    update public.wanted_requests set status='cancelled' where id=target_request_id;
  elsif target_status='fulfilled' and current_status in ('published','receiving_responses','matched') then
    update public.wanted_requests set status='fulfilled' where id=target_request_id;
  else
    raise exception 'invalid_status';
  end if;
end;
$$;
revoke all on function public.set_wanted_request_owner_status(uuid,text) from public;
grant execute on function public.set_wanted_request_owner_status(uuid,text) to authenticated;

create or replace function public.moderate_wanted_request(target_request_id uuid,target_decision text,target_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare current_status text;
declare next_status text;
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  select status into current_status from public.wanted_requests where id=target_request_id for update;
  if current_status is null then raise exception 'not_found'; end if;

  if target_decision='approve' then
    if current_status not in ('pending_review','rejected') then raise exception 'invalid_status'; end if;
    next_status := 'published';
    update public.wanted_requests
    set status=next_status,published_at=coalesce(published_at,timezone('utc',now())),
        expires_at=coalesce(expires_at,timezone('utc',now())+interval '45 days')
    where id=target_request_id;
    insert into public.wanted_request_reviews(request_id,reviewer_id,decision,reason)
    values(target_request_id,auth.uid(),'approved',target_reason);
  elsif target_decision='reject' then
    if current_status <> 'pending_review' then raise exception 'invalid_status'; end if;
    update public.wanted_requests set status='rejected',published_at=null where id=target_request_id;
    insert into public.wanted_request_reviews(request_id,reviewer_id,decision,reason)
    values(target_request_id,auth.uid(),'rejected',target_reason);
  elsif target_decision='archive' then
    update public.wanted_requests set status='archived' where id=target_request_id;
    insert into public.wanted_request_reviews(request_id,reviewer_id,decision,reason)
    values(target_request_id,auth.uid(),'archived',target_reason);
  else
    raise exception 'invalid_decision';
  end if;

  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'moderate_wanted_request','wanted_request',target_request_id,jsonb_build_object('decision',target_decision,'reason',target_reason));
end;
$$;
revoke all on function public.moderate_wanted_request(uuid,text,text) from public;
grant execute on function public.moderate_wanted_request(uuid,text,text) to authenticated;

create or replace function public.set_request_response_status(target_response_id uuid,target_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare response_record public.request_responses;
declare owner_id uuid;
begin
  select * into response_record from public.request_responses where id=target_response_id for update;
  if response_record.id is null then raise exception 'not_found'; end if;
  select w.owner_id into owner_id from public.wanted_requests w where w.id=response_record.request_id;
  if owner_id <> auth.uid() then raise exception 'not_allowed'; end if;
  if response_record.status not in ('submitted','viewed','shortlisted') then raise exception 'invalid_status'; end if;
  if target_status not in ('viewed','shortlisted','accepted','rejected') then raise exception 'invalid_status'; end if;

  update public.request_responses set status=target_status where id=target_response_id;
  if target_status='accepted' then
    update public.wanted_requests set status='matched' where id=response_record.request_id and status in ('published','receiving_responses');
  end if;
end;
$$;
revoke all on function public.set_request_response_status(uuid,text) from public;
grant execute on function public.set_request_response_status(uuid,text) to authenticated;

create or replace function public.withdraw_request_response(target_response_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare current_status text;
begin
  select status into current_status from public.request_responses
  where id=target_response_id and responder_id=auth.uid() for update;
  if current_status is null then raise exception 'not_allowed'; end if;
  if current_status not in ('submitted','viewed','shortlisted') then raise exception 'invalid_status'; end if;
  update public.request_responses set status='withdrawn' where id=target_response_id;
end;
$$;
revoke all on function public.withdraw_request_response(uuid) from public;
grant execute on function public.withdraw_request_response(uuid) to authenticated;

create or replace function public.increment_wanted_request_view(target_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.wanted_requests
  set view_count=view_count+1
  where id=target_request_id and status in ('published','receiving_responses','matched','fulfilled');
  if found and auth.uid() is not null then
    insert into public.request_views(request_id,viewer_id) values(target_request_id,auth.uid());
  end if;
end;
$$;
revoke all on function public.increment_wanted_request_view(uuid) from public;
grant execute on function public.increment_wanted_request_view(uuid) to anon,authenticated;

alter table public.wanted_requests enable row level security;
alter table public.wanted_request_private enable row level security;
alter table public.wanted_request_media enable row level security;
alter table public.request_responses enable row level security;
alter table public.response_attachments enable row level security;
alter table public.wanted_request_reviews enable row level security;
alter table public.request_views enable row level security;

create policy "public reads published wanted requests" on public.wanted_requests for select to anon,authenticated
using(status in ('published','receiving_responses','matched','fulfilled'));
create policy "owners and admins read wanted requests" on public.wanted_requests for select to authenticated
using(owner_id=auth.uid() or public.has_role('admin'));
create policy "users create own draft wanted requests" on public.wanted_requests for insert to authenticated
with check(
  owner_id=auth.uid() and status='draft'
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.verification_status <> 'suspended')
);
create policy "owners edit editable wanted requests" on public.wanted_requests for update to authenticated
using((owner_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'))
with check((owner_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'));
create policy "owners delete editable wanted requests" on public.wanted_requests for delete to authenticated
using((owner_id=auth.uid() and status in ('draft','rejected')) or public.has_role('admin'));

create policy "owners manage wanted request private data" on public.wanted_request_private for all to authenticated
using(public.is_wanted_request_owner(request_id) or public.has_role('admin'))
with check(public.is_wanted_request_owner(request_id) or public.has_role('admin'));

create policy "public reads public wanted request media" on public.wanted_request_media for select to anon,authenticated
using(
  visibility='public'
  and exists(select 1 from public.wanted_requests w where w.id=request_id and w.status in ('published','receiving_responses','matched','fulfilled'))
);
create policy "owners and admins read all wanted request media" on public.wanted_request_media for select to authenticated
using(public.is_wanted_request_owner(request_id) or public.has_role('admin'));
create policy "owners insert wanted request media" on public.wanted_request_media for insert to authenticated
with check(
  exists(select 1 from public.wanted_requests w where w.id=request_id and w.owner_id=auth.uid() and w.status in ('draft','rejected'))
  or public.has_role('admin')
);
create policy "owners update wanted request media" on public.wanted_request_media for update to authenticated
using(
  exists(select 1 from public.wanted_requests w where w.id=request_id and w.owner_id=auth.uid() and w.status in ('draft','rejected'))
  or public.has_role('admin')
)
with check(
  exists(select 1 from public.wanted_requests w where w.id=request_id and w.owner_id=auth.uid() and w.status in ('draft','rejected'))
  or public.has_role('admin')
);
create policy "owners delete wanted request media" on public.wanted_request_media for delete to authenticated
using(
  exists(select 1 from public.wanted_requests w where w.id=request_id and w.owner_id=auth.uid() and w.status in ('draft','rejected'))
  or public.has_role('admin')
);

create policy "parties read request responses" on public.request_responses for select to authenticated
using(
  responder_id=auth.uid()
  or exists(select 1 from public.wanted_requests w where w.id=request_id and w.owner_id=auth.uid())
  or public.has_role('admin')
);
create policy "suppliers create own responses" on public.request_responses for insert to authenticated
with check(
  responder_id=auth.uid()
  and exists(
    select 1 from public.wanted_requests w
    where w.id=request_id and w.owner_id<>auth.uid() and w.status in ('published','receiving_responses')
  )
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.profile_completed_at is not null and p.verification_status <> 'suspended')
);
create policy "admins manage request responses" on public.request_responses for all to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "parties read response attachments" on public.response_attachments for select to authenticated
using(public.can_read_request_response(response_id));
create policy "responders insert response attachments" on public.response_attachments for insert to authenticated
with check(
  exists(select 1 from public.request_responses r where r.id=response_id and r.responder_id=auth.uid() and r.status='submitted')
  or public.has_role('admin')
);
create policy "responders delete response attachments" on public.response_attachments for delete to authenticated
using(
  exists(select 1 from public.request_responses r where r.id=response_id and r.responder_id=auth.uid() and r.status in ('submitted','viewed','shortlisted'))
  or public.has_role('admin')
);

create policy "owners read wanted request reviews" on public.wanted_request_reviews for select to authenticated
using(public.is_wanted_request_owner(request_id) or public.has_role('admin'));
create policy "admins manage wanted request reviews" on public.wanted_request_reviews for all to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));
create policy "admins read request views" on public.request_views for select to authenticated using(public.has_role('admin'));

revoke all on public.wanted_requests,public.wanted_request_private,public.wanted_request_media,public.request_responses,public.response_attachments,public.wanted_request_reviews,public.request_views from anon,authenticated;

grant select on public.wanted_requests,public.wanted_request_media to anon,authenticated;
grant select on public.wanted_request_private,public.request_responses,public.response_attachments,public.wanted_request_reviews to authenticated;
grant insert(id,owner_id,title_ar,slug,request_type,category_id,brand_id,equipment_model,manufacturing_year,part_name,part_number,alternative_part_number,required_condition,quantity,description_ar,urgency,required_delivery_date,budget_min,budget_max,currency,governorate_id,delivery_location,installation_required,delivery_required,is_demo)
on public.wanted_requests to authenticated;
grant update(title_ar,slug,request_type,category_id,brand_id,equipment_model,manufacturing_year,part_name,part_number,alternative_part_number,required_condition,quantity,description_ar,urgency,required_delivery_date,budget_min,budget_max,currency,governorate_id,delivery_location,installation_required,delivery_required,updated_at)
on public.wanted_requests to authenticated;
grant delete on public.wanted_requests to authenticated;
grant insert,update,delete on public.wanted_request_private,public.wanted_request_media to authenticated;
grant insert(id,request_id,responder_id,message,availability_status,proposed_price,currency,delivery_time,item_condition,warranty_information,installation_available,delivery_available)
on public.request_responses to authenticated;
grant insert,delete on public.response_attachments to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
('wanted-request-images','wanted-request-images',true,8388608,array['image/jpeg','image/png','image/webp']),
('wanted-request-private','wanted-request-private',false,12582912,array['image/jpeg','image/png','image/webp','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
('response-attachments','response-attachments',false,12582912,array['image/jpeg','image/png','image/webp','application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "wanted request public media owner upload" on storage.objects for insert to authenticated
with check(bucket_id='wanted-request-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "wanted request public media owner update" on storage.objects for update to authenticated
using(bucket_id='wanted-request-images' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')))
with check(bucket_id='wanted-request-images' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "wanted request public media owner delete" on storage.objects for delete to authenticated
using(bucket_id='wanted-request-images' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));

create policy "wanted request private media parties read" on storage.objects for select to authenticated
using(bucket_id='wanted-request-private' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "wanted request private media owner upload" on storage.objects for insert to authenticated
with check(bucket_id='wanted-request-private' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "wanted request private media owner update" on storage.objects for update to authenticated
using(bucket_id='wanted-request-private' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')))
with check(bucket_id='wanted-request-private' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "wanted request private media owner delete" on storage.objects for delete to authenticated
using(bucket_id='wanted-request-private' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));

create policy "response attachments parties read" on storage.objects for select to authenticated
using(
  bucket_id='response-attachments'
  and (
    (storage.foldername(name))[1]=auth.uid()::text
    or public.has_role('admin')
    or exists(
      select 1
      from public.request_responses r
      join public.wanted_requests w on w.id=r.request_id
      where r.id::text=(storage.foldername(name))[2] and w.owner_id=auth.uid()
    )
  )
);
create policy "response attachments responder upload" on storage.objects for insert to authenticated
with check(bucket_id='response-attachments' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "response attachments responder delete" on storage.objects for delete to authenticated
using(bucket_id='response-attachments' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));

commit;
