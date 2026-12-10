-- ============================================================================
-- SUBHAN SHAHID PORTFOLIO V2 — UNIFIED SCHEMA MIGRATION (ADDITIVE / SAFE)
-- ============================================================================
-- IMPORTANT: DO NOT RUN AGAINST PRODUCTION WITHOUT EXPLICIT AUTHORIZATION.
-- This migration is strictly additive (IF NOT EXISTS) and preserves all
-- existing rows in stats, showcase, reviews, video_testimonials, and
-- clients_channels.
-- ============================================================================

-- 1. Extend existing tables with V2 metadata columns
ALTER TABLE IF EXISTS public.showcase
  ADD COLUMN IF NOT EXISTS media_type text NOT NULL DEFAULT 'video',
  ADD COLUMN IF NOT EXISTS aspect_ratio text NOT NULL DEFAULT '16:9',
  ADD COLUMN IF NOT EXISTS client_name text,
  ADD COLUMN IF NOT EXISTS role text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published';

ALTER TABLE IF EXISTS public.clients_channels
  ADD COLUMN IF NOT EXISTS handle text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published';

ALTER TABLE IF EXISTS public.reviews
  ADD COLUMN IF NOT EXISTS project_title text,
  ADD COLUMN IF NOT EXISTS date_range text,
  ADD COLUMN IF NOT EXISTS budget text,
  ADD COLUMN IF NOT EXISTS rate text,
  ADD COLUMN IF NOT EXISTS hours text,
  ADD COLUMN IF NOT EXISTS contract_type text DEFAULT 'Fixed price',
  ADD COLUMN IF NOT EXISTS endorsed text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;

ALTER TABLE IF EXISTS public.video_testimonials
  ADD COLUMN IF NOT EXISTS thumbnail_url text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;

-- 2. Site Settings / Hero & Contact Profile (singleton row)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  name text NOT NULL,
  brand_mark text NOT NULL DEFAULT 'SUBHAN.',
  role_primary text NOT NULL,
  role_secondary text NOT NULL,
  availability_badge text NOT NULL,
  bio text NOT NULL,
  director_note text,
  hero_image_url text NOT NULL DEFAULT '/hero.jpg',
  intro_reel_youtube_id text NOT NULL DEFAULT 'QLIgdqbA7rc',
  intro_reel_title text NOT NULL DEFAULT 'Showreel 2025',
  intro_reel_subtitle text NOT NULL DEFAULT 'Video Editing • VFX/CGI • 3D & Unreal Engine',
  cv_url text NOT NULL DEFAULT '/SubhanShahid-CV.pdf',
  email text NOT NULL DEFAULT 'rajasubhanahmed@gmail.com',
  phone text NOT NULL DEFAULT '+92 317 1511108',
  location text NOT NULL DEFAULT 'Rawalpindi, Pakistan • Working Worldwide',
  upwork_url text NOT NULL,
  instagram_url text NOT NULL,
  whatsapp_url text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Dynamic Portfolio Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Services & Capabilities
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number_label text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category_slug text,
  deliverables text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Experience & Education
CREATE TABLE IF NOT EXISTS public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('experience', 'education')),
  period text NOT NULL,
  title text NOT NULL,
  organization text NOT NULL,
  summary text,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Skills & Software
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  discipline text NOT NULL,
  icon_url text,
  accent_color text,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Contact Inquiries
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text,
  email text NOT NULL,
  phone text,
  service text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Row-Level Security (RLS) Policies
-- Public visitors can ONLY read published content; mutations require service_role via server-side API.
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'site_settings' AND policyname = 'Public read site_settings') THEN
    CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'categories' AND policyname = 'Public read categories') THEN
    CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'services' AND policyname = 'Public read published services') THEN
    CREATE POLICY "Public read published services" ON public.services FOR SELECT USING (status = 'published');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'experience' AND policyname = 'Public read published experience') THEN
    CREATE POLICY "Public read published experience" ON public.experience FOR SELECT USING (status = 'published');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'skills' AND policyname = 'Public read published skills') THEN
    CREATE POLICY "Public read published skills" ON public.skills FOR SELECT USING (status = 'published');
  END IF;
END $$;
