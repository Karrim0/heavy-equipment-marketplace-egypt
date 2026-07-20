-- Presentation-ready demo content. Safe to run more than once.
begin;

do $$
declare
  owner_id uuid;
  supplier_id uuid;
  exc uuid; loaders uuid; cranes uuid; generators uuid; engines uuid; parts uuid;
  cat uuid; komatsu uuid; volvo uuid; jcb uuid; liebherr uuid; fg uuid; perkins uuid;
  cairo uuid; giza uuid; alex uuid; monufia uuid; suez uuid; ismailia uuid;
begin
  select id into owner_id from public.profiles order by created_at asc limit 1;
  select id into supplier_id from public.profiles where id <> owner_id order by created_at asc limit 1;
  if owner_id is null then raise exception 'Create at least one registered user before running the demo seed'; end if;

  select id into exc from public.categories where slug='excavators';
  select id into loaders from public.categories where slug='loaders';
  select id into cranes from public.categories where slug='cranes';
  select id into generators from public.categories where slug='generators';
  select id into engines from public.categories where slug='diesel-engines';
  select id into parts from public.categories where slug='spare-parts';
  select id into cat from public.brands where slug='caterpillar';
  select id into komatsu from public.brands where slug='komatsu';
  select id into volvo from public.brands where slug='volvo';
  select id into jcb from public.brands where slug='jcb';
  select id into liebherr from public.brands where slug='liebherr';
  select id into fg from public.brands where slug='fg-wilson';
  select id into perkins from public.brands where slug='perkins';
  select id into cairo from public.governorates where code='cairo';
  select id into giza from public.governorates where code='giza';
  select id into alex from public.governorates where code='alexandria';
  select id into monufia from public.governorates where code='monufia';
  select id into suez from public.governorates where code='suez';
  select id into ismailia from public.governorates where code='ismailia';

  if exc is null or loaders is null or generators is null or parts is null or cairo is null then
    raise exception 'Run the foundation and taxonomy seeds first';
  end if;

  insert into public.equipment_listings(
    id,seller_id,title_ar,slug,category_id,brand_id,model,manufacturing_year,condition,usage_status,
    operating_hours,price,currency,price_visibility,is_negotiable,transaction_type,governorate_id,
    city_or_area,description_ar,engine_type,engine_power,fuel_type,capacity,maintenance_history,
    availability_status,is_featured,status,view_count,interest_count,published_at,expires_at,is_demo
  ) values
  ('51000000-0000-4000-8000-000000000001',owner_id,'حفار كاتربيلر 320D موديل 2018 بحالة ممتازة','حفار-كاتربيلر-320d-تجريبي-51000001',exc,cat,'320D',2018,'used_excellent','normal',6850,4850000,'EGP','visible',true,'sale',cairo,'مدينة نصر','إعلان تجريبي: حفار بحالة تشغيل ممتازة، صيانة دورية ومتاح للفحص والتجربة قبل الاتفاق.','CAT C6.4','148 حصان','diesel','22 طن','تم إجراء صيانة كاملة حديثًا.','available',true,'approved',1240,31,now()-interval '1 day',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000002',owner_id,'حفار كوماتسو PC200-8 جاهز للعمل','حفار-كوماتسو-pc200-تجريبي-51000002',exc,komatsu,'PC200-8',2017,'used_good','normal',8200,3900000,'EGP','visible',true,'sale',giza,'أبو رواش','إعلان تجريبي: حفار مناسب لمشروعات الحفر والمقاولات، مع سجل صيانة أساسي.','Komatsu SAA6D107E','155 حصان','diesel','20 طن','صيانة دورية حسب ساعات التشغيل.','available',false,'approved',865,19,now()-interval '3 days',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000003',owner_id,'لودر فولفو L120H موديل 2020','لودر-فولفو-l120h-تجريبي-51000003',loaders,volvo,'L120H',2020,'used_excellent','light',4300,6750000,'EGP','visible',false,'sale_or_rent',alex,'برج العرب','إعلان تجريبي: لودر قوي وموفر في الوقود، مناسب للمحاجر ومحطات الخرسانة.','Volvo D8J','276 حصان','diesel','باكت 3.5 متر مكعب','فحص شامل خلال الشهر الحالي.','available',true,'approved',990,24,now()-interval '2 days',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000004',owner_id,'باك لودر JCB 3CX موديل 2019','باك-لودر-jcb-3cx-تجريبي-51000004',loaders,jcb,'3CX',2019,'used_excellent','normal',5100,3450000,'EGP','visible',true,'sale',alex,'العامرية','إعلان تجريبي: باك لودر متعدد الاستخدامات بحالة فنية جيدة ومناسب للمرافق والحفر.','JCB Dieselmax','92 حصان','diesel','عمق حفر 5.4 متر','صيانة هيدروليك ومحرك حديثة.','available',false,'approved',760,17,now()-interval '4 days',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000005',owner_id,'ونش ليبهير متحرك حمولة 50 طن','ونش-ليبهير-50-طن-تجريبي-51000005',cranes,liebherr,'LTM 1050',2016,'used_excellent','normal',7400,8900000,'EGP','contact',true,'rent',ismailia,'المنطقة الصناعية','إعلان تجريبي: ونش متحرك مناسب لأعمال التركيبات ورفع المعدات، شامل المشغل والفحص الدوري.','Liebherr Diesel','270 kW','diesel','حمولة 50 طن','صيانة معتمدة وفحص رفع حديث.','available',true,'approved',1320,42,now()-interval '2 days',now()+interval '60 days',true),
  ('51000000-0000-4000-8000-000000000006',owner_id,'مولد FG Wilson قدرة 250 KVA كاتم صوت','مولد-fg-wilson-250-kva-تجريبي-51000006',generators,fg,'P250-5',2022,'like_new','light',950,1450000,'EGP','visible',false,'sale',monufia,'مدينة السادات','إعلان تجريبي: مولد كاتم صوت بلوحة تحكم رقمية وخزان مدمج، مناسب للمصانع والمواقع.','Perkins 1506A','250 KVA','diesel','250 KVA Standby','تم إجراء اختبار حمل وصيانة وقائية.','available',true,'approved',1108,28,now()-interval '1 day',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000007',owner_id,'محرك بيركنز 1106 كامل استيراد','محرك-بيركنز-1106-تجريبي-51000007',engines,perkins,'1106A',2020,'used_excellent','light',2100,620000,'EGP','visible',true,'sale',cairo,'جسر السويس','إعلان تجريبي: محرك ديزل كامل بالمشتملات ومتاح للفحص والاختبار على منصة تشغيل.','Perkins 1106','200 kW','diesel','6 سلندر','تم اختبار الضغط ودورة الزيت.','available',false,'approved',610,12,now()-interval '5 days',now()+interval '90 days',true),
  ('51000000-0000-4000-8000-000000000008',owner_id,'طلمبة هيدروليك أصلية لحفار CAT 320D','طلمبة-هيدروليك-cat-320d-تجريبي-51000008',parts,cat,'320D Main Pump',null,'new','unused',0,285000,'EGP','visible',false,'sale',giza,'الهرم','إعلان تجريبي: طلمبة هيدروليك أصلية جديدة، يلزم مراجعة رقم القطعة قبل الشحن.','Hydraulic Pump',null,'other','مطابقة حسب رقم القطعة','ضمان استبدال عند عدم المطابقة.','available',true,'approved',1430,37,now()-interval '2 days',now()+interval '120 days',true)
  on conflict(id) do update set title_ar=excluded.title_ar,price=excluded.price,status='approved',is_demo=true,published_at=excluded.published_at,updated_at=now();

  update public.equipment_listings set
    seller_display_name = case id
      when '51000000-0000-4000-8000-000000000001' then 'النيل للمعدات الثقيلة'
      when '51000000-0000-4000-8000-000000000003' then 'دلتا لتجارة المعدات'
      when '51000000-0000-4000-8000-000000000005' then 'القناة لخدمات الرفع'
      when '51000000-0000-4000-8000-000000000006' then 'السادات لحلول الطاقة'
      when '51000000-0000-4000-8000-000000000008' then 'مخزن قطع غيار المعدات'
      else 'مؤسسة القاهرة للمقاولات' end,
    seller_verification_status = case when id in ('51000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000005','51000000-0000-4000-8000-000000000006','51000000-0000-4000-8000-000000000008') then 'verified' else 'unverified' end
  where id::text like '51000000-%';

  delete from public.equipment_images where listing_id::text like '51000000-%';
  insert into public.equipment_images(listing_id,storage_path,alt_text,sort_order,is_cover,width,height,file_size_bytes) values
  ('51000000-0000-4000-8000-000000000001','/images/demo/equipment/cat-320.svg','حفار كاتربيلر تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000002','/images/demo/equipment/komatsu.svg','حفار كوماتسو تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000003','/images/demo/equipment/volvo-loader.svg','لودر فولفو تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000004','/images/demo/equipment/jcb.svg','باك لودر JCB تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000005','/images/demo/equipment/crane.svg','ونش متحرك تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000006','/images/demo/equipment/generator.svg','مولد ديزل تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000007','/images/demo/equipment/engine.svg','محرك بيركنز تجريبي',0,true,1200,800,4000),
  ('51000000-0000-4000-8000-000000000008','/images/demo/equipment/parts.svg','طلمبة هيدروليك تجريبية',0,true,1200,800,4000);

  delete from public.equipment_specifications where listing_id::text like '51000000-%';
  insert into public.equipment_specifications(listing_id,label_ar,value_ar,sort_order)
    select id,'نوع البيانات','بيانات تجريبية لعرض إمكانيات المنصة',1 from public.equipment_listings where id::text like '51000000-%'
    union all select id,'المعاينة','متاحة بعد تنسيق موعد من خلال طلب التواصل',2 from public.equipment_listings where id::text like '51000000-%';

  insert into public.wanted_requests(
    id,owner_id,title_ar,slug,request_type,category_id,brand_id,equipment_model,part_name,part_number,
    required_condition,quantity,description_ar,urgency,required_delivery_date,budget_min,budget_max,
    currency,governorate_id,delivery_location,installation_required,delivery_required,status,view_count,
    is_demo,published_at,expires_at
  ) values
  ('52000000-0000-4000-8000-000000000001',owner_id,'مطلوب طلمبة هيدروليك لحفار كاتربيلر 320D','مطلوب-طلمبة-هيدروليك-تجريبي-52000001','spare_part',parts,cat,'320D','طلمبة هيدروليك','320D-MAIN-PUMP','original',1,'طلب تجريبي: مطلوب طلمبة أصلية أو بديل معتمد مع توضيح بلد المنشأ والضمان ومدة التوريد.','machine_stopped',current_date+5,80000,140000,'EGP',cairo,'مدينة نصر، القاهرة',false,true,'published',410,true,now()-interval '2 hours',now()+interval '45 days'),
  ('52000000-0000-4000-8000-000000000002',owner_id,'مطلوب مولد ديزل 250 KVA لمصنع','مطلوب-مولد-250-kva-تجريبي-52000002','generator',generators,perkins,'250 KVA',null,null,'new',1,'طلب تجريبي: مطلوب مولد جديد أو كسر زيرو شامل لوحة ATS والتوصيل والتركيب واختبار الحمل.','within_week',current_date+10,1200000,1750000,'EGP',monufia,'المنطقة الصناعية بمدينة السادات',true,true,'published',295,true,now()-interval '8 hours',now()+interval '45 days'),
  ('52000000-0000-4000-8000-000000000003',owner_id,'مطلوب حفار 20 طن للإيجار لمدة شهرين','مطلوب-حفار-20-طن-ايجار-تجريبي-52000003','equipment_rental',exc,komatsu,'PC200 أو ما يعادله',null,null,'any',1,'طلب تجريبي: مطلوب حفار مع المشغل لمشروع مرافق، يشترط الجاهزية الفنية وإرسال سعر الإيجار الشهري.','urgent',current_date+3,350000,520000,'EGP',giza,'6 أكتوبر، الجيزة',false,true,'published',530,true,now()-interval '1 day',now()+interval '30 days'),
  ('52000000-0000-4000-8000-000000000004',owner_id,'مطلوب صيانة دورة هيدروليك للودر فولفو','مطلوب-صيانة-هيدروليك-لودر-تجريبي-52000004','maintenance',loaders,volvo,'L120H',null,null,'any',1,'طلب تجريبي: يوجد ضعف في حركة الرفع بعد سخونة الزيت، مطلوب فني متخصص للفحص وتقديم تقرير.','machine_stopped',current_date+2,25000,85000,'EGP',alex,'برج العرب، الإسكندرية',true,false,'published',620,true,now()-interval '12 hours',now()+interval '20 days'),
  ('52000000-0000-4000-8000-000000000005',owner_id,'مطلوب محرك بيركنز 1106 كامل أو شورت بلوك','مطلوب-محرك-بيركنز-1106-تجريبي-52000005','engine',engines,perkins,'1106','محرك بيركنز','1106','used',1,'طلب تجريبي: مطلوب محرك بحالة تشغيل جيدة مع فيديو اختبار وبيان ساعات التشغيل إن أمكن.','within_week',current_date+7,300000,650000,'EGP',suez,'المنطقة الصناعية بعتاقة',false,true,'published',350,true,now()-interval '2 days',now()+interval '35 days'),
  ('52000000-0000-4000-8000-000000000006',owner_id,'مطلوب فني مولدات لعمل صيانة دورية','مطلوب-فني-مولدات-تجريبي-52000006','technician',generators,fg,'250 KVA',null,null,'any',1,'طلب تجريبي: مطلوب فني متخصص لإجراء صيانة دورية واختبار لوحة التحكم والحماية داخل الموقع.','normal',current_date+8,12000,30000,'EGP',ismailia,'الإسماعيلية',true,false,'published',180,true,now()-interval '3 days',now()+interval '30 days')
  on conflict(id) do update set title_ar=excluded.title_ar,status='published',is_demo=true,published_at=excluded.published_at,updated_at=now();

  update public.wanted_requests set
    owner_display_name=case id
      when '52000000-0000-4000-8000-000000000001' then 'شركة الأفق للمقاولات'
      when '52000000-0000-4000-8000-000000000002' then 'مصنع النور للصناعات'
      when '52000000-0000-4000-8000-000000000004' then 'دلتا للخرسانة الجاهزة'
      else 'المتحدة للمقاولات' end,
    owner_verification_status=case when id in ('52000000-0000-4000-8000-000000000001','52000000-0000-4000-8000-000000000002','52000000-0000-4000-8000-000000000004') then 'verified' else 'unverified' end
  where id::text like '52000000-%';

  delete from public.wanted_request_media where request_id::text like '52000000-%';
  insert into public.wanted_request_media(request_id,storage_path,bucket_name,media_kind,visibility,file_name,mime_type,file_size_bytes,sort_order) values
  ('52000000-0000-4000-8000-000000000001','/images/demo/requests/request-1.svg','wanted-request-images','general','public','request-1.svg','image/svg+xml',4000,0),
  ('52000000-0000-4000-8000-000000000002','/images/demo/requests/request-2.svg','wanted-request-images','general','public','request-2.svg','image/svg+xml',4000,0),
  ('52000000-0000-4000-8000-000000000003','/images/demo/requests/request-3.svg','wanted-request-images','general','public','request-3.svg','image/svg+xml',4000,0),
  ('52000000-0000-4000-8000-000000000004','/images/demo/requests/request-4.svg','wanted-request-images','old_part','public','request-4.svg','image/svg+xml',4000,0),
  ('52000000-0000-4000-8000-000000000005','/images/demo/requests/request-5.svg','wanted-request-images','general','public','engine-request.svg','image/svg+xml',4000,0),
  ('52000000-0000-4000-8000-000000000006','/images/demo/requests/request-6.svg','wanted-request-images','general','public','service-request.svg','image/svg+xml',4000,0);

  if supplier_id is not null then
    insert into public.request_responses(request_id,responder_id,message,availability_status,proposed_price,currency,delivery_time,item_condition,warranty_information,installation_available,delivery_available,status) values
    ('52000000-0000-4000-8000-000000000001',supplier_id,'عرض تجريبي: القطعة متاحة للاستيراد ويمكن تأكيد المطابقة بعد مراجعة رقم القطعة والصور.', 'available_to_order',118000,'EGP','7 إلى 10 أيام','original','ضمان تشغيل 3 أشهر',false,true,'shortlisted'),
    ('52000000-0000-4000-8000-000000000002',supplier_id,'عرض تجريبي: مولد جديد شامل لوحة ATS والتوصيل والتركيب واختبار الحمل.', 'available_now',1580000,'EGP','خلال 5 أيام','new','ضمان سنة أو 1000 ساعة',true,true,'viewed'),
    ('52000000-0000-4000-8000-000000000004',supplier_id,'عرض تجريبي: متاح فريق صيانة متخصص للفحص داخل الموقع وإصدار تقرير فني.', 'service_available',42000,'EGP','زيارة خلال 48 ساعة','service','ضمان على أعمال الصيانة',true,false,'submitted')
    on conflict(request_id,responder_id) do update set message=excluded.message,proposed_price=excluded.proposed_price,status=excluded.status,updated_at=now();
    update public.request_responses set responder_display_name='المتخصصون لتوريد المعدات',responder_verification_status='verified' where request_id::text like '52000000-%' and responder_id=supplier_id;
  end if;

  insert into public.site_settings(key,value,is_public,description)
  values('demo_mode',jsonb_build_object('enabled',true,'equipment_count',8,'request_count',6),true,'بيانات تجريبية لعرض إمكانيات المنصة')
  on conflict(key) do update set value=excluded.value,is_public=true,description=excluded.description,updated_at=now();
end;
$$;

commit;
