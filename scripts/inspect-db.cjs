const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('server/data/gopis_home.db');
const tables = [
  'profiles', 'learning_weeks', 'learning_days', 'topics', 'resources',
  'skills', 'daily_tasks', 'practical_labs', 'lab_submissions', 'projects',
  'assessments', 'assessment_results', 'reflections', 'technical_notes',
  'doubts', 'activity_logs'
];
console.log('TABLE COUNTS:');
for (const t of tables) {
  try {
    const row = db.prepare(`SELECT count(*) as c FROM ${t}`).get();
    console.log(t.padEnd(20) + ': ' + row.c);
  } catch(e) {
    console.log(t.padEnd(20) + ': ERROR ' + e.message);
  }
}
const completedDays = db.prepare("SELECT count(*) as c FROM learning_days WHERE status = 'Completed'").get();
const inProgDays = db.prepare("SELECT count(*) as c FROM learning_days WHERE status = 'In Progress'").get();
const notStartedDays = db.prepare("SELECT count(*) as c FROM learning_days WHERE status = 'Not Started'").get();
console.log('Days status: Completed=' + completedDays.c + ', InProgress=' + inProgDays.c + ', NotStarted=' + notStartedDays.c);
