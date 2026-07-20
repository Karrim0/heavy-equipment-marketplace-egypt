-- Optional Phase 4 development seed. It only adds settings, not fake production leads.
insert into public.site_settings(key,value,is_public,description)
values
  ('daily_interest_request_limit','{"value":5}'::jsonb,false,'Maximum new interest requests per user per UTC day'),
  ('verification_documents_required','{"minimum":1,"maximum":5}'::jsonb,false,'Verification document limits')
on conflict(key) do update set value=excluded.value,description=excluded.description;
