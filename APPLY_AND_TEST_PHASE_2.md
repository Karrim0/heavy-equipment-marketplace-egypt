# Apply and test Phase 2 on Windows

## 1. Prepare the repository

```bat
cd /d E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt

git switch main
git pull origin main
git status

git switch -c feature/phase-2-equipment-marketplace
```

Your working tree should be clean before copying the patch.

## 2. Extract the patch

Assuming the downloaded ZIP is in `E:\A-KAREEM-TECH\PATCHES`:

```bat
set PROJECT=E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt
set PATCHZIP=E:\A-KAREEM-TECH\PATCHES\heavy-equipment-marketplace-phase2-patch.zip
set PATCHDIR=%TEMP%\heavy-equipment-marketplace-phase2

rmdir /s /q "%PATCHDIR%" 2>nul
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%PATCHZIP%' -DestinationPath '%PATCHDIR%' -Force"
robocopy "%PATCHDIR%" "%PROJECT%" /E /NFL /NDL /NJH /NJS /NP
cd /d "%PROJECT%"
```

`robocopy` may return exit code 1 when files were copied successfully. That is normal.

## 3. Install packages

No new runtime dependency was added, but refresh the existing installation and lock file:

```bat
npm install
```

Do not use `npm audit fix --force`.

## 4. Apply Supabase SQL

Open Supabase → SQL Editor. Copy and run the full contents of these files in order:

```text
supabase\migrations\20260720170000_phase2_equipment_marketplace.sql
supabase\seed\002_phase2_equipment.sql
```

Do not paste the file path itself into SQL Editor; paste the SQL code inside each file.

## 5. Promote your account to admin

Open:

```text
supabase\admin\001_promote_admin.sql.example
```

Replace `YOUR_ADMIN_EMAIL@example.com` with your registered email, copy the SQL into Supabase SQL Editor, and run it once. Log out and sign in again afterward so the role is reflected in the fresh session.

## 6. Run checks

```bat
rmdir /s /q .next 2>nul

npm run typecheck
npm run lint
npm run test
npm run build
```

## 7. Run the app

```bat
npm run dev
```

Open:

```text
http://localhost:3000
```

## 8. Manual test checklist

1. Sign in with a completed profile.
2. Open `/dashboard/equipment/new`.
3. Create a draft without images.
4. Edit it, add several images, select a cover, and reorder existing images.
5. Send it for review.
6. Confirm the owner cannot edit it while it is `pending_review`.
7. Sign in with the admin account and open `/admin/equipment`.
8. Reject it with a clear reason, then confirm the owner can edit and resubmit.
9. Approve it and confirm it appears on `/marketplace` and the homepage.
10. Open `/admin/taxonomy`, add/edit a category and brand, and verify inactive items disappear from public forms.
11. Test keyword search, category, brand, condition, governorate, price, sorting, and pagination.
12. Open its public details page and confirm private serial/contact data is absent.
13. Pause, resume, and mark the approved listing as sold from the owner dashboard.
14. Try accessing another user's private listing URL and confirm it is blocked.

## 9. Commit and push

```bat
git status
git add .
git commit -m "feat: complete phase 2 equipment marketplace"
git push -u origin feature/phase-2-equipment-marketplace
```

After testing and merging into `main`:

```bat
git switch main
git pull origin main
git tag -a v0.2.0 -m "Phase 2: equipment marketplace and moderation"
git push origin v0.2.0
```
