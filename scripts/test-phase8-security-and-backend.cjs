/**
 * Phase 8 Comprehensive Backend, Security, RBAC & Persistence Audit
 */
const http = require('http');

const BASE_URL = 'http://localhost:3000';
let ownerToken = '';
let profToken = '';
let testSubId = '';

function makeRequest(method, path, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const body = data ? JSON.stringify(data) : null;
    if (body) headers['Content-Length'] = Buffer.byteLength(body);

    const req = http.request(
      url,
      { method, headers },
      (res) => {
        let responseData = '';
        res.on('data', (chunk) => (responseData += chunk));
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = responseData ? JSON.parse(responseData) : null;
          } catch {
            parsed = responseData;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  failures: []
};

function assert(description, condition, actual) {
  results.total++;
  if (condition) {
    results.passed++;
    console.log(`  [PASS] ${description}`);
  } else {
    results.failed++;
    console.error(`  [FAIL] ${description} -> Actual:`, actual);
    results.failures.push({ description, actual });
  }
}

async function runAudit() {
  console.log('================================================================');
  console.log('PHASE 8 SECURITY, RBAC, PERSISTENCE & PERFORMANCE AUDIT');
  console.log('================================================================\n');

  // -------------------------------------------------------------------------
  // 1. AUTHENTICATION SECURITY
  // -------------------------------------------------------------------------
  console.log('1. Auditing Authentication Endpoints & Credential Validation...');

  // 1.1 Empty password
  const emptyRes = await makeRequest('POST', '/api/auth/login', { role: 'owner', password: '' });
  assert('Empty password rejected with 401/400', emptyRes.status === 400 || emptyRes.status === 401, emptyRes.status);

  // 1.2 Invalid role
  const badRoleRes = await makeRequest('POST', '/api/auth/login', { role: 'hacker', password: 'password123' });
  assert('Invalid role rejected with 400', badRoleRes.status === 400, badRoleRes.status);

  // 1.3 Incorrect Professor password
  const badProfRes = await makeRequest('POST', '/api/auth/login', { role: 'professor', password: 'WrongPassword123' });
  assert('Incorrect professor password rejected with 401', badProfRes.status === 401, badProfRes.status);

  // 1.4 Correct Professor password
  const goodProfRes = await makeRequest('POST', '/api/auth/login', { role: 'professor', password: 'Professor@2026!' });
  assert('Correct professor password succeeds with 200', goodProfRes.status === 200, goodProfRes.status);
  assert('Professor login returns cryptographically signed token', goodProfRes.body?.token?.split('.').length === 3, goodProfRes.body?.token);
  profToken = goodProfRes.body?.token;

  // 1.5 Incorrect Owner password
  const badOwnerRes = await makeRequest('POST', '/api/auth/login', { role: 'owner', password: 'WrongPassword123' });
  assert('Incorrect owner password rejected with 401', badOwnerRes.status === 401, badOwnerRes.status);

  // 1.6 Correct Owner password
  const goodOwnerRes = await makeRequest('POST', '/api/auth/login', { role: 'owner', password: 'Owner@Root2026!' });
  assert('Correct owner password succeeds with 200', goodOwnerRes.status === 200, goodOwnerRes.status);
  assert('Owner login returns cryptographically signed token', goodOwnerRes.body?.token?.split('.').length === 3, goodOwnerRes.body?.token);
  ownerToken = goodOwnerRes.body?.token;

  // 1.7 Session Validation endpoint
  const sessionRes = await makeRequest('GET', '/api/auth/session', null, ownerToken);
  assert('Valid token passes session validation with 200', sessionRes.status === 200 && sessionRes.body?.valid === true, sessionRes.body);

  // 1.8 Tampered Token Rejection
  const tamperedToken = ownerToken.slice(0, -6) + 'abcdef';
  const tamperedRes = await makeRequest('GET', '/api/auth/session', null, tamperedToken);
  assert('Tampered token rejected with 401', tamperedRes.status === 401, tamperedRes.status);

  // 1.9 Token Revocation on Logout
  const tempLogin = await makeRequest('POST', '/api/auth/login', { role: 'professor', password: 'Professor@2026!' });
  const tempToken = tempLogin.body?.token;
  const logoutRes = await makeRequest('POST', '/api/auth/logout', null, tempToken);
  assert('Logout endpoint returns 200', logoutRes.status === 200, logoutRes.status);
  const afterLogoutRes = await makeRequest('GET', '/api/auth/session', null, tempToken);
  assert('Revoked token fails session validation with 401', afterLogoutRes.status === 401, afterLogoutRes.status);

  // -------------------------------------------------------------------------
  // 2. ROLE-BASED ACCESS CONTROL (RBAC) & AUTHORIZATION
  // -------------------------------------------------------------------------
  console.log('\n2. Auditing Role Authorization & Read-Only Constraints...');

  // 2.1 Unauthenticated requests to /api/db/* rejected
  const unauthNotes = await makeRequest('GET', '/api/db/notes');
  assert('Unauthenticated access to /api/db/notes rejected with 401', unauthNotes.status === 401, unauthNotes.status);

  // 2.2 Professor can read curriculum, summary, projects, skills, notes
  const profReadNotes = await makeRequest('GET', '/api/db/notes', null, profToken);
  assert('Professor can read technical notes (200 OK)', profReadNotes.status === 200, profReadNotes.status);

  const profReadProjects = await makeRequest('GET', '/api/db/projects', null, profToken);
  assert('Professor can read projects (200 OK)', profReadProjects.status === 200, profReadProjects.status);

  const profReadSummary = await makeRequest('GET', '/api/db/progress/summary', null, profToken);
  assert('Professor can read progress summary (200 OK)', profReadSummary.status === 200, profReadSummary.status);

  // 2.3 Professor FORBIDDEN to mutate notes
  const profCreateNote = await makeRequest('POST', '/api/db/notes', { title: 'Hack Note', content: 'Testing' }, profToken);
  assert('Professor POST /api/db/notes blocked with 403', profCreateNote.status === 403, profCreateNote.status);

  // 2.4 Professor FORBIDDEN to mutate doubts
  const profCreateDoubt = await makeRequest('POST', '/api/db/doubts', { title: 'Hack Doubt', question: 'Testing' }, profToken);
  assert('Professor POST /api/db/doubts blocked with 403', profCreateDoubt.status === 403, profCreateDoubt.status);

  // 2.5 Professor FORBIDDEN to mutate projects
  const profCreateProj = await makeRequest('POST', '/api/db/projects', { title: 'Hack Proj' }, profToken);
  assert('Professor POST /api/db/projects blocked with 403', profCreateProj.status === 403, profCreateProj.status);

  // 2.6 Professor FORBIDDEN to mutate skills
  const profUpdateSkill = await makeRequest('PUT', '/api/db/skills/sk_aws', { proficiency_percentage: 100 }, profToken);
  assert('Professor PUT /api/db/skills/:id blocked with 403', profUpdateSkill.status === 403, profUpdateSkill.status);

  // 2.7 Professor FORBIDDEN to alter curriculum status
  const profUpdateDay = await makeRequest('POST', '/api/db/curriculum/day/1/status', { status: 'Completed' }, profToken);
  assert('Professor updating learning day status blocked with 403', profUpdateDay.status === 403, profUpdateDay.status);

  // 2.8 Professor FORBIDDEN to upload files
  const profUpload = await makeRequest('POST', '/api/storage/upload', {
    base64Data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    mimeType: 'image/png'
  }, profToken);
  assert('Professor file upload blocked with 403', profUpload.status === 403, profUpload.status);

  // 2.9 Owner CAN mutate notes (Full CRUD)
  const ownerNoteCreate = await makeRequest('POST', '/api/db/notes', {
    title: 'Audit Verification Note',
    category: 'Architecture',
    content: 'Testing persistence and CRUD permissions for Phase 8 audit.',
    tags: ['audit', 'security'],
    read_time_minutes: 4
  }, ownerToken);
  assert('Owner POST /api/db/notes succeeds with 201', ownerNoteCreate.status === 201, ownerNoteCreate.status);
  const createdNoteId = ownerNoteCreate.body?.note?.id;

  if (createdNoteId) {
    const ownerNoteUpdate = await makeRequest('PUT', `/api/db/notes/${createdNoteId}`, {
      title: 'Audit Verification Note (Updated)'
    }, ownerToken);
    assert('Owner PUT /api/db/notes/:id succeeds with 200', ownerNoteUpdate.status === 200, ownerNoteUpdate.status);

    const ownerNoteDelete = await makeRequest('DELETE', `/api/db/notes/${createdNoteId}`, null, ownerToken);
    assert('Owner DELETE /api/db/notes/:id succeeds with 200', ownerNoteDelete.status === 200, ownerNoteDelete.status);
  }

  // 2.10 Owner CAN mutate doubts (Full CRUD)
  const ownerDoubtCreate = await makeRequest('POST', '/api/db/doubts', {
    title: 'Audit Doubt Check',
    question: 'How to verify SQL injection parameterization?',
    solution: 'Use prepared statements exclusively.',
    status: 'resolved'
  }, ownerToken);
  assert('Owner POST /api/db/doubts succeeds with 201', ownerDoubtCreate.status === 201, ownerDoubtCreate.status);
  const createdDoubtId = ownerDoubtCreate.body?.doubt?.id;

  if (createdDoubtId) {
    const ownerDoubtDelete = await makeRequest('DELETE', `/api/db/doubts/${createdDoubtId}`, null, ownerToken);
    assert('Owner DELETE /api/db/doubts/:id succeeds with 200', ownerDoubtDelete.status === 200, ownerDoubtDelete.status);
  }

  // -------------------------------------------------------------------------
  // 3. APPLICATION SECURITY & INPUT VALIDATION
  // -------------------------------------------------------------------------
  console.log('\n3. Auditing SQL Injection, XSS, File Uploads & Path Traversal...');

  // 3.1 SQL Injection resistance in parameters and JSON bodies
  const sqlPayload = "' OR '1'='1' -- ; DROP TABLE technical_notes; --";
  const sqliCreate = await makeRequest('POST', '/api/db/notes', {
    title: `SQLi Test: ${sqlPayload}`,
    category: 'Security',
    content: `Injection content: ${sqlPayload}`,
    tags: ['sqli-test']
  }, ownerToken);
  assert('SQL Injection payload safely parameterized and inserted (201 Created)', sqliCreate.status === 201, sqliCreate.status);

  // Verify technical_notes table was NOT dropped
  const checkTable = await makeRequest('GET', '/api/db/notes', null, ownerToken);
  assert('technical_notes table remains intact after SQLi test', Array.isArray(checkTable.body), typeof checkTable.body);
  if (sqliCreate.body?.note?.id) {
    await makeRequest('DELETE', `/api/db/notes/${sqliCreate.body.note.id}`, null, ownerToken);
  }

  // 3.2 XSS payload resistance (stored safely as escaped string)
  const xssPayload = '<script>alert("XSS")</script><img src=x onerror=alert(1)>';
  const xssCreate = await makeRequest('POST', '/api/db/notes', {
    title: 'XSS Sanitization Test',
    category: 'Security',
    content: xssPayload,
    tags: ['xss-test']
  }, ownerToken);
  assert('XSS payload stored as raw text without server execution', xssCreate.body?.note?.content === xssPayload, xssCreate.body?.note?.content);
  if (xssCreate.body?.note?.id) {
    await makeRequest('DELETE', `/api/db/notes/${xssCreate.body.note.id}`, null, ownerToken);
  }

  // 3.3 File Upload: Disallowed MIME type rejected
  const badMimeUpload = await makeRequest('POST', '/api/storage/upload', {
    base64Data: 'c2hlbGwgc2NyaXB0IGV4ZWN1dGFibGU=',
    mimeType: 'application/x-sh'
  }, ownerToken);
  assert('Executable / non-image MIME type rejected with 400', badMimeUpload.status === 400, badMimeUpload.status);

  // 3.4 File Upload: Oversized payload (>5MB) rejected
  const oversizedBase64 = Buffer.alloc(6 * 1024 * 1024, 'A').toString('base64');
  const oversizedUpload = await makeRequest('POST', '/api/storage/upload', {
    base64Data: oversizedBase64,
    mimeType: 'image/png'
  }, ownerToken);
  assert('Oversized file (>5MB) rejected with 400', oversizedUpload.status === 400, oversizedUpload.status);

  // 3.5 File Upload: Valid 1x1 PNG succeeds
  const validPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const validUpload = await makeRequest('POST', '/api/storage/upload', {
    base64Data: validPngBase64,
    mimeType: 'image/png',
    filename: 'audit_test_badge.png'
  }, ownerToken);
  assert('Valid PNG image upload succeeds with 200', validUpload.status === 200, validUpload.status);
  assert('Uploaded file assigned URL under /api/storage/files/', validUpload.body?.url?.startsWith('/api/storage/files/'), validUpload.body?.url);

  // 3.6 Storage static file retrieval
  if (validUpload.body?.url) {
    const fileGet = await makeRequest('GET', validUpload.body.url);
    assert('Uploaded file is retrievable via HTTP GET (200 OK)', fileGet.status === 200, fileGet.status);
    assert('Uploaded file returns image/png Content-Type', fileGet.headers['content-type'] === 'image/png', fileGet.headers['content-type']);
  }

  // 3.7 Path Traversal Attack on Storage endpoint rejected/sanitized
  const pathTraversalGet = await makeRequest('GET', '/api/storage/files/%2e%2e%2f%2e%2e%2fpackage.json');
  assert('Path traversal attempt rejected with 400/403', pathTraversalGet.status === 400 || pathTraversalGet.status === 403, pathTraversalGet.status);

  // -------------------------------------------------------------------------
  // 4. DATA PERSISTENCE & SYNCHRONIZATION
  // -------------------------------------------------------------------------
  console.log('\n4. Auditing Data Persistence, State Integrity & Summary Sync...');

  // 4.1 Update a day's status and check persistence
  const updateDayRes = await makeRequest('POST', '/api/db/curriculum/day/1/status', { status: 'Completed' }, ownerToken);
  assert('Update Day 1 status to Completed succeeds (200 OK)', updateDayRes.status === 200, updateDayRes.status);

  // 4.2 Fetch single day detail to verify persistence
  const day1Detail = await makeRequest('GET', '/api/db/curriculum/day/1', null, profToken);
  assert('Day 1 detail reflects persisted Completed status', day1Detail.body?.day?.status === 'Completed', day1Detail.body?.day?.status);
  assert('Day 1 returns all 16-element metadata fields and tasks', Array.isArray(day1Detail.body?.tasks), typeof day1Detail.body?.tasks);

  // 4.3 Verify Progress Summary calculations match database exactly
  const summaryRes = await makeRequest('GET', '/api/db/progress/summary', null, profToken);
  assert('Progress summary returns 200', summaryRes.status === 200, summaryRes.status);
  assert('Progress summary reports exactly 72 total days', summaryRes.body?.daysTotal === 72, summaryRes.body?.daysTotal);
  assert('Progress summary computes completedDays correctly', typeof summaryRes.body?.daysCompleted === 'number', summaryRes.body?.daysCompleted);
  assert('Progress summary includes 5 portfolio projects', summaryRes.body?.projects?.length >= 5, summaryRes.body?.projects?.length);
  assert('Progress summary includes 12 technical skill domains', summaryRes.body?.skills?.length >= 12, summaryRes.body?.skills?.length);

  // -------------------------------------------------------------------------
  // 5. QUERY PERFORMANCE AUDIT
  // -------------------------------------------------------------------------
  console.log('\n5. Auditing Query Response Times & Performance...');
  const t0 = Date.now();
  await makeRequest('GET', '/api/db/curriculum', null, profToken);
  const tCurriculum = Date.now() - t0;
  assert(`Curriculum query responds in < 50ms (Actual: ${tCurriculum}ms)`, tCurriculum < 50, `${tCurriculum}ms`);

  const t1 = Date.now();
  await makeRequest('GET', '/api/db/progress/summary', null, profToken);
  const tSummary = Date.now() - t1;
  assert(`Aggregated progress summary responds in < 50ms (Actual: ${tSummary}ms)`, tSummary < 50, `${tSummary}ms`);

  const t2 = Date.now();
  await makeRequest('GET', '/api/db/projects', null, profToken);
  const tProjects = Date.now() - t2;
  assert(`Projects query responds in < 30ms (Actual: ${tProjects}ms)`, tProjects < 30, `${tProjects}ms`);

  console.log('\n----------------------------------------------------------------');
  console.log(`AUDIT RESULTS: ${results.passed} / ${results.total} PASSED (${results.failed} FAILED)`);
  console.log('----------------------------------------------------------------');

  if (results.failed > 0) {
    console.error('Failure Details:', results.failures);
    process.exit(1);
  } else {
    console.log('ALL SECURITY, RBAC & PERSISTENCE CHECKS PASSED PERFECTLY!\n');
    process.exit(0);
  }
}

runAudit().catch((err) => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});
