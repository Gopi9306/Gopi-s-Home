-- ==============================================================================
-- GOPI'S HOME — PHASE 6: FINAL PHASE PROJECTS & GITHUB SUBMISSION TRACKING
-- Version-controlled incremental migration. Preserves all existing tables & RLS.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.phase_projects (
  id TEXT PRIMARY KEY,
  week_id UUID NOT NULL UNIQUE REFERENCES public.learning_weeks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Not Started' CHECK (
    status IN ('Not Started', 'In Progress', 'Completed', 'Submitted to GitHub')
  ),
  github_url TEXT,
  checklist_json JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_phase_projects_week_id ON public.phase_projects(week_id);
CREATE INDEX IF NOT EXISTS idx_phase_projects_status ON public.phase_projects(status);

-- Row Level Security: Authenticated users (Professor & Owner) can read; Owner can write
ALTER TABLE public.phase_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "phase_projects_read_authenticated" ON public.phase_projects;
CREATE POLICY "phase_projects_read_authenticated"
  ON public.phase_projects
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "phase_projects_owner_all" ON public.phase_projects;
CREATE POLICY "phase_projects_owner_all"
  ON public.phase_projects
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
