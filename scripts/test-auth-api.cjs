const http = require('http');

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
  console.log('--- Starting Auth API Security Tests ---\n');

  // Test 1: Status endpoint
  console.log('Test 1: Status endpoint');
  const statusRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/status',
    method: 'GET',
  });
  console.log('Status code:', statusRes.status, 'Response:', statusRes.body);
  if (statusRes.status !== 200) throw new Error('Status failed');

  // Test 2: Incorrect professor password
  console.log('\nTest 2: Incorrect professor password');
  const badProfRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { role: 'professor', password: 'WrongPassword123' }
  );
  console.log('Status code:', badProfRes.status, 'Error:', badProfRes.body.error);
  if (badProfRes.status !== 401 || !badProfRes.body.error) throw new Error('Bad prof login should be 401');

  // Test 3: Correct professor password
  console.log('\nTest 3: Correct professor password');
  const goodProfRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { role: 'professor', password: 'Professor@2026!' }
  );
  console.log('Status code:', goodProfRes.status, 'User:', goodProfRes.body.user);
  if (goodProfRes.status !== 200 || !goodProfRes.body.token) throw new Error('Good prof login failed');
  const profToken = goodProfRes.body.token;

  // Test 4: Incorrect owner password
  console.log('\nTest 4: Incorrect owner password');
  const badOwnerRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { role: 'owner', password: 'WrongOwnerPassword' }
  );
  console.log('Status code:', badOwnerRes.status, 'Error:', badOwnerRes.body.error);
  if (badOwnerRes.status !== 401 || !badOwnerRes.body.error) throw new Error('Bad owner login should be 401');

  // Test 5: Correct owner password
  console.log('\nTest 5: Correct owner password');
  const goodOwnerRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { role: 'owner', password: 'Owner@Root2026!' }
  );
  console.log('Status code:', goodOwnerRes.status, 'User:', goodOwnerRes.body.user);
  if (goodOwnerRes.status !== 200 || !goodOwnerRes.body.token) throw new Error('Good owner login failed');
  const ownerToken = goodOwnerRes.body.token;

  // Test 6: Validate session with professor token
  console.log('\nTest 6: Validate session with professor token');
  const sessionRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/session',
    method: 'GET',
    headers: { Authorization: `Bearer ${profToken}` },
  });
  console.log('Status code:', sessionRes.status, 'Session User:', sessionRes.body.user);
  if (sessionRes.status !== 200 || sessionRes.body.user.role !== 'professor') throw new Error('Session validation failed');

  // Test 7: Validate session with forged token (tampering)
  console.log('\nTest 7: Validate session with forged/tampered token');
  const forgedRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/session',
    method: 'GET',
    headers: { Authorization: 'Bearer forged.tampered.token' },
  });
  console.log('Status code:', forgedRes.status, 'Valid:', forgedRes.body.valid);
  if (forgedRes.status !== 401) throw new Error('Forged token must return 401');

  // Test 8: Logout and session revocation
  console.log('\nTest 8: Logout and session revocation');
  const logoutRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/logout',
    method: 'POST',
    headers: { Authorization: `Bearer ${profToken}` },
  });
  console.log('Logout status code:', logoutRes.status, 'Success:', logoutRes.body.success);

  // Test 9: Verify revoked token fails validation
  console.log('\nTest 9: Verify revoked token fails validation');
  const afterLogoutSession = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/session',
    method: 'GET',
    headers: { Authorization: `Bearer ${profToken}` },
  });
  console.log('After logout status code:', afterLogoutSession.status, 'Valid:', afterLogoutSession.body.valid);
  if (afterLogoutSession.status !== 401) throw new Error('Revoked token must fail validation');

  console.log('\n✅ ALL 9 AUTHENTICATION API TESTS PASSED SUCCESSFULLY!');
}

runTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
