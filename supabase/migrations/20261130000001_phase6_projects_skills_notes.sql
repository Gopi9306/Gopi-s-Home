-- ==============================================================================
-- GOPI'S HOME — PHASE 6: PROJECTS, SKILLS, AND NOTES SCHEMA MIGRATION
-- ==============================================================================

-- 1. Enhance projects table with full portfolio specifications
ALTER TABLE IF EXISTS public.projects
  ADD COLUMN IF NOT EXISTS objectives JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS architecture_diagram_url TEXT,
  ADD COLUMN IF NOT EXISTS readme_url TEXT,
  ADD COLUMN IF NOT EXISTS implementation_notes TEXT,
  ADD COLUMN IF NOT EXISTS start_date TEXT,
  ADD COLUMN IF NOT EXISTS completion_date TEXT,
  ADD COLUMN IF NOT EXISTS screenshots JSONB DEFAULT '[]'::jsonb;

-- 2. Enhance skills table with Phase 6 fields and categories
ALTER TABLE IF EXISTS public.skills
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS related_days TEXT,
  ADD COLUMN IF NOT EXISTS practical_evidence TEXT,
  ADD COLUMN IF NOT EXISTS learning_status TEXT DEFAULT 'Learning';

-- 3. Enhance doubts table with structured debugging workflow
ALTER TABLE IF EXISTS public.doubts
  ADD COLUMN IF NOT EXISTS question TEXT,
  ADD COLUMN IF NOT EXISTS error_message TEXT,
  ADD COLUMN IF NOT EXISTS what_i_tried TEXT,
  ADD COLUMN IF NOT EXISTS solution TEXT,
  ADD COLUMN IF NOT EXISTS reference_url TEXT;

-- 4. Enhance reflections table with implementation & revision targets
ALTER TABLE IF EXISTS public.reflections
  ADD COLUMN IF NOT EXISTS what_i_implemented TEXT,
  ADD COLUMN IF NOT EXISTS what_to_revise TEXT;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_skills_category ON public.skills(category);
CREATE INDEX IF NOT EXISTS idx_doubts_status ON public.doubts(status);
