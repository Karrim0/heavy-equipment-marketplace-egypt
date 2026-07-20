# Phase 3 Summary — Wanted Requests

Version: `0.3.0`

## Implemented

### Public wanted-request marketplace

- Real Supabase-backed `/wanted-requests` page.
- Search by title, description, part name, part number, and equipment model.
- Filters for request type, category, brand, governorate, urgency, and requests with images.
- Sorting by newest, most urgent, and most responses.
- Pagination with URL-preserved filter state.
- Responsive professional request cards and public detail pages.
- Related requests and real view counters.

### Request creation and ownership

- Structured multi-section request form.
- Draft and submit-for-review workflow.
- Equipment, part, budget, urgency, location, installation, and delivery fields.
- Private serial-number storage.
- General images, old-part image, private nameplate image, and private PDF/DOCX document.
- Server-side MIME signature, type, size, and count validation.
- Owner dashboard for list, edit, delete, cancel, fulfill, and review history.

### Supplier response workflow

- Structured supplier response form.
- Availability, proposed price, condition, delivery time, warranty, installation, and delivery fields.
- Up to four private image/PDF/DOCX attachments.
- One response per supplier per request.
- Owner can mark viewed, shortlist, accept provisionally, or reject.
- Supplier can withdraw before final acceptance/rejection.
- Owner and responder dashboards for received/submitted responses.

### Admin moderation

- `/admin/requests` moderation queues.
- Admin detail page includes public/private request data, attachments, responses, and review history.
- Approve, reject with reason, or archive.
- Moderation writes both review rows and audit-log rows.

### Database and security

- `wanted_requests`
- `wanted_request_private`
- `wanted_request_media`
- `request_responses`
- `response_attachments`
- `wanted_request_reviews`
- `request_views`
- Complete indexes, foreign keys, constraints, triggers, RPC functions, grants, and RLS.
- Public, private-request, and response-attachment Storage buckets.
- Contact-detail detection in public request and response text.
- Request owner cannot respond to their own request.
- Private media and supplier attachments are restricted to authorized parties.

### Product integration

- Homepage now shows real wanted-request counts and latest requests.
- User dashboard includes request and response statistics.
- Admin dashboard includes wanted-request and supplier-response statistics.
- Dashboard and admin navigation updated.
- Header includes an add-request action.
- README and RLS testing guide updated.

## Files requiring Supabase execution

1. `supabase/migrations/20260720200000_phase3_wanted_requests.sql`
2. `supabase/seed/003_phase3_wanted_requests.sql` — optional development data

The Phase 3 seed inserts demo data only when suitable authenticated users already exist, and marks request rows with `is_demo=true`.
