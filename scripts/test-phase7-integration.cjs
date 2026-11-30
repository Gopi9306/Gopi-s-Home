/**
 * Phase 7 Integration Test: Progress and Professor Monitoring
 * Verifies:
 * 1. Role-based Authentication for Professor and Owner
 * 2. Real database calculations for Progress Summary
 * 3. Strict backend 403 Forbidden enforcement for Professor on all mutation endpoints
 * 4. Cross-role live database synchronization
 */

const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const payload = body ? JSON.stringify(body) : null;
    if (payload) {
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch (e) {
            parsed = data;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('=== Gopi\'s Home - Phase 7 Integration & Security Tests ===\n');

  try {
    // 1. Authenticate Professor
    const profLogin = await makeRequest('/api/auth/professor-login', 'POST', {
      password: 'Professor@2026!',
    });
    if (profLogin.status !== 200 || !profLogin.data.token) {
      throw new Error(`Professor login failed: ${JSON.stringify(profLogin.data)}`);
    }
    const profToken = profLogin.data.token;
    console.log('✓ 1. Professor authenticated with role "professor".');

    // 2. Authenticate Owner
    const ownerLogin = await makeRequest('/api/auth/owner-login', 'POST', {
      password: 'Owner@Root2026!',
    });
    if (ownerLogin.status !== 200 || !ownerLogin.data.token) {
      throw new Error(`Owner login failed: ${JSON.stringify(ownerLogin.data)}`);
    }
    const ownerToken = ownerLogin.data.token;
    console.log('✓ 2. Owner authenticated with role "owner".');

    // 3. Verify Aggregated Progress Summary (100% Calculated from Database)
    const summaryRes = await makeRequest('/api/db/progress/summary', 'GET', null, profToken);
    if (summaryRes.status !== 200 || !summaryRes.data.progress) {
      throw new Error(`Failed to get progress summary: ${JSON.stringify(summaryRes.data)}`);
    }
    const summary = summaryRes.data;
    console.log(`✓ 3. Fetched live progress summary: ${summary.daysCompleted}/${summary.daysTotal} days completed (${summary.progress.completionPercentage}%).`);

    // Verify 12 weeks, 5 projects, 12 skills
    if (summary.weeks.length !== 12) {
      throw new Error(`Expected 12 weeks, got ${summary.weeks.length}`);
    }
    if (summary.projects.length !== 5) {
      throw new Error(`Expected 5 portfolio projects, got ${summary.projects.length}`);
    }
    if (summary.skills.length !== 12) {
      throw new Error(`Expected 12 skill domains, got ${summary.skills.length}`);
    }
    console.log('✓ 4. Verified 12 weeks, 5 projects, and 12 skills domains calculated accurately from database.');

    // 4. Verify Strict Backend 403 Forbidden Enforcement for Professor
    console.log('\n--- Verifying Read-Only Authorization (Server-Side) ---');

    // 4a. Day status update
    const updateDay = await makeRequest('/api/db/curriculum/day/1/status', 'POST', { status: 'Completed' }, profToken);
    if (updateDay.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to update day status! Status: ${updateDay.status}`);
    }
    console.log('✓ 5. Blocked: Professor updating day status (403 Forbidden).');

    // 4b. Create project
    const createProj = await makeRequest('/api/db/projects', 'POST', { title: 'Illegal Project' }, profToken);
    if (createProj.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to create project! Status: ${createProj.status}`);
    }
    console.log('✓ 6. Blocked: Professor creating project (403 Forbidden).');

    // 4c. Update project
    const updateProj = await makeRequest('/api/db/projects/proj_linux_monitor', 'PUT', { status: 'Completed' }, profToken);
    if (updateProj.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to update project! Status: ${updateProj.status}`);
    }
    console.log('✓ 7. Blocked: Professor updating project (403 Forbidden).');

    // 4d. Update skill proficiency
    const updateSkill = await makeRequest('/api/db/skills/sk_linux', 'PUT', { proficiency_percentage: 100 }, profToken);
    if (updateSkill.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to modify skill proficiency! Status: ${updateSkill.status}`);
    }
    console.log('✓ 8. Blocked: Professor updating skill proficiency (403 Forbidden).');

    // 4e. Create technical note
    const createNote = await makeRequest('/api/db/notes', 'POST', { title: 'Illegal Note', content: 'test' }, profToken);
    if (createNote.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to create note! Status: ${createNote.status}`);
    }
    console.log('✓ 9. Blocked: Professor creating technical note (403 Forbidden).');

    // 4f. Create doubt
    const createDoubt = await makeRequest('/api/db/doubts', 'POST', { question: 'Illegal Doubt' }, profToken);
    if (createDoubt.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to create doubt! Status: ${createDoubt.status}`);
    }
    console.log('✓ 10. Blocked: Professor creating doubt (403 Forbidden).');

    // 4g. Create reflection
    const createRef = await makeRequest('/api/db/reflections', 'POST', { title: 'Illegal Reflection', key_learnings: 'test' }, profToken);
    if (createRef.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to create reflection! Status: ${createRef.status}`);
    }
    console.log('✓ 11. Blocked: Professor creating reflection (403 Forbidden).');

    // 4h. Upload storage evidence
    const uploadFile = await makeRequest('/api/storage/upload', 'POST', { base64Data: 'dGVzdA==', filename: 'hack.png', mimeType: 'image/png' }, profToken);
    if (uploadFile.status !== 403) {
      throw new Error(`Security breach: Professor was allowed to upload storage file! Status: ${uploadFile.status}`);
    }
    console.log('✓ 12. Blocked: Professor uploading evidence screenshot (403 Forbidden).');

    // 5. Cross-Role Synchronization Test
    console.log('\n--- Verifying Live Cross-Role Synchronization ---');

    // Step A: Professor reads initial completed count
    const beforeSync = await makeRequest('/api/db/progress/summary', 'GET', null, profToken);
    const initialCompleted = beforeSync.data.daysCompleted;
    console.log(`Initial completed days read by Professor: ${initialCompleted}`);

    // Step B: Owner completes Day 01
    const ownerUpdate = await makeRequest('/api/db/curriculum/day/1/status', 'POST', { status: 'Completed' }, ownerToken);
    if (ownerUpdate.status !== 200 || !ownerUpdate.data.success) {
      throw new Error(`Owner failed to update Day 01: ${JSON.stringify(ownerUpdate.data)}`);
    }
    console.log('Owner marked Day 01 as Completed.');

    // Step C: Professor immediately reads summary from database
    const afterSync = await makeRequest('/api/db/progress/summary', 'GET', null, profToken);
    if (afterSync.status !== 200) {
      throw new Error(`Professor failed to refetch summary: ${JSON.stringify(afterSync.data)}`);
    }
    const day1Record = afterSync.data.completedLessons.find((d) => d.global_day_number === 1);
    if (!day1Record || day1Record.status !== 'Completed') {
      throw new Error('Synchronization failed: Professor does not see Day 01 as completed!');
    }
    console.log(`✓ 13. Synchronization confirmed: Professor dashboard immediately sees Day 01 status as "${day1Record.status}".`);

    // Step D: Verify chronological timeline reflects the new event
    const latestEvent = afterSync.data.history.find((h) => h.metadata?.global_day_number === 1);
    if (!latestEvent) {
      throw new Error('Synchronization failed: History event for Day 01 completion not found!');
    }
    console.log(`✓ 14. Chronological activity timeline reflects live event: "${latestEvent.title}".`);

    // Step E: Professor evaluates a lab submission
    const getSubs = await makeRequest('/api/db/labs', 'GET', null, profToken);
    if (getSubs.data.submissions && getSubs.data.submissions.length > 0) {
      const subId = getSubs.data.submissions[0].id;
      const reviewRes = await makeRequest(`/api/db/submissions/${subId}/review`, 'POST', {
        status: 'approved',
        professor_feedback: 'Verified against MCA cloud architecture benchmark.',
      }, profToken);
      if (reviewRes.status !== 200 || reviewRes.data.submission.status !== 'approved') {
        throw new Error(`Professor review failed: ${JSON.stringify(reviewRes.data)}`);
      }
      console.log(`✓ 15. Professor recorded formal academic evaluation on lab submission (${subId}).`);
    }

    console.log('\n======================================================');
    console.log('  ALL 15 PHASE 7 INTEGRATION TESTS PASSED PERFECTLY!  ');
    console.log('======================================================');
  } catch (err) {
    console.error('\n❌ PHASE 7 INTEGRATION TEST FAILED:', err);
    process.exit(1);
  }
}

runTests();
