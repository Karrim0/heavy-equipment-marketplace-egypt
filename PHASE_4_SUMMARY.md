# Phase 4 — Leads and Trust

Phase 4 adds the trust and lead-control layer on top of the equipment marketplace and wanted-request workflows.

## Delivered

- Internal equipment interest requests with daily rate limits.
- Contact-release workflow controlled by administrators.
- Contact exchange for accepted supplier responses.
- Outgoing and incoming lead tracking inside the user dashboard.
- Saved equipment and saved wanted requests.
- In-app notifications, unread counts, dropdown, and full history page.
- Notifications for moderation, supplier responses, lead updates, verification, and account status.
- Content reports for equipment, wanted requests, and supplier responses.
- Admin report moderation and internal notes/audit events.
- Individual, supplier, and company verification requests.
- Private verification-document bucket with signed admin access.
- Account suspension/reactivation and write protection for suspended accounts.
- Admin pages for leads, reports, users, verification, and audit logs.
- RLS policies and security-definer RPCs for sensitive state transitions.
- Protection against users self-assigning verification status.
- Automated validation and permission tests for the new trust module.

## New database objects

- `interest_requests`
- `saved_listings`
- `saved_requests`
- `notifications`
- `reports`
- `admin_notes`
- `profiles.account_status` and suspension metadata
- `verification-documents` private Storage bucket

## Quality checks

- TypeScript: passed
- ESLint: passed with 0 errors and 0 warnings
- Vitest: 9 files, 22 tests passed
- Next.js production build: passed, 35 routes generated
- PostgreSQL syntax parse: passed for migration and seed
