-- ==============================================================================
-- GOPI'S HOME — PHASE 4: LEARNING PATH & CURRICULUM PERSISTENCE MIGRATION
-- Adds curriculum metadata columns and student day-level status tracking
-- ==============================================================================

-- 1. Enhance learning_weeks with project and assessment metadata
ALTER TABLE IF EXISTS public.learning_weeks
  ADD COLUMN IF NOT EXISTS weekly_project_title TEXT,
  ADD COLUMN IF NOT EXISTS weekly_project_desc TEXT,
  ADD COLUMN IF NOT EXISTS weekly_assessment_title TEXT,
  ADD COLUMN IF NOT EXISTS weekly_assessment_status TEXT DEFAULT 'Not Started';

-- 2. Enhance learning_days with full day curriculum and status tracking
ALTER TABLE IF EXISTS public.learning_days
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Completed')),
  ADD COLUMN IF NOT EXISTS learning_objective TEXT,
  ADD COLUMN IF NOT EXISTS practical_exercise TEXT,
  ADD COLUMN IF NOT EXISTS mini_project TEXT,
  ADD COLUMN IF NOT EXISTS key_commands TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS resources_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Create index on day status for fast progress aggregation
CREATE INDEX IF NOT EXISTS idx_learning_days_status ON public.learning_days(status);
CREATE INDEX IF NOT EXISTS idx_learning_days_global_num ON public.learning_days(global_day_number);
