# Apply and Test Phase 3

Phase 3 must be applied after Phase 2 is installed, tested, committed, and pushed.

## 1. Prepare the repository

```bat
cd /d E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt

git switch main
git pull origin main
git status

git switch -c feature/phase-3-wanted-requests
```

The working tree should be clean before applying the patch.

## 2. Apply the ZIP patch

Put the patch in:

```text
E:\A-KAREEM-TECH\PATCHES\heavy-equipment-marketplace-phase3-patch.zip
```

Run:

```bat
set PROJECT=E:\A-KAREEM-TECH\heavy-equipment-marketplace-egypt
set PATCHZIP=E:\A-KAREEM-TECH\PATCHES\heavy-equipment-marketplace-phase3-patch.zip
set PATCHDIR=%TEMP%\heavy-equipment-marketplace-phase3

rmdir /s /q "%PATCHDIR%" 2>nul

powershell -NoProfile -Command "Expand-Archive -LiteralPath '%PATCHZIP%' -DestinationPath '%PATCHDIR%' -Force"

robocopy "%PATCHDIR%" "%PROJECT%" /E /NFL /NDL /NJH /NJS /NP

cd /d "%PROJECT%"
```

`robocopy` exit code `1` normally means files were copied successfully.

## 3. Install dependencies

Phase 3 adds no new npm dependency, but run:

```bat
npm install
```

Do not run `npm audit fix --force`.

## 4. Run Supabase SQL

Open Supabase SQL Editor and paste the complete content of:

```text
supabase\migrations\20260720200000_phase3_wanted_requests.sql
```

Run it once.

Optional development seed:

```text
supabase\seed\003_phase3_wanted_requests.sql
```

The seed only creates demo rows when existing users and required Phase 2 taxonomy data are available. Public production queries exclude `is_demo=true`.

Do not paste the file path into SQL Editor. Paste the SQL content inside the file.

## 5. Quality checks

```bat
taskkill /F /IM node.exe 2>nul

rmdir /s /q .next 2>nul

npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

## 6. Functional test flow

### User A — request owner

1. Sign in with a completed profile.
2. Open `/dashboard/requests/new`.
3. Create a spare-part request and save as draft.
4. Edit the draft and add:
   - General image.
   - Old-part image.
   - Private nameplate image.
   - PDF or DOCX.
5. Submit for review.
6. Confirm the public page is unavailable before approval.

### Admin

1. Open `/admin/requests`.
2. Review the request and private files.
3. Reject once with a clear reason.
4. Confirm User A can see the reason and edit.
5. Resubmit and approve.
6. Confirm the request appears in `/wanted-requests`.

### User B — supplier

1. Sign in with another completed profile.
2. Open the approved request.
3. Submit a structured response with an attachment.
4. Confirm a second response to the same request is rejected.
5. Confirm User B cannot view private request documents or other suppliers' responses.

### User A — response management

1. Open `/dashboard/requests/[id]`.
2. Confirm the supplier response and private attachment are visible.
3. Mark viewed.
4. Add to shortlist.
5. Accept provisionally.
6. Confirm the request status becomes `matched`.

### Security checks

1. Request owner cannot respond to their own request.
2. Anonymous visitor cannot read serial numbers, nameplate images, private documents, responses, or response attachments.
3. Another signed-in user cannot edit/delete the request.
4. Phone, email, or WhatsApp data in public request/response text is rejected.
5. Renamed or corrupted files are rejected by server signature validation.
6. Storage upload paths must begin with the authenticated user's UUID.

## 7. Commit and push

After all checks pass:

```bat
git add .

git status

git commit -m "feat: complete phase 3 wanted requests"

git push -u origin feature/phase-3-wanted-requests
```

Merge after review:

```bat
git switch main

git pull origin main

git merge --no-ff feature/phase-3-wanted-requests -m "merge: phase 3 wanted requests"

git push origin main

git tag -a v0.3.0 -m "Phase 3: wanted requests and supplier responses"

git push origin v0.3.0
```
