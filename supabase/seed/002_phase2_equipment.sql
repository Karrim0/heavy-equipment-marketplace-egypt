begin;

insert into public.categories(slug,name_ar,description_ar,sort_order) values
('excavators','حفارات','حفارات جنزير وعجل ومعدات الحفر',10),
('loaders','لوادر','لوادر أمامية ومفصلية وميني لودر',20),
('bulldozers','بلدوزرات','معدات دفع وتسوية التربة',30),
('cranes','أوناش','أوناش متحركة وبرجية ورفع',40),
('forklifts','فوركلفت','معدات المناولة والرفع داخل المواقع والمخازن',50),
('road-equipment','معدات رصف وطرق','هراسات وفينيشر ومعدات الطرق',60),
('concrete-equipment','معدات خرسانة','خلاطات وطلمبات ومحطات خرسانة',70),
('air-compressors','ضواغط هواء','ضواغط متنقلة وثابتة',80),
('generators','مولدات كهرباء','مولدات ديزل وحلول الطاقة الاحتياطية',90),
('diesel-engines','محركات ديزل','محركات كاملة وقطع محركات',100),
('pumps','طلمبات','طلمبات مياه وصرف وتطبيقات صناعية',110),
('agricultural-heavy','معدات زراعية ثقيلة','جرارات ومعدات زراعية ثقيلة',120),
('quarry-equipment','معدات محاجر','كسارات وغرابيل ومعدات المحاجر',130),
('mining-equipment','معدات تعدين','معدات التعدين والاستخراج',140),
('attachments','ملحقات معدات','بواكت وشواكيش وهيدروليك وملحقات',150),
('spare-parts','قطع غيار','قطع غيار معدات ومحركات وأنظمة هيدروليك',160),
('other-equipment','أخرى','معدات صناعية أو تخصصية أخرى',999)
on conflict(slug) do update set name_ar=excluded.name_ar,description_ar=excluded.description_ar,sort_order=excluded.sort_order;

insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'crawler-excavators','حفارات جنزير',10 from public.categories where slug='excavators'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'wheel-excavators','حفارات عجل',20 from public.categories where slug='excavators'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'wheel-loaders','لوادر أمامية',10 from public.categories where slug='loaders'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'skid-steer-loaders','ميني لودر',20 from public.categories where slug='loaders'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'mobile-cranes','أوناش متحركة',10 from public.categories where slug='cranes'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'tower-cranes','أوناش برجية',20 from public.categories where slug='cranes'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'diesel-generators','مولدات ديزل',10 from public.categories where slug='generators'
on conflict(slug) do nothing;
insert into public.categories(parent_id,slug,name_ar,sort_order)
select id,'generator-parts','قطع غيار مولدات',20 from public.categories where slug='generators'
on conflict(slug) do nothing;

insert into public.brands(slug,name,name_ar,sort_order) values
('caterpillar','Caterpillar','كاتربيلر',10),('komatsu','Komatsu','كوماتسو',20),('volvo','Volvo','فولفو',30),
('jcb','JCB','جي سي بي',40),('hitachi','Hitachi','هيتاشي',50),('hyundai','Hyundai','هيونداي',60),
('doosan','Doosan','دوسان',70),('liebherr','Liebherr','ليبهير',80),('bobcat','Bobcat','بوبكات',90),
('perkins','Perkins','بيركنز',100),('cummins','Cummins','كمنز',110),('deutz','Deutz','ديوتز',120),
('john-deere','John Deere','جون دير',130),('fg-wilson','FG Wilson','إف جي ويلسون',140),
('atlas-copco','Atlas Copco','أطلس كوبكو',150),('manitou','Manitou','مانيتو',160)
on conflict(slug) do update set name=excluded.name,name_ar=excluded.name_ar,sort_order=excluded.sort_order;

commit;
