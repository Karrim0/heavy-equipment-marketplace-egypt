# Apply and Test — Demo Data

## Apply

Copy this patch over the project after Phase 5A and the route hotfix.

Add locally and in Vercel Production/Preview:

```env
NEXT_PUBLIC_DEMO_MODE=true
```

Then run the full contents of:

```text
supabase/seed/005_demo_marketplace_data.sql
```

The seed needs at least one registered account. A second account is optional and enables sample supplier responses.

## Verify

```bat
taskkill /F /IM node.exe 2>nul
rmdir /s /q .next 2>nul
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Check `/`, `/marketplace`, `/wanted-requests`, and the detail pages.

## Hide later

Set `NEXT_PUBLIC_DEMO_MODE=false` and redeploy. Demo records disappear from public feeds and public detail routes without deletion.

To permanently remove them, run:

```text
supabase/seed/006_remove_demo_marketplace_data.sql
```
