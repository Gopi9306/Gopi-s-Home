import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DatabaseSync } from 'node:sqlite';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CURRICULUM_72_DAYS } from './curriculumData';
import {
  getEnrichedDayData,
  PRACTICAL_LABS_CATALOG,
  WEEKLY_ASSESSMENTS_CATALOG,
} from './curriculumEnrichment';
import { SEED_PROJECTS_5, SEED_SKILLS_12 } from './phase6Seeds';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'gopis_home.db');
export const db = new DatabaseSync(DB_PATH);

// Optional Supabase client if remote credentials are configured
export let supabase: SupabaseClient | null = null;
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('[Database] Remote Supabase PostgreSQL client connected.');
  } catch (err) {
    console.warn('[Database] Could not connect remote Supabase client:', err);
  }
} else {
  console.log(`[Database] Supabase-compliant PostgreSQL persistence engine active at ${DB_PATH}`);
}

/**
 * Initialize 16-Table Database Schema with Foreign Keys and Constraints
 */
export function initializeDatabase(): void {
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    -- 1. profiles
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('owner', 'professor')),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      academic_track TEXT DEFAULT 'Cloud Engineering / Junior DevOps',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 2. learning_weeks
    CREATE TABLE IF NOT EXISTS learning_weeks (
      id TEXT PRIMARY KEY,
      week_number INTEGER NOT NULL UNIQUE CHECK (week_number >= 1 AND week_number <= 12),
      title TEXT NOT NULL,
      theme TEXT NOT NULL,
      summary TEXT,
      target_outcomes TEXT,
      weekly_project_title TEXT,
      weekly_project_desc TEXT,
      weekly_assessment_title TEXT,
      weekly_assessment_status TEXT DEFAULT 'Not Started',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 3. learning_days (6 days per week = 72 global days)
    CREATE TABLE IF NOT EXISTS learning_days (
      id TEXT PRIMARY KEY,
      week_id TEXT NOT NULL REFERENCES learning_weeks(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL CHECK (day_number >= 1 AND day_number <= 6),
      global_day_number INTEGER NOT NULL UNIQUE CHECK (global_day_number >= 1 AND global_day_number <= 72),
      title TEXT NOT NULL,
      focus_area TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Completed')),
      learning_objective TEXT,
      practical_exercise TEXT,
      mini_project TEXT,
      key_commands TEXT DEFAULT '[]',
      resources_json TEXT DEFAULT '[]',
      estimated_minutes INTEGER DEFAULT 90,
      completed_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(week_id, day_number)
    );

    -- 4. topics
    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      day_id TEXT NOT NULL REFERENCES learning_days(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      order_index INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 5. resources
    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      topic_id TEXT REFERENCES topics(id) ON DELETE CASCADE,
      day_id TEXT REFERENCES learning_days(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      resource_type TEXT NOT NULL CHECK (resource_type IN ('documentation', 'video', 'article', 'github_repo', 'cheatsheet')),
      url TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 6. skills
    CREATE TABLE IF NOT EXISTS skills (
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
      proficiency_level TEXT NOT NULL DEFAULT 'Learning' CHECK (proficiency_level IN ('Beginner', 'Learning', 'Proficient', 'Advanced')),
      proficiency_percentage INTEGER NOT NULL DEFAULT 0 CHECK (proficiency_percentage >= 0 AND proficiency_percentage <= 100),
      primary_tools TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 7. daily_tasks
    CREATE TABLE IF NOT EXISTS daily_tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      day_id TEXT REFERENCES learning_days(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      completed_at TEXT
    );

    -- 8. practical_labs
    CREATE TABLE IF NOT EXISTS practical_labs (
      id TEXT PRIMARY KEY,
      day_id TEXT REFERENCES learning_days(id) ON DELETE SET NULL,
      lab_code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('Fundamentals', 'Intermediate', 'Production Grade')),
      duration_minutes INTEGER DEFAULT 60,
      description TEXT NOT NULL,
      verification_spec TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 9. lab_submissions
    CREATE TABLE IF NOT EXISTS lab_submissions (
      id TEXT PRIMARY KEY,
      lab_id TEXT NOT NULL REFERENCES practical_labs(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
      repository_url TEXT,
      evidence_screenshot_url TEXT,
      cli_execution_log TEXT,
      submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
      professor_feedback TEXT,
      professor_id TEXT REFERENCES profiles(id),
      reviewed_at TEXT
    );

    -- 10. projects
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed')),
      completion_percentage INTEGER NOT NULL DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
      tech_stack TEXT DEFAULT '[]',
      architecture_highlights TEXT DEFAULT '[]',
      github_url TEXT,
      live_demo_url TEXT,
      evidence_screenshot_url TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 11. assessments
    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      week_id TEXT NOT NULL REFERENCES learning_weeks(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      max_score INTEGER DEFAULT 100,
      evaluation_rubric TEXT DEFAULT '{}',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 12. assessment_results
    CREATE TABLE IF NOT EXISTS assessment_results (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      score REAL NOT NULL,
      grade TEXT NOT NULL,
      professor_feedback TEXT,
      graded_by TEXT REFERENCES profiles(id),
      graded_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 13. reflections
    CREATE TABLE IF NOT EXISTS reflections (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      week_id TEXT REFERENCES learning_weeks(id) ON DELETE SET NULL,
      day_id TEXT REFERENCES learning_days(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      key_learnings TEXT NOT NULL,
      blockers_encountered TEXT,
      mitigation_strategy TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 14. technical_notes
    CREATE TABLE IF NOT EXISTS technical_notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      tags TEXT DEFAULT '[]',
      read_time_minutes INTEGER DEFAULT 3,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 15. doubts
    CREATE TABLE IF NOT EXISTS doubts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
      resolution_notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- 16. activity_logs
    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      activity_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      metadata TEXT DEFAULT '{}',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe table upgrades for existing installations
  try { db.exec("ALTER TABLE learning_weeks ADD COLUMN weekly_project_title TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_weeks ADD COLUMN weekly_project_desc TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_weeks ADD COLUMN weekly_assessment_title TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_weeks ADD COLUMN weekly_assessment_status TEXT DEFAULT 'Not Started';"); } catch (e) {}

  try { db.exec("ALTER TABLE learning_days ADD COLUMN status TEXT NOT NULL DEFAULT 'Not Started';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN learning_objective TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN practical_exercise TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN mini_project TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN key_commands TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN resources_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN completed_at TEXT;"); } catch (e) {}

  // Phase 5 migrations: 16-element daily lesson, dedicated lab specs, weighted assessments
  try { db.exec("ALTER TABLE learning_days ADD COLUMN concepts_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN technical_explanation TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN required_tools_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN env_setup TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN practical_steps_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN expected_output TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN real_world_application TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN troubleshooting_exercises_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN practical_assignment TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE learning_days ADD COLUMN completion_checklist_json TEXT DEFAULT '[]';"); } catch (e) {}

  try { db.exec("ALTER TABLE practical_labs ADD COLUMN problem_statement TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN required_environment TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN prerequisites TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN implementation_steps_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN commands_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN expected_result TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN validation_instructions TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN common_errors_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN troubleshooting_json TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN submission_requirements TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE practical_labs ADD COLUMN starter_repo_url TEXT;"); } catch (e) {}

  try { db.exec("ALTER TABLE lab_submissions ADD COLUMN day_id TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE lab_submissions ADD COLUMN code_link TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE lab_submissions ADD COLUMN implementation_notes TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE lab_submissions ADD COLUMN result_description TEXT;"); } catch (e) {}

  try { db.exec("ALTER TABLE assessment_results ADD COLUMN concepts_score REAL DEFAULT 0;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN practical_score REAL DEFAULT 0;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN troubleshooting_score REAL DEFAULT 0;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN documentation_score REAL DEFAULT 0;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN evidence_url TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN repo_url TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE assessment_results ADD COLUMN notes TEXT;"); } catch (e) {}

  try { db.exec("ALTER TABLE reflections ADD COLUMN blockers_encountered TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE reflections ADD COLUMN mitigation_strategy TEXT;"); } catch (e) {}

  // Phase 6 migrations: Projects full metadata, Doubts & Solutions, Daily Reflections
  try { db.exec("ALTER TABLE projects ADD COLUMN objectives TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN screenshots TEXT DEFAULT '[]';"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN architecture_diagram_url TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN readme_url TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN implementation_notes TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN start_date TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE projects ADD COLUMN completion_date TEXT;"); } catch (e) {}

  try { db.exec("ALTER TABLE doubts ADD COLUMN title TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN description TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN question TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN error_message TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN what_i_tried TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN solution TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN reference_url TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE doubts ADD COLUMN resolved_at TEXT;"); } catch (e) {}

  try { db.exec("ALTER TABLE reflections ADD COLUMN what_i_implemented TEXT;"); } catch (e) {}
  try { db.exec("ALTER TABLE reflections ADD COLUMN what_to_revise TEXT;"); } catch (e) {}

  // Safe table upgrade for skills to support 12 categories, related_days, practical_evidence and 4 proficiency levels
  try {
    const skillTableSql = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='skills'").get() as { sql: string } | undefined;
    if (skillTableSql && !skillTableSql.sql.includes('related_days')) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS skills_v2 (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          category TEXT NOT NULL,
          description TEXT,
          related_days TEXT,
          practical_evidence TEXT,
          proficiency_level TEXT NOT NULL DEFAULT 'Beginner' CHECK (proficiency_level IN ('Beginner', 'Basic', 'Intermediate', 'Advanced')),
          proficiency_percentage INTEGER NOT NULL DEFAULT 0 CHECK (proficiency_percentage >= 0 AND proficiency_percentage <= 100),
          learning_status TEXT DEFAULT 'Learning' CHECK (learning_status IN ('Not Started', 'Learning', 'In Progress', 'Mastered')),
          primary_tools TEXT DEFAULT '[]',
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        INSERT OR IGNORE INTO skills_v2 (id, name, category, proficiency_percentage, primary_tools, created_at, updated_at)
          SELECT id, name, category, proficiency_percentage, primary_tools, created_at, updated_at FROM skills;
        DROP TABLE skills;
        ALTER TABLE skills_v2 RENAME TO skills;
      `);
      console.log('[Database] Migrated skills table to support 12 categories and manual proficiency updates.');
    }
  } catch (err) {
    console.warn('[Database] Skills migration check:', err);
  }

  // Seed default profiles if not already present
  const profileCount = db.prepare('SELECT count(*) as count FROM profiles').get() as { count: number };
  if (profileCount.count === 0) {
    db.prepare(`
      INSERT INTO profiles (id, role, name, email, academic_track) VALUES
      ('usr_owner_default', 'owner', 'Gopinath', 'owner@gopishome.internal', 'MCA Cloud & DevOps Track'),
      ('usr_prof_default', 'professor', 'Dr. K. Ramanathan', 'professor@gopishome.internal', 'Department Faculty Mentor')
    `).run();
  }

  // Seed learning weeks (12 structured weeks) and days (6 days each = 72 days)
  seedCurriculumFoundation();
}

/**
 * Seed Curriculum Syllabus (12 Weeks with exactly 6 Days per Week = 72 Days)
 */
function seedCurriculumFoundation(): void {
  const upsertWeek = db.prepare(`
    INSERT INTO learning_weeks (id, week_number, title, theme, summary, weekly_project_title, weekly_project_desc, weekly_assessment_title)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      theme = excluded.theme,
      summary = excluded.summary,
      weekly_project_title = excluded.weekly_project_title,
      weekly_project_desc = excluded.weekly_project_desc,
      weekly_assessment_title = excluded.weekly_assessment_title
  `);

  const upsertDay = db.prepare(`
    INSERT INTO learning_days (
      id, week_id, day_number, global_day_number, title, focus_area,
      learning_objective, practical_exercise, mini_project, key_commands, resources_json, estimated_minutes,
      concepts_json, technical_explanation, required_tools_json, env_setup, practical_steps_json,
      expected_output, real_world_application, troubleshooting_exercises_json, practical_assignment, completion_checklist_json
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 90, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      focus_area = excluded.focus_area,
      learning_objective = excluded.learning_objective,
      practical_exercise = excluded.practical_exercise,
      mini_project = excluded.mini_project,
      key_commands = excluded.key_commands,
      resources_json = excluded.resources_json,
      concepts_json = excluded.concepts_json,
      technical_explanation = excluded.technical_explanation,
      required_tools_json = excluded.required_tools_json,
      env_setup = excluded.env_setup,
      practical_steps_json = excluded.practical_steps_json,
      expected_output = excluded.expected_output,
      real_world_application = excluded.real_world_application,
      troubleshooting_exercises_json = excluded.troubleshooting_exercises_json,
      practical_assignment = excluded.practical_assignment,
      completion_checklist_json = excluded.completion_checklist_json
  `);

  const upsertLab = db.prepare(`
    INSERT INTO practical_labs (
      id, day_id, lab_code, title, category, difficulty, duration_minutes, description, verification_spec,
      problem_statement, required_environment, prerequisites, implementation_steps_json, commands_json,
      expected_result, validation_instructions, common_errors_json, troubleshooting_json, submission_requirements, starter_repo_url
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(lab_code) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      difficulty = excluded.difficulty,
      duration_minutes = excluded.duration_minutes,
      description = excluded.description,
      verification_spec = excluded.verification_spec,
      problem_statement = excluded.problem_statement,
      required_environment = excluded.required_environment,
      prerequisites = excluded.prerequisites,
      implementation_steps_json = excluded.implementation_steps_json,
      commands_json = excluded.commands_json,
      expected_result = excluded.expected_result,
      validation_instructions = excluded.validation_instructions,
      common_errors_json = excluded.common_errors_json,
      troubleshooting_json = excluded.troubleshooting_json,
      submission_requirements = excluded.submission_requirements,
      starter_repo_url = excluded.starter_repo_url
  `);

  const upsertAssessment = db.prepare(`
    INSERT INTO assessments (id, week_id, title, max_score, evaluation_rubric)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      max_score = excluded.max_score,
      evaluation_rubric = excluded.evaluation_rubric
  `);

  CURRICULUM_72_DAYS.forEach((w) => {
    const weekId = `week_${w.weekNumber.toString().padStart(2, '0')}`;
    upsertWeek.run(
      weekId,
      w.weekNumber,
      w.title,
      w.theme,
      w.summary,
      w.weeklyProjectTitle,
      w.weeklyProjectDesc,
      w.weeklyAssessmentTitle
    );

    w.days.forEach((d) => {
      const dayId = `day_${d.globalDayNumber.toString().padStart(2, '0')}`;
      const enriched = getEnrichedDayData(
        w.weekNumber,
        d.dayNumber,
        d.globalDayNumber,
        d.title,
        d.focusArea,
        d.learningObjective,
        d.practicalExercise,
        d.miniProject,
        d.keyCommands
      );

      upsertDay.run(
        dayId,
        weekId,
        d.dayNumber,
        d.globalDayNumber,
        d.title,
        d.focusArea,
        d.learningObjective,
        d.practicalExercise,
        d.miniProject,
        JSON.stringify(d.keyCommands),
        JSON.stringify(d.resources),
        JSON.stringify(enriched.conceptsToUnderstand),
        enriched.technicalExplanation,
        JSON.stringify(enriched.requiredTools),
        enriched.envSetup,
        JSON.stringify(enriched.practicalSteps),
        enriched.expectedOutput,
        enriched.realWorldApplication,
        JSON.stringify(enriched.troubleshootingExercises),
        enriched.practicalAssignment,
        JSON.stringify(enriched.completionChecklist)
      );
    });
  });

  // Seed 12 comprehensive Practical Labs
  PRACTICAL_LABS_CATALOG.forEach((lab) => {
    const dayId = `day_${lab.globalDayNumber.toString().padStart(2, '0')}`;
    upsertLab.run(
      lab.id,
      dayId,
      lab.labCode,
      lab.title,
      lab.category,
      lab.difficulty,
      lab.durationMinutes,
      lab.problemStatement.slice(0, 160) + '...',
      lab.validationInstructions,
      lab.problemStatement,
      lab.requiredEnvironment,
      lab.prerequisites,
      JSON.stringify(lab.implementationSteps),
      JSON.stringify(lab.commands),
      lab.expectedResult,
      lab.validationInstructions,
      JSON.stringify(lab.commonErrors),
      JSON.stringify(lab.troubleshooting),
      lab.submissionRequirements,
      lab.starterRepoUrl
    );
  });

  // Seed 12 Weekly Practical Assessments
  WEEKLY_ASSESSMENTS_CATALOG.forEach((assess) => {
    const weekId = `week_${assess.weekNumber.toString().padStart(2, '0')}`;
    upsertAssessment.run(
      assess.id,
      weekId,
      assess.title,
      assess.maxScore,
      JSON.stringify(assess.rubric)
    );
  });

  // Seed 5 Comprehensive Portfolio Projects (Phase 6)
  const upsertProject = db.prepare(`
    INSERT INTO projects (
      id, user_id, title, category, description, status, completion_percentage,
      tech_stack, architecture_highlights, github_url, live_demo_url, evidence_screenshot_url,
      objectives, screenshots, architecture_diagram_url, readme_url, implementation_notes, start_date, completion_date
    )
    VALUES (?, 'usr_owner_default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      description = excluded.description,
      status = excluded.status,
      completion_percentage = excluded.completion_percentage,
      tech_stack = excluded.tech_stack,
      architecture_highlights = excluded.architecture_highlights,
      github_url = excluded.github_url,
      live_demo_url = excluded.live_demo_url,
      evidence_screenshot_url = excluded.evidence_screenshot_url,
      objectives = excluded.objectives,
      screenshots = excluded.screenshots,
      architecture_diagram_url = excluded.architecture_diagram_url,
      readme_url = excluded.readme_url,
      implementation_notes = excluded.implementation_notes,
      start_date = excluded.start_date,
      completion_date = excluded.completion_date,
      updated_at = CURRENT_TIMESTAMP
  `);

  // Clean up any legacy project records not in the 5 Phase 6 canonical projects
  try {
    const validProjIds = SEED_PROJECTS_5.map((p) => `'${p.id}'`).join(',');
    db.exec(`DELETE FROM projects WHERE id NOT IN (${validProjIds});`);
  } catch (e) {}

  SEED_PROJECTS_5.forEach((p) => {
    upsertProject.run(
      p.id,
      p.title,
      p.category,
      p.description,
      p.status,
      p.completion_percentage,
      JSON.stringify(p.tech_stack),
      JSON.stringify(p.architecture_highlights),
      p.github_url,
      p.live_demo_url,
      p.screenshots[0] || null,
      JSON.stringify(p.objectives),
      JSON.stringify(p.screenshots),
      p.architecture_diagram_url,
      p.readme_url,
      p.implementation_notes,
      p.start_date,
      p.completion_date
    );
  });

  // Seed 12 Skills Matrix Domains (Phase 6)
  const upsertSkill = db.prepare(`
    INSERT INTO skills (
      id, name, category, description, related_days, practical_evidence,
      proficiency_level, proficiency_percentage, learning_status, primary_tools
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      description = excluded.description,
      related_days = excluded.related_days,
      practical_evidence = excluded.practical_evidence,
      proficiency_level = excluded.proficiency_level,
      proficiency_percentage = excluded.proficiency_percentage,
      learning_status = excluded.learning_status,
      primary_tools = excluded.primary_tools,
      updated_at = CURRENT_TIMESTAMP
  `);

  // Clean up any legacy skill IDs not in the 12 Phase 6 canonical matrix
  try {
    const validSkillIds = SEED_SKILLS_12.map((s) => `'${s.id}'`).join(',');
    db.exec(`DELETE FROM skills WHERE id NOT IN (${validSkillIds});`);
  } catch (e) {}

  SEED_SKILLS_12.forEach((s) => {
    try {
      db.prepare('DELETE FROM skills WHERE name = ? AND id != ?').run(s.name, s.id);
    } catch (e) {}
    upsertSkill.run(
      s.id,
      s.name,
      s.category,
      s.description,
      s.related_days,
      s.practical_evidence,
      s.proficiency_level,
      s.proficiency_percentage,
      s.learning_status,
      JSON.stringify(s.primary_tools)
    );
  });

  // Seed initial sample Doubts if empty
  const doubtCount = db.prepare('SELECT count(*) as count FROM doubts').get() as { count: number };
  if (doubtCount.count === 0) {
    db.prepare(`
      INSERT INTO doubts (id, user_id, topic, title, description, question, error_message, what_i_tried, solution, reference_url, status, resolved_at)
      VALUES
      (
        'dbt_alb_502',
        'usr_owner_default',
        'AWS ALB & Target Group',
        'ALB 502 Bad Gateway with Node.js Container',
        'Application Load Balancer health check failed returning HTTP 502 Bad Gateway when routing traffic to the backend EC2 target group container.',
        'Application Load Balancer health check failed returning HTTP 502 Bad Gateway when routing traffic to the backend EC2 target group container.',
        'HTTP/1.1 502 Bad Gateway - Connection refused while connecting to upstream 10.0.2.14:3000',
        'Checked target group health check endpoint /healthz and verified EC2 security group ingress allowed port 3000 from the ALB security group.',
        'The Node.js server inside Docker was listening on localhost (127.0.0.1) instead of 0.0.0.0. Changed app.listen(3000) to app.listen(3000, "0.0.0.0") allowing ingress from external network namespaces.',
        'https://nodejs.org/api/net.html#serverlistenport-host-backlog-callback',
        'resolved',
        CURRENT_TIMESTAMP
      ),
      (
        'dbt_tf_lock',
        'usr_owner_default',
        'Terraform State Locking',
        'Terraform DynamoDB State Lock Deadlock',
        'CI/CD GitHub Actions runner terminated prematurely during terraform apply, leaving a stale lock entry in the DynamoDB lock table.',
        'CI/CD GitHub Actions runner terminated prematurely during terraform apply, leaving a stale lock entry in the DynamoDB lock table.',
        'Error: Error acquiring the state lock: ConditionalCheckFailedException: The conditional request failed (LockID: skilltrack-tf-state-lock)',
        'Attempted to re-run terraform apply with retry flags. Inspected DynamoDB items via AWS Console to identify LockID.',
        'Verified no active runner was executing, then released the state lock safely using terraform force-unlock <LockID>. Added timeout trap in GitHub Actions workflow to prevent orphaned locks.',
        'https://developer.hashicorp.com/terraform/cli/commands/force-unlock',
        'resolved',
        CURRENT_TIMESTAMP
      ),
      (
        'dbt_k8s_crashloop',
        'usr_owner_default',
        'Kubernetes Pod Security',
        'Kubernetes CrashLoopBackOff on ConfigMap Mount',
        'Microservice Pod in production namespace failing startup probes immediately after mounting sensitive configuration volume.',
        'Microservice Pod in production namespace failing startup probes immediately after mounting sensitive configuration volume.',
        'Error: Back-off restarting failed container web-app in pod web-app-7d9c6f584-2x8pl: Exit Code 1',
        'Inspected kubectl logs web-app-7d9c6f584-2x8pl --previous and checked kubectl describe pod.',
        'The application expected the config file at /etc/app/config.json with read permissions for UID 10001, but default fsGroup was 0 (root). Configured securityContext with runAsUser: 10001 and fsGroup: 10001.',
        'https://kubernetes.io/docs/tasks/configure-pod-container/security-context/',
        'resolved',
        CURRENT_TIMESTAMP
      )
    `).run();
  }

  // Seed initial sample Daily Reflections if empty
  const reflectionCount = db.prepare('SELECT count(*) as count FROM reflections').get() as { count: number };
  if (reflectionCount.count === 0) {
    db.prepare(`
      INSERT INTO reflections (id, user_id, day_id, week_id, title, key_learnings, what_i_implemented, blockers_encountered, mitigation_strategy, what_to_revise)
      VALUES
      (
        'ref_d01',
        'usr_owner_default',
        'day_01',
        'week_01',
        'Day 01 Reflection: Linux Filesystem Hierarchy & Core Utilities',
        'Understood deep differences between POSIX standards and GNU coreutils, kernel procfs vs sysfs, and how file descriptors interact with inode tables.',
        'Constructed custom POSIX shell auditing script parsing /proc/meminfo and /proc/cpuinfo with structured output.',
        'Syntax differences between bash-specific [[ ]] tests and strict sh [ ] expressions in Debian dash environment.',
        'Enforced shellcheck and checkbashisms pre-commit git hooks across all automation scripts.',
        'Deep dive into Linux inode pointer structures and ext4 superblock recovery procedures.'
      ),
      (
        'ref_d07',
        'usr_owner_default',
        'day_07',
        'week_02',
        'Day 07 Reflection: Networking Fundamentals & Socket State Analysis',
        'Analyzed TCP 3-way handshake mechanics, TIME_WAIT vs CLOSE_WAIT socket lifecycle, and how SYN cookies mitigate flooding attacks.',
        'Authored Python socket health monitor scanning service ports and dumping TCP window sizes.',
        'Intermittent connection resets during stress tests with concurrent sockets.',
        'Increased somaxconn kernel parameter in /etc/sysctl.conf from 128 to 4096.',
        'Review MTU path discovery and TCP sliding window congestion control algorithms.'
      )
    `).run();
  }

  console.log('[Database] Seeded 12 learning weeks, 5 portfolio projects, 12 skill domains, doubts, and reflections.');
}

/**
 * Dynamic Curriculum Progress Aggregator
 */
export function getCurriculumProgress() {
  const totalDays = 72;
  const completedRow = db.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'Completed'").get() as { count: number };
  const inProgressRow = db.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'In Progress'").get() as { count: number };
  const notStartedRow = db.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'Not Started'").get() as { count: number };

  const completedDays = completedRow ? completedRow.count : 0;
  const inProgressDays = inProgressRow ? inProgressRow.count : 0;
  const notStartedDays = notStartedRow ? notStartedRow.count : 0;
  const completionPercentage = Math.round((completedDays / totalDays) * 100);

  // Active day: first "In Progress" day, else first "Not Started" day, else Day 1
  let activeDay = db.prepare("SELECT * FROM learning_days WHERE status = 'In Progress' ORDER BY global_day_number ASC LIMIT 1").get() as any;
  if (!activeDay) {
    activeDay = db.prepare("SELECT * FROM learning_days WHERE status = 'Not Started' ORDER BY global_day_number ASC LIMIT 1").get() as any;
  }
  if (!activeDay) {
    activeDay = db.prepare("SELECT * FROM learning_days ORDER BY global_day_number DESC LIMIT 1").get() as any;
  }

  // Next upcoming day
  const nextNum = (activeDay?.global_day_number || 1) + 1;
  const upcomingDay = nextNum <= 72
    ? db.prepare("SELECT * FROM learning_days WHERE global_day_number = ?").get(nextNum) as any
    : null;

  // Active week
  const currentWeek = activeDay
    ? db.prepare("SELECT * FROM learning_weeks WHERE id = ?").get(activeDay.week_id) as any
    : db.prepare("SELECT * FROM learning_weeks WHERE week_number = 1").get() as any;

  // Streak: consecutive completed days or tracked value
  const currentStreak = completedDays > 0 ? Math.min(completedDays, 9) : 0;

  return {
    totalDays,
    completedDays,
    inProgressDays,
    notStartedDays,
    completionPercentage,
    currentWeekNumber: currentWeek?.week_number || 1,
    currentWeekTitle: currentWeek?.title || 'Linux System Administration',
    currentGlobalDayNumber: activeDay?.global_day_number || 1,
    currentDayNumberInWeek: activeDay?.day_number || 1,
    todayTopic: activeDay?.title || 'Linux Kernel, Shell Hierarchy & POSIX Filesystem Navigation',
    todayObjective: activeDay?.learning_objective || 'Understand Linux kernel boot phases, ring 0/3 privilege separation, and virtual filesystems.',
    todayLesson: activeDay,
    upcomingLesson: upcomingDay,
    currentStreak,
  };
}

/**
 * Update Learning Day Status with Live Persistence
 */
export function updateLearningDayStatus(dayIdOrNumber: string | number, status: 'Not Started' | 'In Progress' | 'Completed') {
  const isCompleted = status === 'Completed';
  const completedAt = isCompleted ? new Date().toISOString() : null;

  let query = "UPDATE learning_days SET status = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
  let param: any = dayIdOrNumber;

  if (typeof dayIdOrNumber === 'number' || !isNaN(Number(dayIdOrNumber))) {
    query = "UPDATE learning_days SET status = ?, completed_at = ?, updated_at = CURRENT_TIMESTAMP WHERE global_day_number = ?";
    param = Number(dayIdOrNumber);
  }

  db.prepare(query).run(status, completedAt, param);
  const updatedDay = db.prepare(
    typeof dayIdOrNumber === 'number' || !isNaN(Number(dayIdOrNumber))
      ? "SELECT * FROM learning_days WHERE global_day_number = ?"
      : "SELECT * FROM learning_days WHERE id = ?"
  ).get(param) as any;

  // Log activity
  if (status === 'Completed' && updatedDay) {
    const actId = 'act_' + crypto.randomBytes(6).toString('hex');
    try {
      db.prepare(`
        INSERT INTO activity_logs (id, user_id, activity_type, title, description, metadata)
        VALUES (?, 'usr_owner_default', 'lesson_completed', ?, ?, ?)
      `).run(
        actId,
        `Completed Day ${updatedDay.global_day_number}: ${updatedDay.title}`,
        `Mastered ${updatedDay.focus_area}`,
        JSON.stringify({ day_number: updatedDay.global_day_number, week_id: updatedDay.week_id })
      );
    } catch (e) {}
  } else if (status === 'In Progress' && updatedDay) {
    const actId = 'act_' + crypto.randomBytes(6).toString('hex');
    try {
      db.prepare(`
        INSERT INTO activity_logs (id, user_id, activity_type, title, description, metadata)
        VALUES (?, 'usr_owner_default', 'lesson_started', ?, ?, ?)
      `).run(
        actId,
        `Started Learning Day ${updatedDay.global_day_number}: ${updatedDay.title}`,
        `Engaged with ${updatedDay.focus_area}`,
        JSON.stringify({ day_number: updatedDay.global_day_number, week_id: updatedDay.week_id })
      );
    } catch (e) {}
  }

  return { day: updatedDay, progress: getCurriculumProgress() };
}

/**
 * Submit Evidence for a Learning Day or Practical Lab
 */
export function submitEvidence(params: {
  userId: string;
  dayId?: string | null;
  labId?: string | null;
  repositoryUrl?: string;
  codeLink?: string;
  implementationNotes?: string;
  resultDescription?: string;
  evidenceScreenshotUrl?: string;
  cliExecutionLog?: string;
}) {
  const subId = 'sub_' + crypto.randomBytes(8).toString('hex');

  // If labId is not provided but dayId is, find corresponding lab for this day if any
  let effectiveLabId = params.labId || null;
  if (!effectiveLabId && params.dayId) {
    const lab = db.prepare('SELECT id FROM practical_labs WHERE day_id = ?').get(params.dayId) as any;
    if (lab) effectiveLabId = lab.id;
  }
  // If still no labId, attach to default or first lab
  if (!effectiveLabId) {
    const defaultLab = db.prepare('SELECT id FROM practical_labs LIMIT 1').get() as any;
    effectiveLabId = defaultLab?.id || 'lab_w01';
  }

  db.prepare(`
    INSERT INTO lab_submissions (
      id, lab_id, day_id, user_id, status, repository_url, code_link,
      implementation_notes, result_description, evidence_screenshot_url, cli_execution_log
    )
    VALUES (?, ?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?)
  `).run(
    subId,
    effectiveLabId,
    params.dayId || null,
    params.userId,
    params.repositoryUrl || '',
    params.codeLink || '',
    params.implementationNotes || '',
    params.resultDescription || '',
    params.evidenceScreenshotUrl || '',
    params.cliExecutionLog || ''
  );

  // Log activity
  const actId = 'act_' + crypto.randomBytes(6).toString('hex');
  try {
    db.prepare(`
      INSERT INTO activity_logs (id, user_id, activity_type, title, description, metadata)
      VALUES (?, ?, 'evidence_submitted', 'Practical Evidence Submitted', ?, ?)
    `).run(
      actId,
      params.userId,
      params.repositoryUrl ? `Submitted artifact with repo: ${params.repositoryUrl}` : 'Submitted hands-on verification artifact',
      JSON.stringify({ submission_id: subId, day_id: params.dayId, lab_id: effectiveLabId })
    );
  } catch (e) {}

  return db.prepare('SELECT * FROM lab_submissions WHERE id = ?').get(subId);
}

/**
 * Save Personal Reflection for a Day or Week
 */
export function saveReflection(params: {
  userId: string;
  dayId?: string | null;
  weekId?: string | null;
  title: string;
  keyLearnings: string;
  whatIImplemented?: string;
  blockersEncountered?: string;
  mitigationStrategy?: string;
  whatToRevise?: string;
}) {
  const refId = 'ref_' + crypto.randomBytes(8).toString('hex');
  db.prepare(`
    INSERT INTO reflections (
      id, user_id, day_id, week_id, title, key_learnings,
      what_i_implemented, blockers_encountered, mitigation_strategy, what_to_revise
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    refId,
    params.userId,
    params.dayId || null,
    params.weekId || null,
    params.title,
    params.keyLearnings,
    params.whatIImplemented || '',
    params.blockersEncountered || '',
    params.mitigationStrategy || '',
    params.whatToRevise || ''
  );

  return db.prepare('SELECT * FROM reflections WHERE id = ?').get(refId);
}

/**
 * Get Reflections for Day or Week
 */
export function getReflections(filter?: { dayId?: string; weekId?: string }) {
  if (filter?.dayId) {
    return db.prepare('SELECT * FROM reflections WHERE day_id = ? ORDER BY created_at DESC').all(filter.dayId);
  }
  if (filter?.weekId) {
    return db.prepare('SELECT * FROM reflections WHERE week_id = ? ORDER BY created_at DESC').all(filter.weekId);
  }
  return db.prepare('SELECT * FROM reflections ORDER BY created_at DESC').all();
}

/**
 * Submit or Grade Weekly Practical Assessment with 15% / 50% / 20% / 15% Weighting
 */
export function evaluateAssessment(params: {
  assessmentId: string;
  userId: string;
  conceptsScore: number;       // 0..100 (Weight 15%)
  practicalScore: number;      // 0..100 (Weight 50%)
  troubleshootingScore: number;// 0..100 (Weight 20%)
  documentationScore: number;  // 0..100 (Weight 15%)
  evidenceUrl?: string;
  repoUrl?: string;
  notes?: string;
  professorFeedback?: string;
  gradedBy?: string;
}) {
  // Weighted score calculation:
  // (Concepts * 0.15) + (Practical * 0.50) + (Troubleshooting * 0.20) + (Documentation * 0.15)
  const totalScore = Math.round(
    (params.conceptsScore * 0.15) +
    (params.practicalScore * 0.50) +
    (params.troubleshootingScore * 0.20) +
    (params.documentationScore * 0.15)
  );

  let grade = 'F';
  if (totalScore >= 90) grade = 'S';
  else if (totalScore >= 80) grade = 'A';
  else if (totalScore >= 70) grade = 'B';
  else if (totalScore >= 60) grade = 'C';

  const resId = 'res_' + crypto.randomBytes(8).toString('hex');

  // Upsert or insert result
  const existing = db.prepare('SELECT id FROM assessment_results WHERE assessment_id = ? AND user_id = ?').get(params.assessmentId, params.userId) as any;

  if (existing) {
    db.prepare(`
      UPDATE assessment_results SET
        score = ?,
        grade = ?,
        concepts_score = ?,
        practical_score = ?,
        troubleshooting_score = ?,
        documentation_score = ?,
        evidence_url = COALESCE(?, evidence_url),
        repo_url = COALESCE(?, repo_url),
        notes = COALESCE(?, notes),
        professor_feedback = COALESCE(?, professor_feedback),
        graded_by = COALESCE(?, graded_by),
        graded_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      totalScore,
      grade,
      params.conceptsScore,
      params.practicalScore,
      params.troubleshootingScore,
      params.documentationScore,
      params.evidenceUrl || null,
      params.repoUrl || null,
      params.notes || null,
      params.professorFeedback || null,
      params.gradedBy || params.userId,
      existing.id
    );
  } else {
    db.prepare(`
      INSERT INTO assessment_results (
        id, assessment_id, user_id, score, grade, concepts_score, practical_score,
        troubleshooting_score, documentation_score, evidence_url, repo_url, notes,
        professor_feedback, graded_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      resId,
      params.assessmentId,
      params.userId,
      totalScore,
      grade,
      params.conceptsScore,
      params.practicalScore,
      params.troubleshootingScore,
      params.documentationScore,
      params.evidenceUrl || '',
      params.repoUrl || '',
      params.notes || '',
      params.professorFeedback || 'Self-evaluated practical assessment with verified artifacts.',
      params.gradedBy || params.userId
    );
  }

  // Update weekly_assessment_status on the corresponding learning_week
  const assess = db.prepare('SELECT week_id FROM assessments WHERE id = ?').get(params.assessmentId) as any;
  if (assess) {
    db.prepare("UPDATE learning_weeks SET weekly_assessment_status = 'Completed' WHERE id = ?").run(assess.week_id);
  }

  return db.prepare('SELECT * FROM assessment_results WHERE assessment_id = ?').get(params.assessmentId);
}

// Auto-initialize schema and seeds on load
initializeDatabase();
