-- ==============================================================================
-- GOPI'S HOME — PHASE 10: OWNER-CONTROLLED DEVELOPMENT & MAINTENANCE MODE
-- Version-controlled incremental migration. Preserves all existing tables & RLS.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.app_settings (
  id TEXT PRIMARY KEY DEFAULT 'global' CHECK (id = 'global'),
  development_mode BOOLEAN NOT NULL DEFAULT false,
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  announcement_message TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_by TEXT
);

-- Seed singleton global settings row (both modes OFF by default)
INSERT INTO public.app_settings (id, development_mode, maintenance_mode, announcement_message, updated_by)
VALUES ('global', false, false, '', 'system')
ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Authenticated users (Professor & Owner) can read mode status
DROP POLICY IF EXISTS "app_settings_read_authenticated" ON public.app_settings;
CREATE POLICY "app_settings_read_authenticated"
  ON public.app_settings
  FOR SELECT
  TO authenticated
  USING (true);

-- Strictly Owner-only write access (INSERT / UPDATE / DELETE)
DROP POLICY IF EXISTS "app_settings_owner_write" ON public.app_settings;
CREATE POLICY "app_settings_owner_write"
  ON public.app_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id::text = (auth.uid())::text AND p.role = 'owner'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id::text = (auth.uid())::text AND p.role = 'owner'
    )
  );
