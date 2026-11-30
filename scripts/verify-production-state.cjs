const http = require('http');

function post(path, body, token) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path,
      method: 'POST',
      headers,
    }, (res) => {
      let chunks = '';
      res.on('data', (d) => chunks += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(chunks) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: chunks });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path,
      method: 'GET',
      headers,
    }, (res) => {
      let chunks = '';
      res.on('data', (d) => chunks += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(chunks) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: chunks });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function runVerification() {
  console.log('--- 1. Authenticate Owner ---');
  const ownerAuth = await post('/api/auth/login', { role: 'owner', password: 'gopi_owner_secret_2026' });
  console.log('Owner login status:', ownerAuth.status);
  const ownerToken = ownerAuth.body.token;

  console.log('--- 2. Authenticate Professor ---');
  const profAuth = await post('/api/auth/login', { role: 'professor', password: 'prof_mentor_pass_2026' });
  console.log('Professor login status:', profAuth.status);
  const profToken = profAuth.body.token;

  console.log('--- 3. Verify Curriculum Progress (/api/db/curriculum/progress) ---');
  const progRes = await get('/api/db/curriculum/progress', ownerToken);
  console.log('Progress status:', progRes.status);
  const prog = progRes.body;
  console.log({
    totalDays: prog.totalDays,
    completedDays: prog.completedDays,
    inProgressDays: prog.inProgressDays,
    notStartedDays: prog.notStartedDays,
    completionPercentage: prog.completionPercentage,
    currentStreak: prog.currentStreak,
    todayTopic: prog.todayTopic,
  });

  console.log('--- 4. Verify Progress Summary (/api/db/progress/summary) ---');
  const sumRes = await get('/api/db/progress/summary', profToken);
  console.log('Summary status:', sumRes.status);
  const sum = sumRes.body;
  console.log({
    daysCompleted: sum.daysCompleted,
    completionPercent: sum.progress.completionPercentage,
    projectsCount: sum.projects.length,
    submissionsCount: sum.submissions.length,
    skillsCount: sum.skills.length,
    avgProficiency: sum.skillStats.avgProficiency,
    historyEventsCount: sum.history.length,
    activitiesCount: sum.activities.length,
    reflectionsCount: sum.reflections.length,
    assessmentsEvaluated: sum.assessments.filter(a => a.result).length,
  });

  console.log('--- 5. Verify Projects (/api/db/projects) ---');
  const projRes = await get('/api/db/projects', ownerToken);
  console.log('Projects count:', projRes.body.length);

  console.log('--- 6. Verify Notes, Doubts & Reflections ---');
  const notesRes = await get('/api/db/notes', ownerToken);
  const doubtsRes = await get('/api/db/doubts', ownerToken);
  const refRes = await get('/api/db/reflections', ownerToken);
  console.log({
    notesCount: notesRes.body.length,
    doubtsCount: doubtsRes.body.length,
    reflectionsCount: refRes.body.length,
  });

  console.log('--- 7. Verify Labs and Submissions ---');
  const labsRes = await get('/api/db/labs', ownerToken);
  console.log({
    labsCatalogCount: labsRes.body.labs.length,
    submissionsCount: labsRes.body.submissions.length,
  });

  console.log('--- 8. Verify Skills Matrix ---');
  const skillsRes = await get('/api/db/skills', ownerToken);
  const skillsSummary = skillsRes.body.map(s => ({
    name: s.name,
    level: s.proficiency_level,
    pct: s.proficiency_percentage,
    status: s.learning_status,
  }));
  console.log('Skills count:', skillsSummary.length);
  console.log('Sample skills:', skillsSummary.slice(0, 3));
}

runVerification().catch(console.error);
