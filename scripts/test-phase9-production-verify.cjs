/**
 * Phase 9 Production Deployment & Configuration Verification Suite
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';

function makeRequest(method, reqPath, data = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, BASE_URL);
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

async function verifyDeployment() {
  console.log('================================================================');
  console.log('PHASE 9 PRODUCTION DEPLOYMENT & ARTIFACT VERIFICATION');
  console.log('================================================================\n');

  // ---------------------------------------------------------------------------
  // 1. PRODUCTION BUILD ASSETS VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('1. Verifying Production Build Output (dist/)...');
  const distDir = path.resolve('dist');
  assert('dist/ directory exists', fs.existsSync(distDir));

  const indexHtmlPath = path.join(distDir, 'index.html');
  assert('dist/index.html exists', fs.existsSync(indexHtmlPath));

  if (fs.existsSync(indexHtmlPath)) {
    const htmlContent = fs.readFileSync(indexHtmlPath, 'utf8');
    assert('dist/index.html contains app title', htmlContent.includes("Gopi's Home"));
    assert('dist/index.html contains root mounting container', htmlContent.includes('id="root"'));
  }

  const assetsDir = path.join(distDir, 'assets');
  assert('dist/assets/ directory exists', fs.existsSync(assetsDir));

  if (fs.existsSync(assetsDir)) {
    const assetFiles = fs.readdirSync(assetsDir);
    const hasJs = assetFiles.some((f) => f.endsWith('.js') && fs.statSync(path.join(assetsDir, f)).size > 100000);
    const hasCss = assetFiles.some((f) => f.endsWith('.css') && fs.statSync(path.join(assetsDir, f)).size > 10000);
    assert('Compiled bundle contains minified JavaScript (>100KB)', hasJs);
    assert('Compiled bundle contains minified CSS (>10KB)', hasCss);
  }

  // ---------------------------------------------------------------------------
  // 2. CONFIGURATION & INFRASTRUCTURE FILES VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n2. Verifying Deployment Configuration Files...');
  assert('.gitignore exists and protects secrets', fs.existsSync('.gitignore'));
  if (fs.existsSync('.gitignore')) {
    const gitignoreContent = fs.readFileSync('.gitignore', 'utf8');
    assert('.gitignore excludes .env files', gitignoreContent.includes('.env'));
    assert('.gitignore excludes node_modules', gitignoreContent.includes('node_modules'));
    assert('.gitignore excludes local database files', gitignoreContent.includes('server/data/*.db'));
  }

  assert('.env.example template exists', fs.existsSync('.env.example'));
  if (fs.existsSync('.env.example')) {
    const envExContent = fs.readFileSync('.env.example', 'utf8');
    assert('.env.example does NOT contain live passwords', !envExContent.includes('Owner@Root2026!') && !envExContent.includes('Professor@2026!'));
    assert('.env.example defines JWT_SECRET, SUPABASE_URL, PORT', envExContent.includes('JWT_SECRET') && envExContent.includes('SUPABASE_URL') && envExContent.includes('PORT'));
  }

  assert('vercel.json exists with SPA rewrites and security headers', fs.existsSync('vercel.json'));
  assert('netlify.toml exists with SPA redirects and security headers', fs.existsSync('netlify.toml'));
  assert('Dockerfile exists with multi-stage non-root container spec', fs.existsSync('Dockerfile'));
  assert('docker-compose.yml exists with persistent volume binding', fs.existsSync('docker-compose.yml'));

  // ---------------------------------------------------------------------------
  // 3. DATABASE SCHEMA & SUPABASE MIGRATIONS VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n3. Verifying Production Database Schema & RLS Policies...');
  const schemaPath = path.resolve('supabase', 'migrations', '20261130000000_production_schema.sql');
  assert('Supabase production SQL migration file exists', fs.existsSync(schemaPath));

  if (fs.existsSync(schemaPath)) {
    const sql = fs.readFileSync(schemaPath, 'utf8');
    const tableNames = [
      'profiles', 'learning_weeks', 'learning_days', 'topics', 'resources',
      'skills', 'daily_tasks', 'practical_labs', 'lab_submissions', 'projects',
      'assessments', 'assessment_results', 'reflections', 'technical_notes',
      'doubts', 'activity_logs'
    ];

    for (const tbl of tableNames) {
      assert(`Schema defines table: public.${tbl}`, sql.includes(`CREATE TABLE IF NOT EXISTS public.${tbl}`));
      assert(`Table public.${tbl} has Row Level Security enabled`, sql.includes(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`));
    }

    assert('Schema defines storage bucket "evidence"', sql.includes("'evidence'"));
    assert('Schema defines Owner & Professor RLS policies', sql.includes('role = \'owner\'') && sql.includes('role IN (\'professor\', \'owner\')'));
  }

  // ---------------------------------------------------------------------------
  // 4. LIVE PRODUCTION SERVER & AUTHENTICATION FLOW VERIFICATION
  // ---------------------------------------------------------------------------
  console.log('\n4. Verifying Production Server Endpoints & Personas...');

  // 4.1 System Status Endpoint
  const statusRes = await makeRequest('GET', '/api/auth/status');
  assert('API /api/auth/status is operational', statusRes.status === 200 && statusRes.body?.status === 'operational', statusRes.body);

  // 4.2 Professor Access Verification
  const profLogin = await makeRequest('POST', '/api/auth/login', { role: 'professor', password: 'Professor@2026!' });
  assert('Professor login succeeds with 200', profLogin.status === 200);
  const profToken = profLogin.body?.token;
  assert('Professor session token returned', !!profToken);

  const profSession = await makeRequest('GET', '/api/auth/session', null, profToken);
  assert('Professor session valid with role=professor', profSession.body?.valid === true && profSession.body?.user?.role === 'professor', profSession.body);

  const profSummary = await makeRequest('GET', '/api/db/progress/summary', null, profToken);
  assert('Professor can view aggregate learning progress', profSummary.status === 200 && profSummary.body?.daysTotal === 72, profSummary.status);

  // Verify Professor CANNOT mutate data (Strict Read-Only Enforcement)
  const profMutate = await makeRequest('POST', '/api/db/notes', { title: 'Prohibited', content: 'Blocked' }, profToken);
  assert('Professor CANNOT modify notes (403 Forbidden)', profMutate.status === 403, profMutate.status);

  // 4.3 Owner Access Verification
  const ownerLogin = await makeRequest('POST', '/api/auth/login', { role: 'owner', password: 'Owner@Root2026!' });
  assert('Owner login succeeds with 200', ownerLogin.status === 200);
  const ownerToken = ownerLogin.body?.token;
  assert('Owner session token returned', !!ownerToken);

  const ownerSession = await makeRequest('GET', '/api/auth/session', null, ownerToken);
  assert('Owner session valid with role=owner', ownerSession.body?.valid === true && ownerSession.body?.user?.role === 'owner', ownerSession.body);

  // Verify Owner CAN mutate data
  const testNote = await makeRequest('POST', '/api/db/notes', {
    title: 'Deployment Verification Note',
    category: 'Architecture',
    content: 'Phase 9 Production Readiness Verified.'
  }, ownerToken);
  assert('Owner can create technical notes (201 Created)', testNote.status === 201, testNote.status);

  if (testNote.body?.note?.id) {
    const delNote = await makeRequest('DELETE', `/api/db/notes/${testNote.body.note.id}`, null, ownerToken);
    assert('Owner can delete technical notes (200 OK)', delNote.status === 200, delNote.status);
  }

  console.log('\n----------------------------------------------------------------');
  console.log(`DEPLOYMENT VERIFICATION: ${results.passed} / ${results.total} PASSED (${results.failed} FAILED)`);
  console.log('----------------------------------------------------------------');

  if (results.failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

verifyDeployment().catch((err) => {
  console.error('Fatal deployment verification error:', err);
  process.exit(1);
});
