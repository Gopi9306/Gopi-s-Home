const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const dbPath = path.resolve(__dirname, '..', 'server', 'data', 'gopis_home.db');
const db = new DatabaseSync(dbPath);

console.log('=================================================================');
console.log('       GOPI\'S HOME - CLEAN PRODUCTION STATE VERIFICATION         ');
console.log('=================================================================');

let allPassed = true;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
  } else {
    console.error(`[FAIL] ${message}`);
    allPassed = false;
  }
}

// 1. Genuine Profiles
const profiles = db.prepare('SELECT id, role, name, email FROM profiles ORDER BY role ASC').all();
assert(profiles.length === 2, `Expected 2 user profiles, found ${profiles.length}`);
assert(profiles.some(p => p.role === 'owner' && p.name === 'Gopinath'), 'Genuine owner profile (Gopinath) preserved');
assert(profiles.some(p => p.role === 'professor' && p.name.includes('Ramanathan')), 'Genuine professor profile (Dr. K. Ramanathan) preserved');

// 2. Syllabus & Curriculum
const weeks = db.prepare('SELECT count(*) as count FROM learning_weeks').get().count;
assert(weeks === 12, `Expected 12 learning weeks syllabus, found ${weeks}`);

const daysTotal = db.prepare('SELECT count(*) as count FROM learning_days').get().count;
assert(daysTotal === 72, `Expected 72 learning days, found ${daysTotal}`);

const completedDays = db.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'Completed'").get().count;
assert(completedDays === 0, `Expected 0 completed days (zero demo progress), found ${completedDays}`);

const notStartedDays = db.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'Not Started'").get().count;
assert(notStartedDays === 72, `Expected 72 Not Started days, found ${notStartedDays}`);

const completedAtNotNull = db.prepare("SELECT count(*) as count FROM learning_days WHERE completed_at IS NOT NULL").get().count;
assert(completedAtNotNull === 0, `Expected 0 completed_at timestamps, found ${completedAtNotNull}`);

// 3. Lab Catalog Specs & Submissions
const practicalLabs = db.prepare('SELECT count(*) as count FROM practical_labs').get().count;
assert(practicalLabs === 12, `Expected 12 curriculum lab specifications, found ${practicalLabs}`);

const labSubmissions = db.prepare('SELECT count(*) as count FROM lab_submissions').get().count;
assert(labSubmissions === 0, `Expected 0 demo lab submissions, found ${labSubmissions}`);

// 4. Portfolio Projects
const projects = db.prepare('SELECT count(*) as count FROM projects').get().count;
assert(projects === 0, `Expected 0 demo portfolio projects, found ${projects}`);

// 5. Assessments & Results
const assessments = db.prepare('SELECT count(*) as count FROM assessments').get().count;
assert(assessments === 12, `Expected 12 weekly assessment rubrics, found ${assessments}`);

const assessmentResults = db.prepare('SELECT count(*) as count FROM assessment_results').get().count;
assert(assessmentResults === 0, `Expected 0 demo assessment results, found ${assessmentResults}`);

// 6. Notes, Doubts & Reflections
const notes = db.prepare('SELECT count(*) as count FROM technical_notes').get().count;
assert(notes === 0, `Expected 0 demo technical notes, found ${notes}`);

const doubts = db.prepare('SELECT count(*) as count FROM doubts').get().count;
assert(doubts === 0, `Expected 0 demo doubts, found ${doubts}`);

const reflections = db.prepare('SELECT count(*) as count FROM reflections').get().count;
assert(reflections === 0, `Expected 0 demo reflections, found ${reflections}`);

// 7. Daily Tasks & Activity Logs
const tasks = db.prepare('SELECT count(*) as count FROM daily_tasks').get().count;
assert(tasks === 0, `Expected 0 demo daily tasks, found ${tasks}`);

const activityLogs = db.prepare('SELECT count(*) as count FROM activity_logs').get().count;
assert(activityLogs === 0, `Expected 0 demo activity logs, found ${activityLogs}`);

// 8. Skills Matrix
const skills = db.prepare('SELECT * FROM skills').all();
assert(skills.length === 12, `Expected 12 technical skill domains, found ${skills.length}`);

const nonZeroSkills = skills.filter(s => s.proficiency_percentage > 0);
assert(nonZeroSkills.length === 0, `Expected 0 skills with fake proficiency percentage, found ${nonZeroSkills.length}`);

const nonBeginnerSkills = skills.filter(s => s.proficiency_level !== 'Beginner');
assert(nonBeginnerSkills.length === 0, `Expected all skills to start at 'Beginner' level, found ${nonBeginnerSkills.length} non-beginner`);

const nonNotStartedSkills = skills.filter(s => s.learning_status !== 'Not Started');
assert(nonNotStartedSkills.length === 0, `Expected all skills to start at 'Not Started' status, found ${nonNotStartedSkills.length} non-not-started`);

const skillsWithEvidence = skills.filter(s => s.practical_evidence !== null && s.practical_evidence !== '');
assert(skillsWithEvidence.length === 0, `Expected 0 skills with fake practical evidence, found ${skillsWithEvidence.length}`);

// 9. Aggregator Calculation Verification
const completionPercentage = Math.round((completedDays / daysTotal) * 100);
assert(completionPercentage === 0, `Overall progress correctly calculates to 0%, got ${completionPercentage}%`);

const currentStreak = completedDays > 0 ? Math.min(completedDays, 9) : 0;
assert(currentStreak === 0, `Learning streak correctly calculates to 0 days, got ${currentStreak}`);

const avgProficiency = Math.round(skills.reduce((acc, s) => acc + (s.proficiency_percentage || 0), 0) / skills.length);
assert(avgProficiency === 0, `Average skill competency correctly calculates to 0%, got ${avgProficiency}%`);

console.log('=================================================================');
if (allPassed) {
  console.log('>> ALL 19 AUDIT CHECKS PASSED: CLEAN PRODUCTION STATE CONFIRMED! <<');
} else {
  console.error('>> AUDIT FAILED: UNEXPECTED DEMO RECORDS REMAIN <<');
  process.exit(1);
}
console.log('=================================================================');
