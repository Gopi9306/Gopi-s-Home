const fs = require('fs');

const checks = [
  { file: 'src/pages/LearningPathPage.tsx', text: 'Your learning journey starts here.' },
  { file: 'src/pages/PracticalLabsPage.tsx', text: 'No lab submissions yet.' },
  { file: 'src/pages/ProjectsPage.tsx', text: 'No projects added yet.' },
  { file: 'src/pages/MySkillsPage.tsx', text: 'Your skills will appear as you complete practical work.' },
  { file: 'src/pages/MyNotesPage.tsx', text: 'No notes added yet.' },
  { file: 'src/pages/ProgressPage.tsx', text: 'Your progress will appear here as you learn.' },
  { file: 'src/pages/ProgressPage.tsx', text: 'No projects added yet.' },
  { file: 'src/pages/ProgressPage.tsx', text: 'No activity yet' },
  { file: 'src/pages/HomeDashboard.tsx', text: 'No activity yet' },
  { file: 'src/pages/ProfessorDashboard.tsx', text: 'No activity yet' },
  { file: 'src/pages/ProfessorDashboard.tsx', text: 'No lab submissions yet.' },
  { file: 'src/pages/ProfessorDashboard.tsx', text: 'No projects added yet.' },
  { file: 'src/pages/ProfessorDashboard.tsx', text: 'Not started' }
];

let allPassed = true;
checks.forEach(c => {
  const content = fs.readFileSync(c.file, 'utf8');
  const found = content.includes(c.text);
  if (found) {
    console.log(`[PASS] ${c.file} contains "${c.text}"`);
  } else {
    console.error(`[FAIL] ${c.file} does NOT contain "${c.text}"`);
    allPassed = false;
  }
});

if (allPassed) {
  console.log('>> ALL UI EMPTY-STATE STRINGS VERIFIED SUCCESSFULLY! <<');
} else {
  process.exit(1);
}
