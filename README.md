# سوق المعدات

منصة عربية RTL متخصصة لسوق المعدات الثقيلة في مصر، مبنية باستخدام Next.js وSupabase مع مراجعة المحتوى وحماية بيانات التواصل.

## الحالة الحالية

- **Phase 1:** الأساس، Auth، Profiles، Roles، Supabase وRLS.
- **Phase 2:** سوق المعدات الكامل، الصور، البحث والفلاتر، صفحات التفاصيل، إدارة إعلانات المستخدم، ومراجعة الإدارة.
- **Phase 3:** طلبات السوق وعروض الموردين — المرحلة التالية.

راجع `PHASE_1_SUMMARY.md` و`PHASE_2_SUMMARY.md` للتفاصيل.

## التقنية

- Next.js 16 App Router وReact 19
- TypeScript Strict
- Tailwind CSS 4
- Supabase PostgreSQL وAuth وStorage وRLS
- Zod وReact Hook Form
- Vitest

## التشغيل المحلي

```bash
npm install
cp .env.example .env.local
npm run dev
```

على Windows CMD:

```bat
copy .env.example .env.local
npm run dev
```

املأ `.env.local` بقيم مشروع Supabase. لا تضع `SUPABASE_SERVICE_ROLE_KEY` في Git أو Client Components.

## قاعدة البيانات

شغّل الملفات بالترتيب:

1. `supabase/migrations/20260720133000_phase1_foundation.sql`
2. `supabase/seed/001_foundation.sql`
3. `supabase/migrations/20260720170000_phase2_equipment_marketplace.sql`
4. `supabase/seed/002_phase2_equipment.sql`

لترقية حساب موجود إلى Admin، عدّل وشغّل:

```text
supabase/admin/001_promote_admin.sql.example
```

## أهم مسارات Phase 2

- `/marketplace` — السوق والفلاتر
- `/marketplace/[slug]` — تفاصيل المعدة
- `/dashboard/equipment` — إعلانات المستخدم
- `/dashboard/equipment/new` — إضافة معدة
- `/admin/equipment` — مراجعة الإدارة
- `/admin/taxonomy` — إدارة التصنيفات والماركات

## فحوصات الجودة

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## قواعد الأمان

- كل الجداول المكشوفة عبر Supabase عليها RLS.
- هوية المستخدم مشتقة من الجلسة على السيرفر، وليس من User ID مرسل من المتصفح.
- الرقم المسلسل محفوظ في جدول خاص لا يملكه الزوار.
- المستخدم لا يستطيع قبول أو نشر إعلانه مباشرة.
- الصور العامة منفصلة عن بيانات التواصل الخاصة، مع سياسات كتابة مرتبطة بمجلد المستخدم وفحص توقيع الملف على السيرفر.
- العمليات الإدارية تتحقق من دور Admin على السيرفر وتسجل Audit Log.

## النشر على Vercel

1. ادفع المشروع إلى GitHub.
2. استورده داخل Vercel.
3. أضف متغيرات البيئة.
4. غيّر `NEXT_PUBLIC_SITE_URL` إلى رابط الإنتاج.
5. أضف رابط الإنتاج وAuth callback داخل Supabase.
6. طبّق جميع migrations وseed المطلوبة قبل فتح التسجيل للعامة.

## المرحلة التالية

Phase 3 ستضيف Wanted Requests، المرفقات، ردود الموردين، وقائمة العروض داخل Dashboard.
