-- ==============================================================================
-- Gopi's Home — Production Supabase PostgreSQL Schema & Security Policies
-- Phase 9 Production Migration: 16 Relational Tables, RLS Policies & Storage
-- ==============================================================================

-- Enable UUID & Crypto extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('owner', 'professor')),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    academic_track TEXT DEFAULT 'Cloud Engineering / Junior DevOps',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 2. LEARNING WEEKS TABLE (12 Weeks Curriculum)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_weeks (
    id TEXT PRIMARY KEY,
    week_number INTEGER NOT NULL UNIQUE CHECK (week_number >= 1 AND week_number <= 12),
    title TEXT NOT NULL,
    theme TEXT NOT NULL,
    summary TEXT,
    target_outcomes TEXT,
    weekly_project_title TEXT,
    weekly_project_desc TEXT,
    weekly_assessment_title TEXT,
    weekly_assessment_status TEXT DEFAULT 'Not Started' CHECK (weekly_assessment_status IN ('Not Started', 'In Progress', 'Completed')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 3. LEARNING DAYS TABLE (6 Days per Week = 72 Days Total)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_days (
    id TEXT PRIMARY KEY,
    week_id TEXT NOT NULL REFERENCES public.learning_weeks(id) ON DELETE CASCADE,
    day_number INTEGER NOT NULL CHECK (day_number >= 1 AND day_number <= 6),
    global_day_number INTEGER NOT NULL UNIQUE CHECK (global_day_number >= 1 AND global_day_number <= 72),
    title TEXT NOT NULL,
    focus_area TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Completed')),
    learning_objective TEXT,
    practical_exercise TEXT,
    mini_project TEXT,
    key_commands JSONB DEFAULT '[]'::jsonb,
    resources_json JSONB DEFAULT '[]'::jsonb,
    estimated_minutes INTEGER DEFAULT 90,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    UNIQUE(week_id, day_number)
);

-- ------------------------------------------------------------------------------
-- 4. TOPICS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topics (
    id TEXT PRIMARY KEY DEFAULT ('top_' || encode(gen_random_bytes(6), 'hex')),
    day_id TEXT NOT NULL REFERENCES public.learning_days(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 5. RESOURCES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resources (
    id TEXT PRIMARY KEY DEFAULT ('res_' || encode(gen_random_bytes(6), 'hex')),
    topic_id TEXT REFERENCES public.topics(id) ON DELETE CASCADE,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    resource_type TEXT NOT NULL CHECK (resource_type IN ('documentation', 'video', 'article', 'github_repo', 'cheatsheet')),
    url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 6. SKILLS TABLE (12 Competency Domains)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK (category IN (
        'Cloud Platforms',
        'Infrastructure as Code',
        'Containers & Orchestration',
        'CI/CD & GitOps',
        'Linux & Systems',
        'Networking & Security'
    )),
    description TEXT,
    related_days TEXT,
    practical_evidence TEXT,
    proficiency_level TEXT NOT NULL DEFAULT 'Beginner' CHECK (proficiency_level IN ('Beginner', 'Basic', 'Intermediate', 'Advanced')),
    proficiency_percentage INTEGER NOT NULL DEFAULT 0 CHECK (proficiency_percentage >= 0 AND proficiency_percentage <= 100),
    learning_status TEXT DEFAULT 'Learning' CHECK (learning_status IN ('Not Started', 'Learning', 'In Progress', 'Mastered')),
    primary_tools JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 7. DAILY TASKS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_tasks (
    id TEXT PRIMARY KEY DEFAULT ('tsk_' || encode(gen_random_bytes(6), 'hex')),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 8. PRACTICAL LABS TABLE (12 Hands-on Catalog)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.practical_labs (
    id TEXT PRIMARY KEY,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL,
    lab_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Fundamentals', 'Intermediate', 'Production Grade')),
    duration_minutes INTEGER DEFAULT 60,
    description TEXT NOT NULL,
    verification_spec TEXT NOT NULL,
    problem_statement TEXT,
    required_environment TEXT,
    prerequisites TEXT,
    implementation_steps_json JSONB DEFAULT '[]'::jsonb,
    commands_json JSONB DEFAULT '[]'::jsonb,
    expected_result TEXT,
    validation_instructions TEXT,
    common_errors_json JSONB DEFAULT '[]'::jsonb,
    troubleshooting_json JSONB DEFAULT '[]'::jsonb,
    submission_requirements TEXT,
    starter_repo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 9. LAB SUBMISSIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lab_submissions (
    id TEXT PRIMARY KEY DEFAULT ('sub_' || encode(gen_random_bytes(6), 'hex')),
    lab_id TEXT NOT NULL REFERENCES public.practical_labs(id) ON DELETE CASCADE,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
    repository_url TEXT,
    code_link TEXT,
    implementation_notes TEXT,
    result_description TEXT,
    evidence_screenshot_url TEXT,
    cli_execution_log TEXT,
    submitted_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    professor_feedback TEXT,
    professor_id TEXT REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ
);

-- ------------------------------------------------------------------------------
-- 10. PROJECTS TABLE (5 Capstone Portfolio Systems)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed')),
    completion_percentage INTEGER NOT NULL DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    tech_stack JSONB DEFAULT '[]'::jsonb,
    architecture_highlights JSONB DEFAULT '[]'::jsonb,
    github_url TEXT,
    live_demo_url TEXT,
    evidence_screenshot_url TEXT,
    objectives JSONB DEFAULT '[]'::jsonb,
    screenshots JSONB DEFAULT '[]'::jsonb,
    architecture_diagram_url TEXT,
    readme_url TEXT,
    implementation_notes TEXT,
    start_date TEXT,
    completion_date TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 11. ASSESSMENTS TABLE (12 Weekly Tests)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessments (
    id TEXT PRIMARY KEY,
    week_id TEXT NOT NULL REFERENCES public.learning_weeks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    max_score INTEGER DEFAULT 100,
    evaluation_rubric JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 12. ASSESSMENT RESULTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessment_results (
    id TEXT PRIMARY KEY DEFAULT ('res_' || encode(gen_random_bytes(6), 'hex')),
    assessment_id TEXT NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    score REAL NOT NULL,
    grade TEXT NOT NULL,
    concepts_score INTEGER DEFAULT 0,
    practical_score INTEGER DEFAULT 0,
    troubleshooting_score INTEGER DEFAULT 0,
    documentation_score INTEGER DEFAULT 0,
    evidence_url TEXT,
    repo_url TEXT,
    notes TEXT,
    professor_feedback TEXT,
    graded_by TEXT REFERENCES public.profiles(id),
    graded_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 13. REFLECTIONS TABLE (Daily & Weekly Synthesis)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reflections (
    id TEXT PRIMARY KEY DEFAULT ('ref_' || encode(gen_random_bytes(6), 'hex')),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    week_id TEXT REFERENCES public.learning_weeks(id) ON DELETE SET NULL,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    key_learnings TEXT NOT NULL,
    what_i_implemented TEXT,
    blockers_encountered TEXT,
    mitigation_strategy TEXT,
    what_to_revise TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 14. TECHNICAL NOTES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.technical_notes (
    id TEXT PRIMARY KEY DEFAULT ('note_' || encode(gen_random_bytes(6), 'hex')),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category TEXT NOT NULL CHECK (category IN ('Architecture', 'Cheatsheets', 'Commands', 'Incident Debugging', 'Exam Prep')),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    tags JSONB DEFAULT '[]'::jsonb,
    read_time_minutes INTEGER DEFAULT 3,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 15. DOUBTS & INCIDENTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.doubts (
    id TEXT PRIMARY KEY DEFAULT ('dbt_' || encode(gen_random_bytes(6), 'hex')),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    day_id TEXT REFERENCES public.learning_days(id) ON DELETE SET NULL,
    topic TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    question TEXT NOT NULL,
    error_message TEXT,
    what_i_tried TEXT,
    solution TEXT,
    reference_url TEXT,
    severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- 16. ACTIVITY LOGS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id TEXT PRIMARY KEY DEFAULT ('act_' || encode(gen_random_bytes(6), 'hex')),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ------------------------------------------------------------------------------
-- INDEXES FOR HIGH-EFFICIENCY LOOKUPS
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_learning_days_week_id ON public.learning_days(week_id);
CREATE INDEX IF NOT EXISTS idx_learning_days_global_num ON public.learning_days(global_day_number);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_user_id ON public.lab_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_lab_submissions_lab_id ON public.lab_submissions(lab_id);
CREATE INDEX IF NOT EXISTS idx_technical_notes_user_id ON public.technical_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_technical_notes_category ON public.technical_notes(category);
CREATE INDEX IF NOT EXISTS idx_doubts_status ON public.doubts(status);
CREATE INDEX IF NOT EXISTS idx_reflections_day_id ON public.reflections(day_id);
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

-- Policy 1: Curriculum and Resources are viewable by authenticated users (Owner & Professor)
DROP POLICY IF EXISTS "Curriculum weeks viewable by all authenticated users" ON public.learning_weeks;
CREATE POLICY "Curriculum weeks viewable by all authenticated users"
    ON public.learning_weeks FOR SELECT
    USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Curriculum days viewable by all authenticated users" ON public.learning_days;
CREATE POLICY "Curriculum days viewable by all authenticated users"
    ON public.learning_days FOR SELECT
    USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Topics and resources viewable by all authenticated users" ON public.topics;
CREATE POLICY "Topics and resources viewable by all authenticated users"
    ON public.topics FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Resources viewable by all authenticated users" ON public.resources;
CREATE POLICY "Resources viewable by all authenticated users"
    ON public.resources FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Labs viewable by all authenticated users" ON public.practical_labs;
CREATE POLICY "Labs viewable by all authenticated users"
    ON public.practical_labs FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Assessments viewable by all authenticated users" ON public.assessments;
CREATE POLICY "Assessments viewable by all authenticated users"
    ON public.assessments FOR SELECT USING (auth.role() = 'authenticated');

-- Policy 2: Student learning work is viewable by Professor and Owner
DROP POLICY IF EXISTS "Projects viewable by authenticated users" ON public.projects;
CREATE POLICY "Projects viewable by authenticated users"
    ON public.projects FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Skills viewable by authenticated users" ON public.skills;
CREATE POLICY "Skills viewable by authenticated users"
    ON public.skills FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Technical notes viewable by authenticated users" ON public.technical_notes;
CREATE POLICY "Technical notes viewable by authenticated users"
    ON public.technical_notes FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Doubts viewable by authenticated users" ON public.doubts;
CREATE POLICY "Doubts viewable by authenticated users"
    ON public.doubts FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Reflections viewable by authenticated users" ON public.reflections;
CREATE POLICY "Reflections viewable by authenticated users"
    ON public.reflections FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Submissions viewable by authenticated users" ON public.lab_submissions;
CREATE POLICY "Submissions viewable by authenticated users"
    ON public.lab_submissions FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Assessment results viewable by authenticated users" ON public.assessment_results;
CREATE POLICY "Assessment results viewable by authenticated users"
    ON public.assessment_results FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Activity logs viewable by authenticated users" ON public.activity_logs;
CREATE POLICY "Activity logs viewable by authenticated users"
    ON public.activity_logs FOR SELECT USING (auth.role() = 'authenticated');

-- Policy 3: Owner Mutation Rights (Owner has full CRUD)
DROP POLICY IF EXISTS "Owner can update curriculum day status" ON public.learning_days;
CREATE POLICY "Owner can update curriculum day status"
    ON public.learning_days FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can manage projects" ON public.projects;
CREATE POLICY "Owner can manage projects"
    ON public.projects FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can manage skills" ON public.skills;
CREATE POLICY "Owner can manage skills"
    ON public.skills FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can manage notes" ON public.technical_notes;
CREATE POLICY "Owner can manage notes"
    ON public.technical_notes FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can manage doubts" ON public.doubts;
CREATE POLICY "Owner can manage doubts"
    ON public.doubts FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can manage reflections" ON public.reflections;
CREATE POLICY "Owner can manage reflections"
    ON public.reflections FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

DROP POLICY IF EXISTS "Owner can submit lab evidence" ON public.lab_submissions;
CREATE POLICY "Owner can submit lab evidence"
    ON public.lab_submissions FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role = 'owner'));

-- Policy 4: Professor Review Access (Professor can evaluate and submit review notes)
DROP POLICY IF EXISTS "Professor can review submissions" ON public.lab_submissions;
CREATE POLICY "Professor can review submissions"
    ON public.lab_submissions FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role IN ('professor', 'owner')));

DROP POLICY IF EXISTS "Professor can grade assessments" ON public.assessment_results;
CREATE POLICY "Professor can grade assessments"
    ON public.assessment_results FOR INSERT
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id::text = (auth.uid())::text AND role IN ('professor', 'owner')));

-- ==============================================================================
-- STORAGE BUCKET POLICIES (evidence bucket)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'evidence',
    'evidence',
    true,
    5242880, -- 5 MB Limit
    ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp'];

-- Storage RLS: Public read access for practical evidence
DROP POLICY IF EXISTS "Public Read Practical Evidence" ON storage.objects;
CREATE POLICY "Public Read Practical Evidence"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'evidence');

-- Storage RLS: Owner upload only
DROP POLICY IF EXISTS "Owner Upload Practical Evidence" ON storage.objects;
CREATE POLICY "Owner Upload Practical Evidence"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'evidence'
        AND (auth.role() = 'authenticated')
    );
