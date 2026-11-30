-- ==============================================================================
-- GOPI'S HOME — SUPABASE POSTGRESQL DATABASE SCHEMA (PHASE 3)
-- Architecture: 16 Relational Tables with Strict RLS, Foreign Keys & Storage
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFILES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'professor')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  academic_track TEXT DEFAULT 'Cloud Engineering / Junior DevOps',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 2. LEARNING WEEKS (12 Weeks Total)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_weeks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  week_number INT NOT NULL UNIQUE CHECK (week_number >= 1 AND week_number <= 12),
  title TEXT NOT NULL,
  theme TEXT NOT NULL,
  summary TEXT,
  target_outcomes TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 3. LEARNING DAYS (6 Days per Week = 72 Global Days)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_days (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  week_id UUID NOT NULL REFERENCES public.learning_weeks(id) ON DELETE CASCADE,
  day_number INT NOT NULL CHECK (day_number >= 1 AND day_number <= 6),
  global_day_number INT NOT NULL UNIQUE CHECK (global_day_number >= 1 AND global_day_number <= 72),
  title TEXT NOT NULL,
  focus_area TEXT NOT NULL,
  estimated_minutes INT NOT NULL DEFAULT 90,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_week_day UNIQUE (week_id, day_number)
);

-- ------------------------------------------------------------------------------
-- 4. TOPICS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  day_id UUID NOT NULL REFERENCES public.learning_days(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 5. RESOURCES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic_id UUID REFERENCES public.topics(id) ON DELETE CASCADE,
  day_id UUID REFERENCES public.learning_days(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('documentation', 'video', 'article', 'github_repo', 'cheatsheet')),
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 6. SKILLS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN (
    'Cloud Platforms',
    'Infrastructure as Code',
    'Containers & Orchestration',
    'CI/CD & GitOps',
    'Linux & Systems',
    'Networking & Security'
  )),
  proficiency_level TEXT NOT NULL DEFAULT 'Learning' CHECK (proficiency_level IN ('Beginner', 'Learning', 'Proficient', 'Advanced')),
  proficiency_percentage INT NOT NULL DEFAULT 0 CHECK (proficiency_percentage >= 0 AND proficiency_percentage <= 100),
  primary_tools TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 7. DAILY TASKS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  day_id UUID NOT NULL REFERENCES public.learning_days(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority TEXT NOT NULL DEFAULT 'high' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 8. PRACTICAL LABS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.practical_labs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  day_id UUID REFERENCES public.learning_days(id) ON DELETE SET NULL,
  lab_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('AWS', 'Terraform', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Monitoring')),
  difficulty TEXT NOT NULL DEFAULT 'Fundamentals' CHECK (difficulty IN ('Fundamentals', 'Intermediate', 'Production Grade')),
  duration_minutes INT NOT NULL DEFAULT 45,
  description TEXT NOT NULL,
  verification_spec TEXT NOT NULL,
  starter_repo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 9. LAB SUBMISSIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lab_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lab_id UUID NOT NULL REFERENCES public.practical_labs(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'rejected')),
  repository_url TEXT,
  evidence_screenshot_url TEXT,
  cli_execution_log TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  professor_feedback TEXT,
  professor_id UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ
);

-- ------------------------------------------------------------------------------
-- 10. PROJECTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed')),
  completion_percentage INT NOT NULL DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  tech_stack TEXT[] DEFAULT '{}',
  architecture_highlights TEXT[] DEFAULT '{}',
  github_url TEXT,
  live_demo_url TEXT,
  evidence_screenshot_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 11. ASSESSMENTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  week_id UUID NOT NULL REFERENCES public.learning_weeks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  max_score INT NOT NULL DEFAULT 100,
  evaluation_rubric JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 12. ASSESSMENT RESULTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL,
  grade TEXT NOT NULL,
  professor_feedback TEXT,
  graded_by UUID REFERENCES public.profiles(id),
  graded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 13. REFLECTIONS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reflections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_id UUID REFERENCES public.learning_weeks(id) ON DELETE SET NULL,
  day_id UUID REFERENCES public.learning_days(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  key_learnings TEXT NOT NULL,
  challenges_encountered TEXT,
  next_steps TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 14. TECHNICAL NOTES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.technical_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Architecture', 'Cheatsheets', 'Commands', 'Incident Debugging', 'Exam Prep')),
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  read_time_minutes INT NOT NULL DEFAULT 3,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 15. DOUBTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.doubts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_id UUID REFERENCES public.learning_days(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'under_investigation')),
  solution TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 16. ACTIVITY LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_learning_days_week_id ON public.learning_days(week_id);
CREATE INDEX IF NOT EXISTS idx_topics_day_id ON public.topics(day_id);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_day_id ON public.daily_tasks(day_id);
CREATE INDEX IF NOT EXISTS idx_daily_tasks_user_id ON public.daily_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_practical_labs_day_id ON public.practical_labs(day_id);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_lab_id ON public.lab_submissions(lab_id);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_user_id ON public.lab_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_reflections_user_id ON public.reflections(user_id);
CREATE INDEX IF NOT EXISTS idx_technical_notes_user_id ON public.technical_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_doubts_user_id ON public.doubts(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON public.activity_logs(user_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practical_labs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reflections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 1. Curriculum Public / Authenticated Read
CREATE POLICY "Anyone authenticated can view learning syllabus" ON public.learning_weeks
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view learning days" ON public.learning_days
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view topics" ON public.topics
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view resources" ON public.resources
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view skills" ON public.skills
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view practical labs" ON public.practical_labs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone authenticated can view assessments" ON public.assessments
  FOR SELECT TO authenticated USING (true);

-- 2. Owner Full CRUD Policies
CREATE POLICY "Owner full CRUD on profiles" ON public.profiles
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on skills" ON public.skills
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on daily_tasks" ON public.daily_tasks
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on lab_submissions" ON public.lab_submissions
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on projects" ON public.projects
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on reflections" ON public.reflections
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on technical_notes" ON public.technical_notes
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on doubts" ON public.doubts
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

CREATE POLICY "Owner full CRUD on activity_logs" ON public.activity_logs
  FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'owner');

-- 3. Professor Read-Only Policies for Learning Records
CREATE POLICY "Professor can view owner submissions" ON public.lab_submissions
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view owner projects" ON public.projects
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view owner reflections" ON public.reflections
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view owner notes" ON public.technical_notes
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view owner doubts" ON public.doubts
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view assessment results" ON public.assessment_results
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

CREATE POLICY "Professor can view activity logs" ON public.activity_logs
  FOR SELECT TO authenticated USING (auth.jwt() ->> 'role' = 'professor');

-- Professor evaluation rights (can update lab review feedback)
CREATE POLICY "Professor can update review feedback on lab submissions" ON public.lab_submissions
  FOR UPDATE TO authenticated
  USING (auth.jwt() ->> 'role' = 'professor')
  WITH CHECK (auth.jwt() ->> 'role' = 'professor');

-- ==============================================================================
-- SUPABASE STORAGE CONFIGURATION
-- ==============================================================================
-- Bucket: evidence-screenshots (Max 5MB, images only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidence-screenshots',
  'evidence-screenshots',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp']::text[];

-- Storage Policies
CREATE POLICY "Owner can upload evidence" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'evidence-screenshots' AND
    auth.jwt() ->> 'role' = 'owner'
  );

CREATE POLICY "Anyone authenticated can view evidence" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'evidence-screenshots');
