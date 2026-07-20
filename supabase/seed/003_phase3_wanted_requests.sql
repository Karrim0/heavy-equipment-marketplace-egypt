begin;

do $$
declare
  owner_one uuid;
  supplier_one uuid;
  spare_category uuid;
  generator_category uuid;
  cairo_id uuid;
  menoufia_id uuid;
  cat_brand uuid;
  cummins_brand uuid;
  request_one uuid := '30000000-0000-4000-8000-000000000001';
  request_two uuid := '30000000-0000-4000-8000-000000000002';
begin
  select id into owner_one from auth.users order by created_at asc limit 1;
  select id into supplier_one from auth.users where id <> owner_one order by created_at asc limit 1;
  select id into spare_category from public.categories where slug='spare-parts';
  select id into generator_category from public.categories where slug='generators';
  select id into cairo_id from public.governorates where code='cairo';
  select id into menoufia_id from public.governorates where code='menoufia';
  select id into cat_brand from public.brands where slug='caterpillar';
  select id into cummins_brand from public.brands where slug='cummins';

  if owner_one is not null and spare_category is not null and cairo_id is not null then
    insert into public.wanted_requests(
      id,owner_id,title_ar,slug,request_type,category_id,brand_id,equipment_model,
      part_name,part_number,required_condition,quantity,description_ar,urgency,
      budget_min,budget_max,currency,governorate_id,delivery_location,delivery_required,
      status,published_at,expires_at,is_demo
    ) values (
      request_one,owner_one,'مطلوب طلمبة هيدروليك لحفار كاتربيلر 320D',
      'مطلوب-طلمبة-هيدروليك-تجريبي-30000000','spare_part',spare_category,cat_brand,'320D',
      'طلمبة هيدروليك','TEST-320D-PUMP','any',1,
      'بيانات تجريبية: مطلوب طلمبة مطابقة للموديل الموضح مع بيان بلد المنشأ والحالة ومدة التوريد والضمان المتاح.',
      'urgent',80000,130000,'EGP',cairo_id,'مدينة نصر، القاهرة',true,
      'published',timezone('utc',now()),timezone('utc',now())+interval '45 days',true
    ) on conflict(id) do nothing;
  end if;

  if owner_one is not null and generator_category is not null and menoufia_id is not null then
    insert into public.wanted_requests(
      id,owner_id,title_ar,slug,request_type,category_id,brand_id,equipment_model,
      required_condition,quantity,description_ar,urgency,currency,governorate_id,
      delivery_location,installation_required,delivery_required,status,published_at,expires_at,is_demo
    ) values (
      request_two,owner_one,'مطلوب مولد ديزل 250 ك.ف.أ لمصنع',
      'مطلوب-مولد-ديزل-تجريبي-30000000','generator',generator_category,cummins_brand,'250 KVA',
      'new',1,'بيانات تجريبية: مطلوب مولد جديد أو كسر زيرو شامل لوحة التحكم مع إمكانية التوصيل والتركيب داخل المنطقة الصناعية.',
      'within_week','EGP',menoufia_id,'المنطقة الصناعية بمدينة السادات',true,true,
      'published',timezone('utc',now()),timezone('utc',now())+interval '45 days',true
    ) on conflict(id) do nothing;
  end if;

  if supplier_one is not null and exists(select 1 from public.wanted_requests where id=request_one) then
    insert into public.request_responses(
      request_id,responder_id,message,availability_status,proposed_price,currency,
      delivery_time,item_condition,warranty_information,installation_available,delivery_available
    ) values (
      request_one,supplier_one,
      'عرض تجريبي: القطعة متاحة للاستيراد ومطابقة للموديل بعد مراجعة رقم القطعة والصور الفنية.',
      'available_to_order',110000,'EGP','خلال 10 أيام','original','ضمان تشغيل لمدة 3 أشهر',false,true
    ) on conflict(request_id,responder_id) do nothing;
  end if;
end;
$$;

commit;
