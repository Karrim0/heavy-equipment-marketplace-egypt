# Phase 2 completed — Equipment Marketplace

## Product functionality

- Production database schema for categories, brands, equipment listings, private serial numbers, images, specifications, moderation reviews, and listing views.
- Full RLS policies and column-level grants for public visitors, listing owners, and administrators.
- Public `equipment-media` bucket with owner-only upload/update/delete rules and file restrictions.
- Arabic equipment form with draft saving, server validation, multiple image upload, previews, cover image, deletion, and ordering.
- Public marketplace backed by Supabase with keyword search, categories, brands, condition, governorate, sale/rental, price, year, verified seller, featured, sorting, and pagination.
- Public equipment details page with gallery, technical specifications, seller privacy summary, view tracking, sharing, and similar listings.
- User dashboard for creating, editing, submitting, pausing, resuming, marking sold, and deleting allowed listings.
- Secure admin dashboard for approval, rejection reasons, hiding, featuring, audit logging, and review history.
- Admin taxonomy management for creating, editing, ordering, activating, and deactivating categories, subcategories, and brands.
- Homepage now displays real approved-listing counts, categories, and latest equipment.

## Quality and security

- User identity is always derived from the secure Supabase session.
- Serial numbers are stored in a separate private table and are never publicly selectable.
- Users cannot publish or approve their own listings directly.
- Submission requires a completed profile and at least one image.
- Listing state changes use restricted PostgreSQL functions.
- Uploads are limited to 10 JPG/PNG/WebP files, 8 MB per image, with MIME and file-signature validation.
- Database triggers verify category/subcategory hierarchy and active marketplace references.
- Added validation and owner-permission tests.

## Manual setup

Run these after the Phase 1 SQL files:

1. `supabase/migrations/20260720170000_phase2_equipment_marketplace.sql`
2. `supabase/seed/002_phase2_equipment.sql`
3. Optional: adapt and run `supabase/admin/001_promote_admin.sql.example`
