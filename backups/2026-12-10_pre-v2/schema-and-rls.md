# Pre-Redesign Database Schema & RLS Snapshot (2026-12-10)

**Project:** `https://nxvcjlnnvehwjpghnplp.supabase.co`
**Capture Method:** Read-only PostgREST `GET` inspection (zero mutations).

## Observed Tables & Columns

1. **`public.stats`** (4 rows)
   - `id` (uuid, PK)
   - `label` (text)
   - `value` (text)
   - `display_order` (integer)

2. **`public.showcase`** (40 rows)
   - `id` (uuid, PK)
   - `title` (text)
   - `category` (text) — values: `Photos`, `Videos`, `3D / Unreal`, `Reels`
   - `description` (text, nullable)
   - `thumbnail_url` (text)
   - `youtube_id` (text, nullable)
   - `live_url` (text, nullable)
   - `featured` (boolean)
   - `display_order` (integer)
   - `created_at` (timestamptz)

3. **`public.reviews`** (7 rows)
   - `id` (uuid, PK)
   - `client_name` (text)
   - `client_role` (text)
   - `company` (text)
   - `avatar_url` (text, nullable)
   - `rating` (integer)
   - `review_text` (text)
   - `verified` (boolean)
   - `created_at` (timestamptz)

4. **`public.video_testimonials`** (4 rows)
   - `id` (uuid, PK)
   - `client_name` (text)
   - `client_role` (text, nullable)
   - `company` (text)
   - `youtube_id` (text)
   - `aspect_ratio` (text)
   - `created_at` (timestamptz)

5. **`public.clients_channels`** (7 rows)
   - `id` (uuid, PK)
   - `name` (text)
   - `platform` (text)
   - `url` (text)
   - `avatar_url` (text)
   - `display_order` (integer)
   - `created_at` (timestamptz)

## RLS Policy Notes
- Anonymous `SELECT` is currently allowed on all 5 tables via the publishable key (`apikey` header).
- PostgREST OpenAPI root (`/rest/v1/`) returned `401 Unauthorized` with publishable key only, so exact `pg_policies` definitions require Supabase Dashboard / SQL Editor inspection prior to production cutover.
- Production database was NOT modified during this audit or local v2 redesign.
