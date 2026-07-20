begin;

-- Phase 4: leads, saved items, notifications, reports, verification and audit tooling.

drop policy if exists "users submit verification" on public.verification_requests;

alter table public.profiles
  add column if not exists account_status text not null default 'active' check (account_status in ('active','suspended')),
  add column if not exists suspension_reason text,
  add column if not exists suspended_at timestamptz,
  add column if not exists suspended_by uuid references auth.users(id) on delete set null;
create index if not exists profiles_account_status_idx on public.profiles(account_status,created_at desc);

create table if not exists public.interest_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  target_owner_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.equipment_listings(id) on delete cascade,
  wanted_request_id uuid references public.wanted_requests(id) on delete cascade,
  request_response_id uuid references public.request_responses(id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1200),
  status text not null default 'submitted'
    check (status in ('submitted','under_review','assigned','approved','rejected','contact_released','closed','cancelled')),
  assigned_to uuid references auth.users(id) on delete set null,
  admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  contact_released_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint interest_exactly_one_target check (
    num_nonnulls(listing_id, wanted_request_id, request_response_id) = 1
  ),
  constraint interest_not_self check (requester_id <> target_owner_id)
);

create unique index if not exists interest_open_listing_unique
  on public.interest_requests(requester_id, listing_id)
  where listing_id is not null and status not in ('rejected','closed','cancelled');
create unique index if not exists interest_open_request_unique
  on public.interest_requests(requester_id, wanted_request_id)
  where wanted_request_id is not null and status not in ('rejected','closed','cancelled');
create unique index if not exists interest_open_response_unique
  on public.interest_requests(requester_id, request_response_id)
  where request_response_id is not null and status not in ('rejected','closed','cancelled');
create index if not exists interest_requester_idx on public.interest_requests(requester_id,created_at desc);
create index if not exists interest_owner_idx on public.interest_requests(target_owner_id,status,created_at desc);
create index if not exists interest_admin_idx on public.interest_requests(status,assigned_to,created_at desc);

create table if not exists public.saved_listings (
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid not null references public.equipment_listings(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id,listing_id)
);

create table if not exists public.saved_requests (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null references public.wanted_requests(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id,request_id)
);

create index if not exists saved_listings_user_idx on public.saved_listings(user_id,created_at desc);
create index if not exists saved_requests_user_idx on public.saved_requests(user_id,created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_type text not null,
  title text not null check (char_length(title) between 2 and 160),
  body text not null check (char_length(body) between 2 and 600),
  href text check (href is null or char_length(href) <= 500),
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists notifications_user_idx on public.notifications(user_id,read_at,created_at desc);
create index if not exists notifications_entity_idx on public.notifications(entity_type,entity_id,created_at desc);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid references public.equipment_listings(id) on delete cascade,
  wanted_request_id uuid references public.wanted_requests(id) on delete cascade,
  request_response_id uuid references public.request_responses(id) on delete cascade,
  reason text not null check (reason in ('incorrect_information','duplicate','misleading_price','suspicious_content','fraud_attempt','contact_violation','unavailable','other')),
  details text check (details is null or char_length(details) <= 1600),
  status text not null default 'open' check (status in ('open','under_review','resolved','dismissed')),
  assigned_to uuid references auth.users(id) on delete set null,
  admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint reports_exactly_one_target check (
    num_nonnulls(listing_id, wanted_request_id, request_response_id) = 1
  )
);

create index if not exists reports_reporter_idx on public.reports(reporter_id,created_at desc);
create index if not exists reports_admin_idx on public.reports(status,assigned_to,created_at desc);
create unique index if not exists reports_open_listing_unique
  on public.reports(reporter_id,listing_id)
  where listing_id is not null and status in ('open','under_review');
create unique index if not exists reports_open_request_unique
  on public.reports(reporter_id,wanted_request_id)
  where wanted_request_id is not null and status in ('open','under_review');
create unique index if not exists reports_open_response_unique
  on public.reports(reporter_id,request_response_id)
  where request_response_id is not null and status in ('open','under_review');

