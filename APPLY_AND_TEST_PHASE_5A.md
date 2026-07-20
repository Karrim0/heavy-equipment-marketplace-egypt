# تطبيق واختبار Phase 5A

## 1. المتطلبات

- Phase 4 مطبقة على المشروع.
- الفرع الحالي نظيف أو تم حفظ التعديلات المهمة.
- لا تنسخ `.env.local` من الـPatch.

## 2. إنشاء الفرع

```bat
cd /d E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt

git switch main
git pull origin main
git status

git switch -c feature/phase-5a-ui-branding
```

## 3. تطبيق الـPatch

ضع ملف الـZIP داخل:

```text
E:\A-KAREEM-TECH\PATCHES
```

ثم:

```bat
set PROJECT=E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt
set PATCHZIP=E:\A-KAREEM-TECH\PATCHES\heavy-equipment-marketplace-phase5a-ui-branding-patch.zip
set PATCHDIR=%TEMP%\heavy-equipment-marketplace-phase5a

rmdir /s /q "%PATCHDIR%" 2>nul
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%PATCHZIP%' -DestinationPath '%PATCHDIR%' -Force"
robocopy "%PATCHDIR%" "%PROJECT%" /E /NFL /NDL /NJH /NJS /NP

cd /d "%PROJECT%"
npm install
```

خروج `robocopy` بكود 1 طبيعي ويعني أن ملفات تم نسخها.

## 4. لا يوجد SQL

Phase 5A لا تضيف أي جداول أو سياسات. لا تشغّل أي Migration جديدة لهذه المرحلة.

## 5. الفحوصات التقنية

```bat
taskkill /F /IM node.exe 2>nul
rmdir /s /q .next 2>nul

npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

## 6. Smoke Test للواجهة

### الهوية

- ظهور الشعار في Header وFooter وAuth وDashboard وAdmin.
- ظهور Favicon في المتصفح بعد Hard Refresh.
- عدم وجود صورة مكسورة.

### الصفحة الرئيسية

- Hero واضح على Desktop وMobile.
- البحث يفتح `/marketplace` ويحفظ كلمة البحث.
- أزرار «بيع معدتك» و«اطلب قطعة أو خدمة» تعمل.
- صور التصنيفات تظهر بشكل صحيح.
- الكروت تعرض صورة Supabase أو الصورة الاحتياطية.

### Marketplace وWanted Requests

- Hero banners تظهر.
- الفلاتر تظل تعمل.
- Grid/List يعملان بدون تغيير وظيفي.
- Pagination تعمل.
- Empty state يظهر بشكل احترافي.

### Auth

- Login / Register / Forgot Password / Reset Password تعمل.
- تصميم الصفحة لا يسبب Horizontal Scroll.
- على الموبايل يظهر الفورم بدون لوحة الصورة الجانبية.

### Dashboard وAdmin

- Active navigation واضح.
- كل الروابط القديمة ما زالت تعمل.
- Sidebar يعمل على عرض Desktop.
- بطاقات الإحصائيات تعرض الأرقام الحقيقية.

### Responsive

اختبر:

- 375 × 812
- 768 × 1024
- 1366 × 768

وتأكد من عدم وجود Horizontal Scroll أو أزرار خارج الشاشة.

## 7. Push

```bat
git add .
git status
git commit -m "feat: redesign UI and introduce industrial brand identity"
git push -u origin feature/phase-5a-ui-branding
```

لا تدمج في `main` قبل مراجعة الواجهة على Local وPreview Deployment.
