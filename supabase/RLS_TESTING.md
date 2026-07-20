# RLS testing guide

Use separate browser profiles or Supabase test users: Owner A, Owner B, Admin, and an anonymous browser.

## Phase 1

- A user can read and update only their own profile.
- A normal user cannot assign roles or change verification status.
- Contact/profile data is not publicly readable.
- Profile media paths must start with the authenticated user's UUID.

## Phase 2 — equipment marketplace

### Anonymous visitor

- Can read active categories and brands.
- Can read only `approved` equipment listings and their image/specification rows.
- Cannot read drafts, pending, rejected, paused, sold, private serial numbers, reviews, or listing-view rows.
- Cannot insert, update, or delete equipment data.

### Listing owner

- Can insert a listing only with their own `seller_id`; status defaults to `draft`.
- Can read all their own listings regardless of status.
- Can edit/delete only `draft` or `rejected` listings.
- Cannot set `status`, `is_featured`, `view_count`, `interest_count`, or seller verification fields by direct table update.
- Can submit a draft/rejected listing only through `submit_equipment_listing`.
- Submission fails when the profile is incomplete or the listing has no image.
- Can upload/delete files only under `equipment-media/<their-user-id>/...`.
- Cannot read or mutate another owner's private listing data or images.
- Can pause/resume/mark sold only through `set_equipment_owner_status` and only for allowed transitions.

### Admin

- Can read all listing states, private listing data, moderation reviews, and view records.
- Can approve/reject/hide/feature through the server admin workflow.
- Can manage categories and brands; normal users cannot mutate taxonomy tables.
- Every moderation action should create an `equipment_listing_reviews` row and an `audit_logs` row.

## Required adversarial checks

1. Send another user's listing UUID to edit/delete actions.
2. Attempt a direct PostgREST update setting `status='approved'` as a normal user.
3. Attempt to insert a listing with another user's `seller_id`.
4. Attempt to upload to another user's Storage folder.
5. Fetch an unapproved listing as `anon`.
6. Query `equipment_listing_private` as `anon` and as a different authenticated user.
7. Try submitting a listing without images.

8. Upload a renamed non-image file with an image MIME type and confirm server signature validation rejects it.
9. Attempt to save a subcategory under another subcategory and confirm the database rejects it.


## Phase 3 — wanted requests and supplier responses

### Anonymous visitor

- Can read only requests in public states: `published`, `receiving_responses`, `matched`, or `fulfilled`.
- Can read only public request media, never serial numbers, nameplate images, private documents, responses, or response attachments.
- Cannot submit a response without authentication.

### Request owner

- Can create requests only with their own `owner_id` and default `draft` status.
- Can edit/delete only `draft` or `rejected` requests.
- Cannot directly set moderation fields, response count, view count, snapshots, or status.
- Can submit through `submit_wanted_request`.
- Can read all responses and attachments linked to their own request.
- Can shortlist, accept, reject, or mark a response viewed only through `set_request_response_status`.
- Can cancel or mark fulfilled only through `set_wanted_request_owner_status`.

### Supplier / responder

- Cannot respond to their own request.
- Can submit only one response per request.
- Can respond only while the request is `published` or `receiving_responses`.
- Can read only responses they submitted.
- Can withdraw only `submitted`, `viewed`, or `shortlisted` responses.
- Can upload response attachments only under `response-attachments/<their-user-id>/<response-id>/...`.
- Cannot read another supplier's response or attachment.

### Admin

- Can read every request state, private request data, all responses, reviews, and view records.
- Can approve, reject, or archive through `moderate_wanted_request`.
- Every moderation action must create both a `wanted_request_reviews` row and an `audit_logs` row.

## Phase 3 adversarial checks

1. Insert a request using another user's `owner_id`.
2. Directly update a request from `draft` to `published`.
3. Read `wanted_request_private` as anonymous or another user.
4. Fetch a private nameplate/document URL as an unauthorized user.
5. Respond to your own request.
6. Submit a second response to the same request.
7. Read another supplier's response or attachment.
8. Accept a response while authenticated as someone other than the request owner.
9. Upload files outside the authenticated user's Storage folder.
10. Put an email, phone number, or WhatsApp mention in public request/response text and confirm validation rejects it.
