const http = require('http');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runPhase4Tests() {
  console.log('--- Starting Phase 4 Curriculum & Navigation Integration Tests ---\n');

  // 1. Authenticate Owner
  console.log('1. Authenticating Owner to obtain token');
  const ownerAuth = await request(
    { hostname: 'localhost', port: 3000, path: '/api/auth/owner-login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { password: 'Owner@Root2026!' }
  );
  if (ownerAuth.status !== 200 || !ownerAuth.body.token) throw new Error('Owner login failed');
  const ownerToken = ownerAuth.body.token;
  console.log('✓ Owner authenticated successfully');

  // 2. Authenticate Professor
  console.log('\n2. Authenticating Professor to obtain token');
  const profAuth = await request(
    { hostname: 'localhost', port: 3000, path: '/api/auth/professor-login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { password: 'Professor@2026!' }
  );
  if (profAuth.status !== 200 || !profAuth.body.token) throw new Error('Professor login failed');
  const profToken = profAuth.body.token;
  console.log('✓ Professor authenticated successfully');

  // 3. Curriculum Retrieval & Structure Verification
  console.log('\n3. Validating 12 Weeks & 72 Learning Days (6 Days per Week)');
  const currRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/curriculum',
    method: 'GET',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });

  if (currRes.status !== 200) throw new Error('Curriculum fetch failed: ' + JSON.stringify(currRes.body));
  const { weeks, days, progress } = currRes.body;

  if (weeks.length !== 12) throw new Error(`Expected exactly 12 weeks, received ${weeks.length}`);
  if (days.length !== 72) throw new Error(`Expected exactly 72 days, received ${days.length}`);
  console.log(`✓ Confirmed exactly 12 weeks and 72 learning days in database`);

  // Verify exact week titles specified in requirements
  const EXPECTED_WEEKS = [
    { num: 1, title: 'Linux System Administration' },
    { num: 2, title: 'Networking and Bash Automation' },
    { num: 3, title: 'Python Infrastructure Automation' },
    { num: 4, title: 'AWS Core Infrastructure' },
    { num: 5, title: 'AWS Networking, Databases and Monitoring' },
    { num: 6, title: 'Cloud Application Deployment' },
    { num: 7, title: 'Docker and Containerization' },
    { num: 8, title: 'CI/CD and Jenkins' },
    { num: 9, title: 'Kubernetes' },
    { num: 10, title: 'Ansible' },
    { num: 11, title: 'Terraform' },
    { num: 12, title: 'Cloud DevOps Capstone' },
  ];

  EXPECTED_WEEKS.forEach((ew) => {
    const found = weeks.find((w) => w.week_number === ew.num);
    if (!found) throw new Error(`Week ${ew.num} missing from database!`);
    if (found.title !== ew.title) {
      throw new Error(`Week ${ew.num} title mismatch! Expected "${ew.title}", got "${found.title}"`);
    }
    const weekDays = days.filter((d) => d.week_id === found.id);
    if (weekDays.length !== 6) {
      throw new Error(`Week ${ew.num} has ${weekDays.length} days, expected exactly 6 days!`);
    }
  });
  console.log('✓ All 12 specified week titles and 6 days/week verified perfectly');

  // Verify day attributes
  days.forEach((d) => {
    if (!d.title || !d.focus_area || !d.learning_objective || !d.practical_exercise) {
      throw new Error(`Day ${d.global_day_number} missing required syllabus attributes!`);
    }
    if (!['Not Started', 'In Progress', 'Completed'].includes(d.status)) {
      throw new Error(`Day ${d.global_day_number} has invalid status "${d.status}"!`);
    }
  });
  console.log('✓ All 72 individual learning days contain rigorous Cloud & DevOps topics and exercises');

  // 4. Testing Day Status Update & Dynamic Progress Recalculation
  console.log('\n4. Testing Day Status Update to "In Progress" & Progress Recalculation');
  const updateRes1 = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/curriculum/day/1/status',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    { status: 'In Progress' }
  );

  if (updateRes1.status !== 200 || updateRes1.body.day.status !== 'In Progress') {
    throw new Error('Update Day 1 to In Progress failed: ' + JSON.stringify(updateRes1.body));
  }
  console.log('✓ Day 1 status updated to "In Progress"');

  console.log('\n5. Testing Day Status Update to "Completed"');
  const updateRes2 = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/curriculum/day/1/status',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    { status: 'Completed' }
  );

  if (updateRes2.status !== 200 || updateRes2.body.day.status !== 'Completed') {
    throw new Error('Update Day 1 to Completed failed: ' + JSON.stringify(updateRes2.body));
  }
  const prog2 = updateRes2.body.progress;
  if (prog2.completedDays < 1) throw new Error('Progress did not recalculate from database records!');
  console.log(`✓ Day 1 marked "Completed". Dynamic progress: ${prog2.completedDays}/72 days (${prog2.completionPercentage}%)`);

  // 6. RLS: Professor must be blocked from updating learning status (403)
  console.log('\n6. RLS Check: Professor attempting to update Day status (Must return 403)');
  const profUpdateRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/curriculum/day/2/status',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
    },
    { status: 'Completed' }
  );
  if (profUpdateRes.status !== 403) {
    throw new Error(`Expected 403 Forbidden for Professor role, got ${profUpdateRes.status}`);
  }
  console.log('✓ RLS successfully blocked Professor mutation with 403 Forbidden');

  // 7. Testing Daily Navigation & Boundaries
  console.log('\n7. Testing Daily Navigation (Day 1 boundary, Day 24 middle, Day 72 final)');
  // Day 1
  const day1Res = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/curriculum/day/1',
    method: 'GET',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (day1Res.status !== 200 || day1Res.body.prevDay !== null || day1Res.body.nextDay?.global_day_number !== 2) {
    throw new Error('Day 1 navigation links incorrect!');
  }
  console.log('✓ Day 1 navigation: prevDay is null, nextDay is Day 2');

  // Day 24
  const day24Res = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/curriculum/day/24',
    method: 'GET',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (day24Res.status !== 200 || day24Res.body.prevDay?.global_day_number !== 23 || day24Res.body.nextDay?.global_day_number !== 25) {
    throw new Error('Day 24 navigation links incorrect!');
  }
  console.log('✓ Day 24 navigation: prevDay is Day 23, nextDay is Day 25');

  // Day 72
  const day72Res = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/curriculum/day/72',
    method: 'GET',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (day72Res.status !== 200 || day72Res.body.prevDay?.global_day_number !== 71 || day72Res.body.nextDay !== null) {
    throw new Error('Day 72 navigation links incorrect!');
  }
  console.log('✓ Day 72 navigation: prevDay is Day 71, nextDay is null');

  // 8. Direct Physical Database Inspection
  console.log('\n8. Physical Database Inspection (Direct node:sqlite Query)');
  const dbPath = path.resolve(process.cwd(), 'server', 'data', 'gopis_home.db');
  const directDb = new DatabaseSync(dbPath);
  const weekCount = directDb.prepare('SELECT count(*) as count FROM learning_weeks').get().count;
  const dayCount = directDb.prepare('SELECT count(*) as count FROM learning_days').get().count;
  const completedCount = directDb.prepare("SELECT count(*) as count FROM learning_days WHERE status = 'Completed'").get().count;
  directDb.close();

  if (weekCount !== 12 || dayCount !== 72) {
    throw new Error(`Direct DB count mismatch! Found ${weekCount} weeks, ${dayCount} days`);
  }
  console.log(`✓ Direct DB file verified: ${weekCount} weeks, ${dayCount} days, ${completedCount} completed persisted.`);

  console.log('\n🎉 ALL PHASE 4 CURRICULUM, NAVIGATION & PERSISTENCE TESTS PASSED!');
}

runPhase4Tests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
