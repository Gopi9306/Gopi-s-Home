-- =============================================================================
-- GOPI'S HOME - PRODUCTION DATABASE CLEANUP SCRIPT (CLEAN INITIAL STATE)
-- This script removes demo records and resets progress to clean production zero.
-- It preserves schema, tables, foreign keys, RLS policies, curriculum syllabus,
-- lab specifications, assessment rubrics, and genuine user accounts.
-- =============================================================================

-- 1. Remove demo lab evidence submissions
DELETE FROM lab_submissions;

-- 2. Remove demo portfolio projects
DELETE FROM projects;

-- 3. Remove demo assessment results
DELETE FROM assessment_results;

-- 4. Remove demo student daily reflections
DELETE FROM reflections;

-- 5. Remove demo technical notes
DELETE FROM technical_notes;

-- 6. Remove demo doubts & solutions
DELETE FROM doubts;

-- 7. Remove demo daily tasks
DELETE FROM daily_tasks;

-- 8. Remove demo activity logs
DELETE FROM activity_logs;

-- 9. Reset skills matrix to initial unassessed clean state
UPDATE skills SET
  proficiency_level = 'Beginner',
  proficiency_percentage = 0,
  learning_status = 'Not Started',
  practical_evidence = NULL,
  updated_at = NOW();

-- 10. Ensure all 72 learning days are in clean 'Not Started' state
UPDATE learning_days SET
  status = 'Not Started',
  completed_at = NULL,
  updated_at = NOW();

-- 11. Ensure all 12 learning weeks have assessment status 'Not Started'
UPDATE learning_weeks SET
  weekly_assessment_status = 'Not Started',
  updated_at = NOW();

-- Verification summary query:
SELECT 'profiles' AS tbl, count(*) FROM profiles
UNION ALL SELECT 'learning_weeks', count(*) FROM learning_weeks
UNION ALL SELECT 'learning_days', count(*) FROM learning_days
UNION ALL SELECT 'practical_labs', count(*) FROM practical_labs
UNION ALL SELECT 'assessments', count(*) FROM assessments
UNION ALL SELECT 'skills', count(*) FROM skills
UNION ALL SELECT 'projects', count(*) FROM projects
UNION ALL SELECT 'lab_submissions', count(*) FROM lab_submissions
UNION ALL SELECT 'assessment_results', count(*) FROM assessment_results
UNION ALL SELECT 'technical_notes', count(*) FROM technical_notes
UNION ALL SELECT 'doubts', count(*) FROM doubts
UNION ALL SELECT 'reflections', count(*) FROM reflections
UNION ALL SELECT 'daily_tasks', count(*) FROM daily_tasks
UNION ALL SELECT 'activity_logs', count(*) FROM activity_logs;