create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete restrict,
  entity_type text not null check (entity_type in ('user','company','equipment_listing','wanted_request','request_response','interest_request','report','verification_request')),
  entity_id uuid not null,
  note text not null check (char_length(note) between 2 and 2500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists admin_notes_entity_idx on public.admin_notes(entity_type,entity_id,created_at desc);

alter table public.verification_requests
  add column if not exists applicant_display_name text,
  add column if not exists rejection_reason text,
  add column if not exists submitted_at timestamptz default timezone('utc', now());

create unique index if not exists verification_one_pending_per_user
  on public.verification_requests(requester_id)
  where status='pending';

create trigger interest_requests_updated before update on public.interest_requests
for each row execute function public.set_updated_at();
create trigger reports_updated before update on public.reports
for each row execute function public.set_updated_at();
create trigger admin_notes_updated before update on public.admin_notes
for each row execute function public.set_updated_at();

create or replace function public.ensure_active_authenticated_actor()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or public.has_role('admin') then return new; end if;
  if not exists(select 1 from public.profiles where id=auth.uid() and account_status='active') then raise exception 'account_suspended'; end if;
  return new;
end;
$$;

drop trigger if exists active_actor_equipment on public.equipment_listings;
create trigger active_actor_equipment before insert or update on public.equipment_listings for each row execute function public.ensure_active_authenticated_actor();
drop trigger if exists active_actor_wanted_request on public.wanted_requests;
create trigger active_actor_wanted_request before insert or update on public.wanted_requests for each row execute function public.ensure_active_authenticated_actor();
drop trigger if exists active_actor_request_response on public.request_responses;
create trigger active_actor_request_response before insert or update on public.request_responses for each row execute function public.ensure_active_authenticated_actor();

create or replace function public.protect_verification_status_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.verification_status is not distinct from old.verification_status then return new; end if;
  if auth.uid() is null or public.has_role('admin') then return new; end if;
  if tg_table_name='profiles' and old.id=auth.uid() then
    if new.verification_status='pending' and exists(select 1 from public.verification_requests where requester_id=auth.uid() and status='pending') then return new; end if;
    if old.verification_status in ('pending','rejected') and new.verification_status='unverified' and not exists(select 1 from public.verification_requests where requester_id=auth.uid() and status='pending') then return new; end if;
  elsif tg_table_name='companies' and old.owner_id=auth.uid() then
    if new.verification_status='pending' and exists(select 1 from public.verification_requests where requester_id=auth.uid() and company_id=old.id and status='pending') then return new; end if;
    if old.verification_status in ('pending','rejected') and new.verification_status='unverified' and not exists(select 1 from public.verification_requests where requester_id=auth.uid() and company_id=old.id and status='pending') then return new; end if;
  end if;
  raise exception 'verification_status_protected';
end;
$$;

drop trigger if exists protect_profile_verification_status on public.profiles;
create trigger protect_profile_verification_status before update of verification_status on public.profiles
for each row execute function public.protect_verification_status_changes();
drop trigger if exists protect_company_verification_status on public.companies;
create trigger protect_company_verification_status before update of verification_status on public.companies
for each row execute function public.protect_verification_status_changes();

create or replace function public.create_notification(
  target_user_id uuid,
  target_type text,
  target_title text,
  target_body text,
  target_href text default null,
  target_entity_type text default null,
  target_entity_id uuid default null,
  target_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare created_id uuid;
begin
  if target_user_id is null then return null; end if;
  insert into public.notifications(user_id,notification_type,title,body,href,entity_type,entity_id,metadata)
  values(target_user_id,target_type,target_title,target_body,target_href,target_entity_type,target_entity_id,coalesce(target_metadata,'{}'::jsonb))
  returning id into created_id;
  return created_id;
end;
$$;
revoke all on function public.create_notification(uuid,text,text,text,text,text,uuid,jsonb) from public;

create or replace function public.resolve_interest_target(
  target_type text,
  target_id uuid
)
returns table(owner_id uuid,entity_title text,entity_href text,listing_id uuid,wanted_request_id uuid,request_response_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if target_type='listing' then
    return query
      select e.seller_id,e.title_ar,'/marketplace/'||e.slug,e.id,null::uuid,null::uuid
      from public.equipment_listings e
      where e.id=target_id and e.status='approved';
  elsif target_type='wanted_request' then
    return query
      select w.owner_id,w.title_ar,'/wanted-requests/'||w.slug,null::uuid,w.id,null::uuid
      from public.wanted_requests w
      where w.id=target_id and w.status in ('published','receiving_responses','matched');
  elsif target_type='request_response' then
    return query
      select r.responder_id,'عرض على: '||w.title_ar,'/dashboard/requests/'||w.id,null::uuid,null::uuid,r.id
      from public.request_responses r
      join public.wanted_requests w on w.id=r.request_id
      where r.id=target_id and w.owner_id=auth.uid() and r.status='accepted';
  else
    return;
  end if;
end;
$$;
revoke all on function public.resolve_interest_target(text,uuid) from public;

create or replace function public.create_interest_request(
  target_type text,
  target_id uuid,
  target_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare target record;
declare created_id uuid;
declare daily_limit integer := 5;
declare today_count integer;
declare completed_at timestamptz;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  if not exists(select 1 from public.profiles where id=auth.uid() and account_status='active') then raise exception 'account_suspended'; end if;
  if char_length(trim(coalesce(target_message,''))) < 10 then raise exception 'message_too_short'; end if;
  if char_length(target_message) > 1200 then raise exception 'message_too_long'; end if;

  select profile_completed_at into completed_at from public.profiles
  where id=auth.uid() and verification_status <> 'suspended';
  if completed_at is null then raise exception 'profile_incomplete_or_suspended'; end if;

  select coalesce((value->>'value')::integer,5) into daily_limit
  from public.site_settings where key='daily_interest_request_limit';
  daily_limit := coalesce(daily_limit,5);

  select count(*) into today_count from public.interest_requests
  where requester_id=auth.uid() and created_at >= date_trunc('day',timezone('utc',now()));
  if today_count >= daily_limit then raise exception 'daily_limit_reached'; end if;

  select * into target from public.resolve_interest_target(target_type,target_id) limit 1;
  if target.owner_id is null then raise exception 'invalid_target'; end if;
  if target.owner_id=auth.uid() then raise exception 'cannot_contact_self'; end if;

  insert into public.interest_requests(
    requester_id,target_owner_id,listing_id,wanted_request_id,request_response_id,message
  ) values(
    auth.uid(),target.owner_id,target.listing_id,target.wanted_request_id,target.request_response_id,trim(target_message)
  ) returning id into created_id;

  perform public.create_notification(
    target.owner_id,
    'interest_request_received',
    'طلب تواصل جديد',
    'وصلك طلب تواصل جديد بخصوص '||target.entity_title,
    '/dashboard/leads',
    'interest_request',
    created_id,
    jsonb_build_object('target_type',target_type,'target_id',target_id)
  );

  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'create_interest_request','interest_request',created_id,jsonb_build_object('target_type',target_type,'target_id',target_id));

  return created_id;
exception
  when unique_violation then raise exception 'duplicate_open_interest';
end;
$$;
revoke all on function public.create_interest_request(text,uuid,text) from public;
grant execute on function public.create_interest_request(text,uuid,text) to authenticated;

create or replace function public.cancel_interest_request(target_interest_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.interest_requests
  set status='cancelled',closed_at=timezone('utc',now())
  where id=target_interest_id and requester_id=auth.uid() and status in ('submitted','under_review','assigned');
  if not found then raise exception 'not_allowed'; end if;
end;
$$;
revoke all on function public.cancel_interest_request(uuid) from public;
grant execute on function public.cancel_interest_request(uuid) to authenticated;

create or replace function public.moderate_interest_request(
  target_interest_id uuid,
  target_action text,
  target_note text default null,
  target_assignee uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare lead public.interest_requests;
declare next_status text;
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  select * into lead from public.interest_requests where id=target_interest_id for update;
  if lead.id is null then raise exception 'not_found'; end if;

  if target_action='review' then next_status := 'under_review';
  elsif target_action='assign' then next_status := 'assigned';
  elsif target_action='approve' then next_status := 'approved';
  elsif target_action='reject' then next_status := 'rejected';
  elsif target_action='release' then next_status := 'contact_released';
  elsif target_action='close' then next_status := 'closed';
  else raise exception 'invalid_action';
  end if;

  update public.interest_requests
  set status=next_status,
      admin_note=coalesce(target_note,admin_note),
      assigned_to=case when target_action='assign' then coalesce(target_assignee,auth.uid()) else assigned_to end,
      reviewed_by=auth.uid(),
      reviewed_at=timezone('utc',now()),
      contact_released_at=case when target_action='release' then timezone('utc',now()) else contact_released_at end,
      closed_at=case when target_action in ('reject','close') then timezone('utc',now()) else closed_at end
  where id=target_interest_id;

  perform public.create_notification(
    lead.requester_id,
    'interest_request_status',
    case when next_status='contact_released' then 'تمت الموافقة على تبادل بيانات التواصل' else 'تم تحديث طلب التواصل' end,
    'الحالة الجديدة لطلب التواصل: '||next_status,
    '/dashboard/leads',
    'interest_request',
    target_interest_id,
    jsonb_build_object('status',next_status)
  );

  if next_status='contact_released' then
    perform public.create_notification(
      lead.target_owner_id,'interest_request_status','تم اعتماد طلب التواصل',
      'يمكن الآن للطرفين الاطلاع على بيانات التواصل من لوحة التحكم.',
      '/dashboard/leads','interest_request',target_interest_id,jsonb_build_object('status',next_status)
    );
  end if;

  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'moderate_interest_request','interest_request',target_interest_id,jsonb_build_object('action',target_action,'note',target_note,'assignee',target_assignee));
end;
$$;
revoke all on function public.moderate_interest_request(uuid,text,text,uuid) from public;
grant execute on function public.moderate_interest_request(uuid,text,text,uuid) to authenticated;

create or replace function public.get_lead_contact(target_interest_id uuid)
returns table(full_name text,phone text,whatsapp_number text,email text,party_role text)
language plpgsql
security definer
set search_path = ''
as $$
declare lead public.interest_requests;
declare counterpart uuid;
declare role_name text;
begin
  select * into lead from public.interest_requests where id=target_interest_id;
  if lead.id is null or lead.status not in ('contact_released','closed') or lead.contact_released_at is null then
    raise exception 'contact_not_released';
  end if;
  if auth.uid()=lead.requester_id then counterpart := lead.target_owner_id; role_name := 'target_owner';
  elsif auth.uid()=lead.target_owner_id then counterpart := lead.requester_id; role_name := 'requester';
  elsif public.has_role('admin') then counterpart := lead.target_owner_id; role_name := 'target_owner';
  else raise exception 'not_allowed';
  end if;

  return query
    select coalesce(nullif(p.full_name,''),'مستخدم على المنصة'),p.phone,p.whatsapp_number,u.email::text,role_name
    from public.profiles p join auth.users u on u.id=p.id where p.id=counterpart;
end;
$$;
revoke all on function public.get_lead_contact(uuid) from public;
grant execute on function public.get_lead_contact(uuid) to authenticated;

create or replace function public.toggle_saved_listing(target_listing_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(select 1 from public.equipment_listings where id=target_listing_id and status='approved') then
    raise exception 'invalid_target';
  end if;
  if exists(select 1 from public.saved_listings where user_id=auth.uid() and listing_id=target_listing_id) then
    delete from public.saved_listings where user_id=auth.uid() and listing_id=target_listing_id;
    return false;
  end if;
  insert into public.saved_listings(user_id,listing_id) values(auth.uid(),target_listing_id);
  return true;
end;
$$;
revoke all on function public.toggle_saved_listing(uuid) from public;
grant execute on function public.toggle_saved_listing(uuid) to authenticated;

create or replace function public.toggle_saved_request(target_request_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists(select 1 from public.wanted_requests where id=target_request_id and status in ('published','receiving_responses','matched','fulfilled')) then
    raise exception 'invalid_target';
  end if;
  if exists(select 1 from public.saved_requests where user_id=auth.uid() and request_id=target_request_id) then
    delete from public.saved_requests where user_id=auth.uid() and request_id=target_request_id;
    return false;
  end if;
  insert into public.saved_requests(user_id,request_id) values(auth.uid(),target_request_id);
  return true;
end;
$$;
revoke all on function public.toggle_saved_request(uuid) from public;
grant execute on function public.toggle_saved_request(uuid) to authenticated;

create or replace function public.create_content_report(
  target_type text,
  target_id uuid,
  target_reason text,
  target_details text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare created_id uuid;
declare target_owner uuid;
begin
  if not exists(select 1 from public.profiles where id=auth.uid() and account_status='active') then raise exception 'account_suspended'; end if;
  if target_reason not in ('incorrect_information','duplicate','misleading_price','suspicious_content','fraud_attempt','contact_violation','unavailable','other') then
    raise exception 'invalid_reason';
  end if;
  if target_details is not null and char_length(target_details)>1600 then raise exception 'details_too_long'; end if;

  if target_type='listing' then
    select seller_id into target_owner from public.equipment_listings where id=target_id and status='approved';
    if target_owner is null then raise exception 'invalid_target'; end if;
    insert into public.reports(reporter_id,listing_id,reason,details) values(auth.uid(),target_id,target_reason,nullif(trim(target_details),'')) returning id into created_id;
  elsif target_type='wanted_request' then
    select owner_id into target_owner from public.wanted_requests where id=target_id and status in ('published','receiving_responses','matched','fulfilled');
    if target_owner is null then raise exception 'invalid_target'; end if;
    insert into public.reports(reporter_id,wanted_request_id,reason,details) values(auth.uid(),target_id,target_reason,nullif(trim(target_details),'')) returning id into created_id;
  elsif target_type='request_response' then
    select responder_id into target_owner from public.request_responses where id=target_id;
    if target_owner is null then raise exception 'invalid_target'; end if;
    insert into public.reports(reporter_id,request_response_id,reason,details) values(auth.uid(),target_id,target_reason,nullif(trim(target_details),'')) returning id into created_id;
  else raise exception 'invalid_target';
  end if;
  if target_owner=auth.uid() then raise exception 'cannot_report_self'; end if;

  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'create_report','report',created_id,jsonb_build_object('target_type',target_type,'target_id',target_id,'reason',target_reason));
  return created_id;
exception
  when unique_violation then raise exception 'duplicate_open_report';
end;
$$;
revoke all on function public.create_content_report(text,uuid,text,text) from public;
grant execute on function public.create_content_report(text,uuid,text,text) to authenticated;

create or replace function public.moderate_report(
  target_report_id uuid,
  target_action text,
  target_note text default null,
  target_assignee uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare report_record public.reports;
declare next_status text;
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  select * into report_record from public.reports where id=target_report_id for update;
  if report_record.id is null then raise exception 'not_found'; end if;
  if target_action='review' then next_status:='under_review';
  elsif target_action='resolve' then next_status:='resolved';
  elsif target_action='dismiss' then next_status:='dismissed';
  else raise exception 'invalid_action'; end if;

  update public.reports set status=next_status,admin_note=coalesce(target_note,admin_note),
    assigned_to=coalesce(target_assignee,assigned_to),resolved_by=case when next_status in ('resolved','dismissed') then auth.uid() else resolved_by end,
    resolved_at=case when next_status in ('resolved','dismissed') then timezone('utc',now()) else resolved_at end
  where id=target_report_id;

  perform public.create_notification(report_record.reporter_id,'report_status','تم تحديث البلاغ','حالة البلاغ الجديدة: '||next_status,'/dashboard/reports','report',target_report_id,jsonb_build_object('status',next_status));
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'moderate_report','report',target_report_id,jsonb_build_object('action',target_action,'note',target_note));
end;
$$;
revoke all on function public.moderate_report(uuid,text,text,uuid) from public;
grant execute on function public.moderate_report(uuid,text,text,uuid) to authenticated;

create or replace function public.submit_verification_request(
  target_request_type text,
  target_company_id uuid,
  target_user_note text,
  target_document_paths text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare created_id uuid;
declare display_name text;
begin
  if not exists(select 1 from public.profiles where id=auth.uid() and account_status='active') then raise exception 'account_suspended'; end if;
  if target_request_type not in ('individual','company','supplier') then raise exception 'invalid_type'; end if;
  if coalesce(array_length(target_document_paths,1),0) < 1 then raise exception 'documents_required'; end if;
  if coalesce(array_length(target_document_paths,1),0) > 5 then raise exception 'too_many_documents'; end if;
  if exists(
    select 1 from unnest(target_document_paths) as submitted_path
    where split_part(submitted_path,'/',1) <> auth.uid()::text
       or not exists(select 1 from storage.objects where bucket_id='verification-documents' and name=submitted_path)
  ) then raise exception 'invalid_documents'; end if;
  if target_request_type='company' and not exists(select 1 from public.companies where id=target_company_id and owner_id=auth.uid()) then raise exception 'invalid_company'; end if;
  select coalesce(nullif(c.name,''),nullif(p.full_name,''),'مستخدم على المنصة') into display_name
  from public.profiles p left join public.companies c on c.owner_id=p.id where p.id=auth.uid();

  insert into public.verification_requests(requester_id,company_id,request_type,status,document_paths,user_note,applicant_display_name,submitted_at)
  values(auth.uid(),case when target_request_type='company' then target_company_id else null end,target_request_type,'pending',target_document_paths,nullif(trim(target_user_note),''),display_name,timezone('utc',now()))
  returning id into created_id;

  update public.profiles set verification_status='pending' where id=auth.uid() and target_request_type in ('individual','supplier');
  if target_request_type='company' then update public.companies set verification_status='pending' where id=target_company_id; end if;
  return created_id;
exception
  when unique_violation then raise exception 'pending_request_exists';
end;
$$;
revoke all on function public.submit_verification_request(text,uuid,text,text[]) from public;
grant execute on function public.submit_verification_request(text,uuid,text,text[]) to authenticated;

create or replace function public.cancel_verification_request(target_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare request_record public.verification_requests;
begin
  select * into request_record from public.verification_requests where id=target_request_id and requester_id=auth.uid() for update;
  if request_record.id is null or request_record.status <> 'pending' then raise exception 'not_allowed'; end if;
  update public.verification_requests set status='cancelled' where id=target_request_id;
  update public.profiles set verification_status='unverified' where id=auth.uid() and request_record.request_type in ('individual','supplier');
  if request_record.company_id is not null then update public.companies set verification_status='unverified' where id=request_record.company_id; end if;
end;
$$;
revoke all on function public.cancel_verification_request(uuid) from public;
grant execute on function public.cancel_verification_request(uuid) to authenticated;

create or replace function public.moderate_verification_request(
  target_request_id uuid,
  target_decision text,
  target_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare request_record public.verification_requests;
declare next_status text;
declare profile_status text;
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  select * into request_record from public.verification_requests where id=target_request_id for update;
  if request_record.id is null or request_record.status <> 'pending' then raise exception 'invalid_status'; end if;
  if target_decision='approve' then next_status:='approved'; profile_status:='verified';
  elsif target_decision='reject' then next_status:='rejected'; profile_status:='rejected';
  else raise exception 'invalid_decision'; end if;

  update public.verification_requests set status=next_status,admin_note=target_note,rejection_reason=case when next_status='rejected' then target_note else null end,
    reviewed_by=auth.uid(),reviewed_at=timezone('utc',now()) where id=target_request_id;
  if request_record.request_type in ('individual','supplier') then update public.profiles set verification_status=profile_status where id=request_record.requester_id; end if;
  if request_record.company_id is not null then update public.companies set verification_status=profile_status where id=request_record.company_id; end if;

  perform public.create_notification(request_record.requester_id,'verification_status',case when next_status='approved' then 'تم توثيق الحساب' else 'تم رفض طلب التوثيق' end,
    case when next_status='approved' then 'تمت مراجعة المستندات واعتماد التوثيق.' else coalesce(target_note,'راجع متطلبات التوثيق وقدّم طلبًا جديدًا.') end,
    '/dashboard/verification','verification_request',target_request_id,jsonb_build_object('status',next_status));
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(auth.uid(),'moderate_verification_request','verification_request',target_request_id,jsonb_build_object('decision',target_decision,'note',target_note));
end;
$$;
revoke all on function public.moderate_verification_request(uuid,text,text) from public;
grant execute on function public.moderate_verification_request(uuid,text,text) to authenticated;

create or replace function public.set_user_account_status(target_user_id uuid,target_status text,target_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  if target_user_id=auth.uid() then raise exception 'cannot_change_self'; end if;
  if target_status not in ('active','suspended') then raise exception 'invalid_status'; end if;
  update public.profiles set account_status=target_status,
    suspension_reason=case when target_status='suspended' then nullif(trim(target_reason),'') else null end,
    suspended_at=case when target_status='suspended' then timezone('utc',now()) else null end,
    suspended_by=case when target_status='suspended' then auth.uid() else null end
  where id=target_user_id;
  if not found then raise exception 'not_found'; end if;
  perform public.create_notification(target_user_id,'account_status',case when target_status='suspended' then 'تم إيقاف الحساب' else 'تم تنشيط الحساب' end,
    case when target_status='suspended' then coalesce(nullif(trim(target_reason),''),'تواصل مع إدارة المنصة لمعرفة التفاصيل.') else 'يمكنك استخدام المنصة مرة أخرى.' end,
    '/dashboard','user',target_user_id,jsonb_build_object('status',target_status));
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(auth.uid(),'set_user_account_status','user',target_user_id,jsonb_build_object('status',target_status,'reason',target_reason));
end;
$$;
revoke all on function public.set_user_account_status(uuid,text,text) from public;
grant execute on function public.set_user_account_status(uuid,text,text) to authenticated;

create or replace function public.mark_notification_read(target_notification_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare target_href text;
begin
  update public.notifications set read_at=coalesce(read_at,timezone('utc',now()))
  where id=target_notification_id and user_id=auth.uid() returning href into target_href;
  if not found then raise exception 'not_allowed'; end if;
  return target_href;
end;
$$;
revoke all on function public.mark_notification_read(uuid) from public;
grant execute on function public.mark_notification_read(uuid) to authenticated;

create or replace function public.mark_all_notifications_read()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.notifications set read_at=coalesce(read_at,timezone('utc',now())) where user_id=auth.uid() and read_at is null;
$$;
revoke all on function public.mark_all_notifications_read() from public;
grant execute on function public.mark_all_notifications_read() to authenticated;

create or replace function public.add_admin_note(target_entity_type text,target_entity_id uuid,target_note text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare created_id uuid;
begin
  if not public.has_role('admin') then raise exception 'not_allowed'; end if;
  if target_entity_type not in ('user','company','equipment_listing','wanted_request','request_response','interest_request','report','verification_request') then raise exception 'invalid_entity'; end if;
  if char_length(trim(coalesce(target_note,''))) < 2 or char_length(target_note) > 2500 then raise exception 'invalid_note'; end if;
  insert into public.admin_notes(author_id,entity_type,entity_id,note) values(auth.uid(),target_entity_type,target_entity_id,trim(target_note)) returning id into created_id;
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(auth.uid(),'add_admin_note',target_entity_type,target_entity_id,jsonb_build_object('note_id',created_id));
  return created_id;
end;
$$;
revoke all on function public.add_admin_note(text,uuid,text) from public;
grant execute on function public.add_admin_note(text,uuid,text) to authenticated;

create or replace function public.notify_equipment_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare owner_id uuid;
declare item_title text;
begin
  select seller_id,title_ar into owner_id,item_title from public.equipment_listings where id=new.listing_id;
  perform public.create_notification(owner_id,'equipment_review',case when new.decision='approved' then 'تم قبول إعلان المعدة' when new.decision='rejected' then 'تم رفض إعلان المعدة' else 'تم تحديث إعلان المعدة' end,
    coalesce(new.reason,'راجع حالة الإعلان من لوحة التحكم.'),'/dashboard/equipment/'||new.listing_id,'equipment_listing',new.listing_id,jsonb_build_object('decision',new.decision));
  return new;
end;
$$;

drop trigger if exists equipment_review_notification on public.equipment_listing_reviews;
create trigger equipment_review_notification after insert on public.equipment_listing_reviews
for each row execute function public.notify_equipment_review();

create or replace function public.notify_wanted_request_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare owner_id uuid;
begin
  select w.owner_id into owner_id from public.wanted_requests w where w.id=new.request_id;
  perform public.create_notification(owner_id,'wanted_request_review',case when new.decision='approved' then 'تم قبول طلب السوق' when new.decision='rejected' then 'تم رفض طلب السوق' else 'تم تحديث طلب السوق' end,
    coalesce(new.reason,'راجع حالة الطلب من لوحة التحكم.'),'/dashboard/requests/'||new.request_id,'wanted_request',new.request_id,jsonb_build_object('decision',new.decision));
  return new;
end;
$$;

drop trigger if exists wanted_request_review_notification on public.wanted_request_reviews;
create trigger wanted_request_review_notification after insert on public.wanted_request_reviews
for each row execute function public.notify_wanted_request_review();

create or replace function public.notify_request_response_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare owner_id uuid;
declare request_title text;
begin
  select w.owner_id,w.title_ar into owner_id,request_title from public.wanted_requests w where w.id=new.request_id;
  if tg_op='INSERT' then
    perform public.create_notification(owner_id,'supplier_response_received','عرض مورد جديد','وصلك عرض جديد على طلب: '||request_title,'/dashboard/requests/'||new.request_id,'request_response',new.id,'{}'::jsonb);
  elsif old.status is distinct from new.status then
    perform public.create_notification(new.responder_id,'supplier_response_status','تم تحديث حالة عرضك','الحالة الجديدة: '||new.status,'/dashboard/responses','request_response',new.id,jsonb_build_object('status',new.status));
  end if;
  return new;
end;
$$;

drop trigger if exists request_response_notification_insert on public.request_responses;
drop trigger if exists request_response_notification_update on public.request_responses;
create trigger request_response_notification_insert after insert on public.request_responses
for each row execute function public.notify_request_response_change();
create trigger request_response_notification_update after update of status on public.request_responses
for each row execute function public.notify_request_response_change();

create or replace function public.refresh_equipment_interest_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare target_id uuid;
begin
  target_id := coalesce(new.listing_id,old.listing_id);
  if target_id is not null then
    update public.equipment_listings set interest_count=(
      select count(*) from public.interest_requests where listing_id=target_id and status not in ('rejected','cancelled')
    ) where id=target_id;
  end if;
  if tg_op='DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists equipment_interest_count_refresh on public.interest_requests;
create trigger equipment_interest_count_refresh after insert or update of status or delete on public.interest_requests
for each row execute function public.refresh_equipment_interest_count();

alter table public.interest_requests enable row level security;
alter table public.saved_listings enable row level security;
alter table public.saved_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.admin_notes enable row level security;

create policy "lead parties and admins read" on public.interest_requests for select to authenticated
using(requester_id=auth.uid() or target_owner_id=auth.uid() or public.has_role('admin'));
create policy "admins update leads" on public.interest_requests for update to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "users manage saved listings" on public.saved_listings for all to authenticated
using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "users manage saved requests" on public.saved_requests for all to authenticated
using(user_id=auth.uid()) with check(user_id=auth.uid());

create policy "users read own notifications" on public.notifications for select to authenticated using(user_id=auth.uid());
create policy "users delete own notifications" on public.notifications for delete to authenticated using(user_id=auth.uid());

create policy "reporters and admins read reports" on public.reports for select to authenticated
using(reporter_id=auth.uid() or public.has_role('admin'));
create policy "admins update reports" on public.reports for update to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));

create policy "admins manage internal notes" on public.admin_notes for all to authenticated
using(public.has_role('admin')) with check(public.has_role('admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('verification-documents','verification-documents',false,12582912,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create policy "verification documents owner and admin read" on storage.objects for select to authenticated
using(bucket_id='verification-documents' and ((storage.foldername(name))[1]=auth.uid()::text or public.has_role('admin')));
create policy "verification documents owner upload" on storage.objects for insert to authenticated
with check(bucket_id='verification-documents' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "verification documents owner delete" on storage.objects for delete to authenticated
using(bucket_id='verification-documents' and (storage.foldername(name))[1]=auth.uid()::text);

insert into public.site_settings(key,value,is_public,description)
values('daily_interest_request_limit','{"value":5}'::jsonb,false,'Maximum new interest requests per user per UTC day')
on conflict(key) do nothing;

commit;
