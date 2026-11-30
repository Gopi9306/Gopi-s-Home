-- ==============================================================================
-- GOPI'S HOME — PHASE 5: DAILY LEARNING, PRACTICAL LABS & ASSESSMENTS
-- Adds comprehensive schema for 16-element daily lesson, dedicated lab workspaces,
-- multi-channel evidence submission, and weighted weekly assessments.
-- ==============================================================================

-- 1. Enhance learning_days with full 16-element lesson architecture
ALTER TABLE IF EXISTS public.learning_days
  ADD COLUMN IF NOT EXISTS concepts_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS technical_explanation TEXT,
  ADD COLUMN IF NOT EXISTS required_tools_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS env_setup TEXT,
  ADD COLUMN IF NOT EXISTS practical_steps_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS expected_output TEXT,
  ADD COLUMN IF NOT EXISTS real_world_application TEXT,
  ADD COLUMN IF NOT EXISTS troubleshooting_exercises_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS practical_assignment TEXT,
  ADD COLUMN IF NOT EXISTS completion_checklist_json JSONB DEFAULT '[]'::jsonb;

-- 2. Enhance practical_labs with 10 dedicated workspace specifications
ALTER TABLE IF EXISTS public.practical_labs
  ADD COLUMN IF NOT EXISTS problem_statement TEXT,
  ADD COLUMN IF NOT EXISTS required_environment TEXT,
  ADD COLUMN IF NOT EXISTS prerequisites TEXT,
  ADD COLUMN IF NOT EXISTS implementation_steps_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS commands_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS expected_result TEXT,
  ADD COLUMN IF NOT EXISTS validation_instructions TEXT,
  ADD COLUMN IF NOT EXISTS common_errors_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS troubleshooting_json JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS submission_requirements TEXT,
  ADD COLUMN IF NOT EXISTS starter_repo_url TEXT;

-- 3. Enhance lab_submissions with evidence metadata
DO $$
BEGIN
  -- Safely drop day_id if it was created with an incompatible type
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'lab_submissions' AND column_name = 'day_id'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE public.lab_submissions DROP COLUMN day_id CASCADE;
  END IF;

  -- Add day_id as UUID matching learning_days(id)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'lab_submissions' AND column_name = 'day_id'
  ) THEN
    ALTER TABLE public.lab_submissions
      ADD COLUMN day_id UUID REFERENCES public.learning_days(id) ON DELETE SET NULL;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    -- Fallback for environments where learning_days.id is TEXT
    BEGIN
      ALTER TABLE public.lab_submissions
        ADD COLUMN IF NOT EXISTS day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL;
    EXCEPTION
      WHEN OTHERS THEN NULL;
    END;
END $$;

ALTER TABLE IF EXISTS public.lab_submissions
  ADD COLUMN IF NOT EXISTS code_link TEXT,
  ADD COLUMN IF NOT EXISTS implementation_notes TEXT,
  ADD COLUMN IF NOT EXISTS result_description TEXT;

-- 4. Enhance assessment_results with weighted breakdown
ALTER TABLE IF EXISTS public.assessment_results
  ADD COLUMN IF NOT EXISTS concepts_score REAL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS practical_score REAL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS troubleshooting_score REAL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS documentation_score REAL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS evidence_url TEXT,
  ADD COLUMN IF NOT EXISTS repo_url TEXT,
  ADD COLUMN IF NOT EXISTS notes TEXT;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_lab_submissions_day_id ON public.lab_submissions(day_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_assessment_id ON public.assessment_results(assessment_id);
