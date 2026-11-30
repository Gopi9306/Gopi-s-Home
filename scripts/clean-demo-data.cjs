const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const dbPath = path.resolve(__dirname, '..', 'server', 'data', 'gopis_home.db');
console.log('[CleanDB] Opening database at:', dbPath);
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');

console.log('[CleanDB] 1. Cleaning demo lab submissions...');
const deletedSubs = db.prepare('DELETE FROM lab_submissions').run();
console.log(`[CleanDB]    Deleted ${deletedSubs.changes} lab submissions.`);

console.log('[CleanDB] 2. Cleaning demo projects...');
const deletedProjects = db.prepare('DELETE FROM projects').run();
console.log(`[CleanDB]    Deleted ${deletedProjects.changes} projects.`);

console.log('[CleanDB] 3. Cleaning demo assessment results...');
const deletedAssessResults = db.prepare('DELETE FROM assessment_results').run();
console.log(`[CleanDB]    Deleted ${deletedAssessResults.changes} assessment results.`);

console.log('[CleanDB] 4. Cleaning demo daily reflections...');
const deletedReflections = db.prepare('DELETE FROM reflections').run();
console.log(`[CleanDB]    Deleted ${deletedReflections.changes} reflections.`);

console.log('[CleanDB] 5. Cleaning demo technical notes...');
const deletedNotes = db.prepare('DELETE FROM technical_notes').run();
console.log(`[CleanDB]    Deleted ${deletedNotes.changes} technical notes.`);

console.log('[CleanDB] 6. Cleaning demo doubts...');
const deletedDoubts = db.prepare('DELETE FROM doubts').run();
console.log(`[CleanDB]    Deleted ${deletedDoubts.changes} doubts.`);

console.log('[CleanDB] 7. Cleaning demo daily tasks...');
const deletedTasks = db.prepare('DELETE FROM daily_tasks').run();
console.log(`[CleanDB]    Deleted ${deletedTasks.changes} daily tasks.`);

console.log('[CleanDB] 8. Cleaning demo activity logs...');
const deletedLogs = db.prepare('DELETE FROM activity_logs').run();
console.log(`[CleanDB]    Deleted ${deletedLogs.changes} activity logs.`);

console.log('[CleanDB] 9. Resetting skills to clean unassessed state (0%, Beginner, Not Started)...');
const resetSkills = db.prepare(`
  UPDATE skills SET
    proficiency_level = 'Beginner',
    proficiency_percentage = 0,
    learning_status = 'Not Started',
    practical_evidence = NULL,
    updated_at = CURRENT_TIMESTAMP
`).run();
console.log(`[CleanDB]    Reset ${resetSkills.changes} skills.`);

console.log('[CleanDB] 10. Ensuring all 72 learning days are in Not Started status...');
const resetDays = db.prepare(`
  UPDATE learning_days SET
    status = 'Not Started',
    completed_at = NULL,
    updated_at = CURRENT_TIMESTAMP
`).run();
console.log(`[CleanDB]    Verified/Reset ${resetDays.changes} learning days.`);

console.log('[CleanDB] 11. Ensuring all 12 learning weeks have weekly_assessment_status = Not Started...');
const resetWeeks = db.prepare(`
  UPDATE learning_weeks SET
    weekly_assessment_status = 'Not Started',
    updated_at = CURRENT_TIMESTAMP
`).run();
console.log(`[CleanDB]    Verified/Reset ${resetWeeks.changes} learning weeks.`);

console.log('[CleanDB] Database cleanup complete. Checking table record counts:');
const tables = [
  'profiles',
  'learning_weeks',
  'learning_days',
  'skills',
  'daily_tasks',
  'practical_labs',
  'lab_submissions',
  'projects',
  'assessments',
  'assessment_results',
  'reflections',
  'technical_notes',
  'doubts',
  'activity_logs'
];

for (const t of tables) {
  const row = db.prepare('SELECT count(*) as count FROM ' + t).get();
  console.log('  ' + t.padEnd(22) + ': ' + row.count);
}
