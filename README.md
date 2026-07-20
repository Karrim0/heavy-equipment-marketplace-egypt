# سوق المعدات — Phase 1

Arabic RTL foundation for an Egyptian heavy-equipment marketplace. This phase includes the secure product foundation, not fake marketplace buttons pretending the later modules are finished.

## Stack

- Next.js 16 App Router
- React 19 + strict TypeScript
- Tailwind CSS 4
- Supabase PostgreSQL, Auth, Storage, RLS
- `@supabase/ssr` cookie sessions
- Zod validation
- React Hook Form installed for upcoming multi-step equipment/request forms
- Vitest

## Start locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with values from Supabase Project Settings. Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code.

## Database

Run in order:

1. `supabase/migrations/20260720133000_phase1_foundation.sql`
2. `supabase/seed/001_foundation.sql`

Or use the Supabase CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase db seed
```

## Supabase Auth URLs

Add these to Auth URL Configuration:

- `http://localhost:3000`
- `http://localhost:3000/auth/callback`
- Your production site and callback after deployment

## Quality checks

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## First admin

Create a normal account, copy its Auth user UUID, then run:

```sql
insert into public.user_roles(user_id,role)
values('REPLACE_WITH_USER_UUID','admin')
on conflict(user_id,role) do nothing;
```

## Security notes

- Identity comes from the server session, never a browser-submitted user ID.
- Every Phase 1 API-facing table has RLS enabled.
- Users can edit their own profile only.
- Verification status and role assignment are not user-editable columns.
- Contact fields are private by default.
- The Storage bucket is private and namespaced by user UUID.
- Auth callback redirects accept internal paths only.

## Deploy to Vercel

1. Push to GitHub.
2. Import into Vercel.
3. Add environment variables.
4. Set `NEXT_PUBLIC_SITE_URL` to the production origin.
5. Add the production callback URL in Supabase Auth.
6. Apply migrations before public registration.

## Roadmap

- Phase 2: equipment listings, image galleries, marketplace filters, listing moderation
- Phase 3: wanted requests and supplier responses
- Phase 4: leads, notifications, saved items, reports, verification
- Phase 5: SEO, accessibility, performance, tests, deployment hardening
