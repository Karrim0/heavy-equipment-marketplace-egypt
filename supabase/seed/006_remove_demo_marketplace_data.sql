begin;
delete from public.wanted_requests where is_demo = true;
delete from public.equipment_listings where is_demo = true;
delete from public.site_settings where key = 'demo_mode';
commit;
