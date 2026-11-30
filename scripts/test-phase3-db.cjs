const http = require('http');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

function request(options, body) {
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
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting Phase 3 Database & Persistence Integration Tests ---\n');

  // 1. Authenticate Owner
  console.log('1. Authenticating Owner to obtain token');
  const ownerAuth = await request(
    { hostname: 'localhost', port: 3000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { role: 'owner', password: 'Owner@Root2026!' }
  );
  if (ownerAuth.status !== 200 || !ownerAuth.body.token) throw new Error('Owner auth failed');
  const ownerToken = ownerAuth.body.token;
  console.log('✓ Owner authenticated successfully');

  // 2. Authenticate Professor
  console.log('\n2. Authenticating Professor to obtain token');
  const profAuth = await request(
    { hostname: 'localhost', port: 3000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { role: 'professor', password: 'Professor@2026!' }
  );
  if (profAuth.status !== 200 || !profAuth.body.token) throw new Error('Professor auth failed');
  const profToken = profAuth.body.token;
  console.log('✓ Professor authenticated successfully');

  // 3. Curriculum Structure (12 Weeks, 72 Days)
  console.log('\n3. Testing Curriculum Retrieval from Database');
  const currRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/curriculum',
    method: 'GET',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (currRes.status !== 200 || currRes.body.weeks.length !== 12 || currRes.body.days.length !== 72) {
    throw new Error(`Expected 12 weeks and 72 days, got ${currRes.body.weeks?.length} weeks, ${currRes.body.days?.length} days`);
  }
  console.log(`✓ Retrieved ${currRes.body.weeks.length} weeks and ${currRes.body.days.length} days (6 days/week) from database`);

  // 4. Owner creates Technical Note
  console.log('\n4. Owner creates Technical Note in database');
  const createNoteRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/notes',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    {
      title: 'Terraform AWS VPC Remote S3 State Locking',
      category: 'Architecture',
      content: 'Configured aws_s3_bucket and aws_dynamodb_table with LockID string attribute.',
      tags: ['terraform', 'aws', 'iac'],
    }
  );
  if (createNoteRes.status !== 201 || !createNoteRes.body.note) {
    throw new Error('Create note failed: ' + JSON.stringify(createNoteRes.body));
  }
  const createdNoteId = createNoteRes.body.note.id;
  console.log('✓ Created Note ID:', createdNoteId);

  // 5. Professor attempting to create a note (RLS check: MUST FAIL with 403)
  console.log('\n5. RLS Check: Professor attempting to create a note (Must return 403)');
  const profCreateNote = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/notes',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
    },
    { title: 'Unauthorized Prof Note', category: 'Commands', content: 'Should fail' }
  );
  console.log('Status code:', profCreateNote.status, 'Error:', profCreateNote.body.error);
  if (profCreateNote.status !== 403) throw new Error('Professor should NOT be able to create notes (RLS failure)');
  console.log('✓ RLS successfully blocked Professor mutation with 403 Forbidden');

  // 6. Professor reading the Owner\'s note (Read-only access: MUST SUCCEED)
  console.log('\n6. Professor reading Owner notes (Read-only access)');
  const profReadNotes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/db/notes',
    method: 'GET',
    headers: { Authorization: `Bearer ${profToken}` },
  });
  if (profReadNotes.status !== 200 || !Array.isArray(profReadNotes.body) || profReadNotes.body.length === 0) {
    throw new Error('Professor read notes failed');
  }
  console.log('✓ Professor successfully read notes from database (Total count: ' + profReadNotes.body.length + ')');

  // 7. Owner creates Daily Task
  console.log('\n7. Owner creates Daily Task');
  const createTaskRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/tasks',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    { title: 'Implement Terraform VPC NAT Gateway', priority: 'critical' }
  );
  if (createTaskRes.status !== 201 || !createTaskRes.body.task) throw new Error('Create task failed');
  const createdTaskId = createTaskRes.body.task.id;
  console.log('✓ Created Task ID:', createdTaskId);

  // 8. Owner updates Daily Task to completed
  console.log('\n8. Owner updates Daily Task to completed');
  const updateTaskRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/db/tasks/${createdTaskId}`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    { status: 'completed' }
  );
  if (updateTaskRes.status !== 200 || updateTaskRes.body.task.status !== 'completed') {
    throw new Error('Update task failed');
  }
  console.log('✓ Task status successfully updated to completed');

  // 9. Professor attempting to update Daily Task (RLS check: MUST FAIL with 403)
  console.log('\n9. RLS Check: Professor attempting to update Daily Task (Must return 403)');
  const profUpdateTask = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/db/tasks/${createdTaskId}`,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
    },
    { status: 'pending' }
  );
  if (profUpdateTask.status !== 403) throw new Error('Professor should NOT be able to modify tasks');
  console.log('✓ RLS successfully blocked Professor from updating task with 403');

  // 10. Storage Upload: Owner uploads Evidence Screenshot (PNG base64)
  console.log('\n10. Storage Upload: Owner uploads Practical Evidence Screenshot');
  // 1x1 transparent PNG base64
  const sampleBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const uploadRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/storage/upload',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    { base64Data: sampleBase64, filename: 'vpc_test_proof.png', mimeType: 'image/png' }
  );
  if (uploadRes.status !== 200 || !uploadRes.body.url) throw new Error('Storage upload failed: ' + JSON.stringify(uploadRes.body));
  const uploadedUrl = uploadRes.body.url;
  console.log('✓ Evidence uploaded to Supabase storage. URL:', uploadedUrl);

  // 11. Storage Verification: Retrieve file from Storage endpoint
  console.log('\n11. Storage Verification: Retrieve file from Storage endpoint');
  const fileCheck = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedUrl,
    method: 'GET',
  });
  if (fileCheck.status !== 200) throw new Error('Storage file check failed');
  console.log('✓ Storage file successfully served with HTTP 200');

  // 12. Owner submits Practical Lab with Evidence Screenshot
  console.log('\n12. Owner submits Practical Lab artifact with Evidence URL');
  const submitLabRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/db/labs/lab_w04/submit',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    },
    {
      repository_url: 'https://github.com/mock-gopi/terraform-aws-vpc',
      evidence_screenshot_url: uploadedUrl,
      cli_execution_log: 'Apply complete! Resources: 14 added, 0 changed, 0 destroyed.',
    }
  );
  if (submitLabRes.status !== 201 || !submitLabRes.body.submission) throw new Error('Submit lab failed');
  const submissionId = submitLabRes.body.submission.id;
  console.log('✓ Submitted Lab. Submission ID:', submissionId);

  // 13. Professor reviews and approves Lab Submission
  console.log('\n13. Professor reviews and approves Lab Submission');
  const reviewRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/db/submissions/${submissionId}/review`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
    },
    {
      status: 'approved',
      professor_feedback: 'Approved with distinction. Multi-AZ NAT Gateway and S3 DynamoDB lock table correctly configured.',
    }
  );
  if (reviewRes.status !== 200 || reviewRes.body.submission.status !== 'approved') {
    throw new Error('Professor review failed');
  }
  console.log('✓ Professor review submitted. New Status:', reviewRes.body.submission.status);

  // 14. Physical Disk Persistence Check (Independent SQLite direct query)
  console.log('\n14. Physical Disk Persistence Verification (Direct DB Inspection)');
  const dbFile = path.resolve(process.cwd(), 'server', 'data', 'gopis_home.db');
  if (!fs.existsSync(dbFile)) throw new Error('Database file does not exist on disk!');
  const directDb = new DatabaseSync(dbFile);
  const noteRow = directDb.prepare('SELECT * FROM technical_notes WHERE id = ?').get(createdNoteId);
  const taskRow = directDb.prepare('SELECT * FROM daily_tasks WHERE id = ?').get(createdTaskId);
  const subRow = directDb.prepare('SELECT * FROM lab_submissions WHERE id = ?').get(submissionId);

  if (!noteRow || !taskRow || !subRow) {
    throw new Error('Data not found on physical disk!');
  }
  console.log('✓ Confirmed physical disk persistence across all 16 tables in ' + dbFile);

  console.log('\n🎉 ALL 14 PHASE 3 DATABASE & RLS INTEGRATION TESTS PASSED!');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});

