# Apply and Test Phase 4

## 1. Start from the completed Phase 3 branch/main

```bat
cd /d E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt

git switch main
git pull origin main
git status

git switch -c feature/phase-4-leads-trust
```

Do not continue if `git status` contains unrelated local changes. Commit or stash them first.

## 2. Apply the patch

```bat
set PROJECT=E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt
set PATCHZIP=E:\A-KAREEM-TECH\PATCHES\heavy-equipment-marketplace-phase4-patch.zip
set PATCHDIR=%TEMP%\heavy-equipment-marketplace-phase4

rmdir /s /q "%PATCHDIR%" 2>nul
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%PATCHZIP%' -DestinationPath '%PATCHDIR%' -Force"
robocopy "%PATCHDIR%" "%PROJECT%" /E /NFL /NDL /NJH /NJS /NP

cd /d "%PROJECT%"
```

`robocopy` exit code `1` is normal and means files were copied.

## 3. Install and inspect

No new runtime dependency is required, but run:

```bat
npm install

git status
```

The lockfile uses the public npm registry and contains no internal OpenAI registry URLs.

## 4. Run Supabase SQL

Open Supabase → SQL Editor and run the **contents** of:

```text
supabase\migrations\20260720230000_phase4_leads_trust.sql
```

Then optionally run:

```text
supabase\seed\004_phase4_trust.sql
```

Do not paste the file path itself into SQL Editor.

## 5. Automated checks

```bat
taskkill /F /IM node.exe 2>nul
rmdir /s /q .next 2>nul

npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Expected test result: 9 test files and 22 tests passing.

## 6. Manual smoke test

Use three accounts: admin, User A, and User B.

### Equipment lead

1. User A publishes an approved equipment listing.
2. User B opens the listing, saves it, and sends an interest request.
3. User A sees an incoming request under `/dashboard/leads`.
4. Admin sees it under `/admin/leads`.
5. Admin moves it to review, approves it, then selects **إتاحة التواصل**.
6. Both users see the counterpart's contact details under `/dashboard/leads`.
7. Confirm a second open request on the same listing is rejected.
8. Confirm the daily lead limit is enforced.

### Accepted supplier response contact

1. User A owns a wanted request.
2. User B submits a supplier response.
3. User A accepts the response.
4. User A sends the contact-exchange request from the request dashboard.
5. Admin releases contact details.
6. Both parties see the released contact details.

### Saved items

1. Save and unsave equipment.
2. Save and unsave a wanted request.
3. Verify both sections under `/dashboard/saved`.

### Notifications

1. Approve/reject equipment and requests.
2. Submit and accept a supplier response.
3. Update a lead and a verification request.
4. Verify the header unread counter and `/dashboard/notifications`.
5. Mark one notification and all notifications as read.

### Reports

1. Report another user's equipment and wanted request.
2. Confirm duplicate open reports are blocked.
3. Review/resolve/dismiss reports under `/admin/reports`.
4. Verify the reporter sees the status under `/dashboard/reports`.

### Verification

1. Submit 1–5 PDF/image documents from `/dashboard/verification`.
2. Confirm unsupported files and files over 12MB are rejected.
3. Admin opens signed documents and approves or rejects the request.
4. Verify the profile/company badge status updates.
5. Confirm users cannot change `verification_status` directly.

### Account status

1. Suspend User B from `/admin/users` with a reason.
2. Confirm User B can read their dashboard but cannot create/update marketplace content.
3. Reactivate User B and confirm writes work again.
4. Confirm an admin cannot suspend their own active session through the UI action.

### Security/RLS

- User A cannot read User B's private notifications.
- Users cannot read another user's saved items.
- Only lead parties and admins can read a lead.
- Contact data remains unavailable before `contact_released`.
- Verification documents remain private and use signed admin URLs.
- Non-admin users cannot open Phase 4 admin pages.

## 7. Commit and push

```bat
git add .
git status
git commit -m "feat: complete phase 4 leads and trust"
git push -u origin feature/phase-4-leads-trust
```

After review and merge:

```bat
git switch main
git pull origin main
git merge --no-ff feature/phase-4-leads-trust -m "feat: merge phase 4 leads and trust"
git push origin main

git tag -a v0.4.0 -m "Phase 4: leads, trust, notifications and verification"
git push origin v0.4.0
```
