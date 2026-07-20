# سوق المعدات

منصة عربية RTL متخصصة لسوق المعدات الثقيلة في مصر، مبنية باستخدام Next.js وSupabase مع مراجعة المحتوى وحماية بيانات التواصل.

## الحالة الحالية

- **Phase 1:** الأساس، Auth، Profiles، Roles، Supabase وRLS.
- **Phase 2:** سوق المعدات الكامل، الصور، البحث والفلاتر، صفحات التفاصيل، إدارة إعلانات المستخدم، ومراجعة الإدارة.
- **Phase 3:** طلبات السوق، الصور والمستندات، عروض الموردين، إدارة العروض، ومراجعة الإدارة.

راجع ملفات `PHASE_1_SUMMARY.md` و`PHASE_2_SUMMARY.md` و`PHASE_3_SUMMARY.md`.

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
5. `supabase/migrations/20260720200000_phase3_wanted_requests.sql`
6. `supabase/seed/003_phase3_wanted_requests.sql`

لترقية حساب موجود إلى Admin، عدّل وشغّل:

```text
supabase/admin/001_promote_admin.sql.example
```

## أهم المسارات

### سوق المعدات

- `/marketplace`
- `/marketplace/[slug]`
- `/dashboard/equipment`
- `/dashboard/equipment/new`
- `/admin/equipment`
- `/admin/taxonomy`

### طلبات السوق

- `/wanted-requests`
- `/wanted-requests/[slug]`
- `/dashboard/requests`
- `/dashboard/requests/new`
- `/dashboard/requests/[id]`
- `/dashboard/responses`
- `/admin/requests`
- `/admin/requests/[id]`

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
- الأرقام المسلسلة وصور لوحات البيانات والمستندات الحساسة تحفظ في مسارات خاصة.
- المستخدم لا يستطيع نشر إعلان أو طلب مباشرة؛ المحتوى يدخل مراجعة الإدارة.
- صاحب الطلب لا يستطيع إرسال عرض على طلبه.
- كل مورد يستطيع إرسال عرض واحد فقط لكل طلب.
- بيانات التواصل ممنوعة داخل النصوص العامة والعروض، ولا تُشارك تلقائيًا.
- مرفقات الموردين خاصة بصاحب العرض وصاحب الطلب والإدارة فقط.
- العمليات الإدارية تسجل سجل مراجعة وAudit Log.

## النشر على Vercel

1. ادفع المشروع إلى GitHub.
2. استورده داخل Vercel.
3. أضف متغيرات البيئة.
4. غيّر `NEXT_PUBLIC_SITE_URL` إلى رابط الإنتاج.
5. أضف رابط الإنتاج وAuth callback داخل Supabase.
6. طبّق جميع migrations قبل فتح التسجيل للعامة.
7. Seed Phase 3 اختياري للتطوير فقط، وكل بياناته موسومة `is_demo=true`.

## المرحلة التالية

Phase 4 ستضيف طلبات التواصل وإطلاق بيانات الاتصال بشكل مُدار، المفضلة، الإشعارات، البلاغات، التوثيق، وسجل الإدارة الموسع.

## Phase 4 — Leads and Trust

The application now includes controlled interest requests, administrator-approved contact exchange, saved items, in-app notifications, reports, verification documents, account suspension, and audit tooling. Apply `supabase/migrations/20260720230000_phase4_leads_trust.sql` after the Phase 3 migration. Detailed steps are in `APPLY_AND_TEST_PHASE_4.md`.

## Phase 5A — Visual Identity and UI/UX

This patch introduces the first production-design pass without changing database behavior or business workflows:

- New configurable brand identity for **سوق المعدات**.
- SVG logo mark, horizontal logo, favicon, web manifest, and social preview image.
- Industrial navy-and-amber design tokens and reusable visual utilities.
- Redesigned header, mobile navigation, footer, homepage, marketplace, wanted requests, auth shell, user dashboard, and admin shell.
- Original local industrial illustrations for hero banners and major equipment categories.
- Stronger responsive behavior, visible focus states, reduced-motion support, and a skip-to-content link.
- Updated equipment and wanted-request cards with image-first layouts and professional empty-state imagery.

No Supabase migration is required for Phase 5A. Apply the patch, run the standard checks, and review the responsive UI before starting Admin Completion in Phase 5B.
