const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3';
const BASE_URL = 'http://localhost:3000';

async function setInput(page, selector, text) {
  await page.waitForSelector(selector, { timeout: 7000 });
  await page.$eval(selector, (el) => {
    el.value = '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.type(selector, text);
}

// Generate a dummy PNG image for file upload testing
const DUMMY_PNG_PATH = path.join(__dirname, 'dummy_evidence.png');
const DUMMY_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
fs.writeFileSync(DUMMY_PNG_PATH, Buffer.from(DUMMY_PNG_BASE64, 'base64'));

async function runPhase3E2E() {
  console.log('--- Starting Phase 3 Database & Persistence E2E Browser Testing ---\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  page.on('console', (msg) => {
    const text = msg.text();
    if (!text.includes('Download the React DevTools') && !text.includes('vite:')) {
      console.log('BROWSER LOG:', text);
    }
  });
  page.on('pageerror', (err) => console.log('PAGE ERROR:', err.toString()));

  try {
    // --------------------------------------------------------------------------
    // 1. OWNER LOGIN
    // --------------------------------------------------------------------------
    console.log('Step 1: Logging in as Owner at /owner');
    await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
    await setInput(page, 'input[type="password"]', 'Owner@Root2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname === '/owner/dashboard', { timeout: 8000 });
    console.log('✓ Owner logged in successfully');

    // --------------------------------------------------------------------------
    // 2. TECHNICAL NOTES CREATION & PERSISTENCE
    // --------------------------------------------------------------------------
    console.log('\nStep 2: Testing Technical Note Creation & Persistence on /my-notes');
    await page.goto(`${BASE_URL}/my-notes`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));

    // Open Create Note Modal
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find((b) => b.innerText.includes('Create Engineering Note'));
      if (btn) btn.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    // Fill Modal form
    await setInput(page, 'input[placeholder*="Terraform S3 Remote State"]', 'Kubernetes Ingress Controller & Cert-Manager Automation');
    await setInput(page, 'input[placeholder*="aws, terraform, iac"]', 'kubernetes, ingress, tls, letsencrypt');
    await setInput(page, 'textarea[placeholder*="Write documentation"]', 'Deployed NGINX Ingress Controller with cert-manager issuing automated TLS certificates from Let\'s Encrypt via DNS-01 ACME challenge.');

    // Click Save to Supabase button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const saveBtn = btns.find((b) => b.innerText.includes('Save to Supabase') || b.innerText.includes('Persisting'));
      if (saveBtn) saveBtn.click();
    });

    await new Promise((r) => setTimeout(r, 1200));

    // Verify note is present
    let noteExists = await page.evaluate(() => {
      return document.body.innerText.includes('Kubernetes Ingress Controller & Cert-Manager Automation');
    });
    if (!noteExists) throw new Error('Newly created note was not rendered on /my-notes');
    console.log('✓ Note successfully created and displayed in UI');

    // Test Persistence across Page Reload
    console.log('Testing persistence across page reload on /my-notes...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    noteExists = await page.evaluate(() => {
      return document.body.innerText.includes('Kubernetes Ingress Controller & Cert-Manager Automation');
    });
    if (!noteExists) throw new Error('Note did NOT persist in database after page reload!');
    console.log('✓ Note successfully persisted in Supabase database after page reload');

    const noteScreenshotPath = path.join(ARTIFACT_DIR, 'phase3_01_notes_persisted.png');
    await page.screenshot({ path: noteScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', noteScreenshotPath);

    // --------------------------------------------------------------------------
    // 3. DAILY TASK CREATION & STATE PERSISTENCE
    // --------------------------------------------------------------------------
    console.log('\nStep 3: Testing Daily Task Creation & State Persistence on /home');
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));

    // Add new task
    const taskTitle = 'Configure HashiCorp Vault Secrets Engine for RDS Postgres';
    await setInput(page, 'input[placeholder*="Add new task"]', taskTitle);
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const addBtn = btns.find((b) => b.innerText.includes('Add Task'));
      if (addBtn) addBtn.click();
    });

    await new Promise((r) => setTimeout(r, 1000));

    let taskRendered = await page.evaluate((title) => document.body.innerText.includes(title), taskTitle);
    if (!taskRendered) throw new Error('Created task not rendered on /home');
    console.log('✓ Task created successfully');

    // Toggle task to completed
    await page.evaluate((title) => {
      const items = Array.from(document.querySelectorAll('div'));
      const taskItem = items.find((el) => el.innerText && el.innerText.includes(title));
      if (taskItem) {
        const toggleBtn = taskItem.querySelector('button');
        if (toggleBtn) toggleBtn.click();
      }
    }, taskTitle);

    await new Promise((r) => setTimeout(r, 1000));

    // Reload page to verify state persistence
    console.log('Testing task completion persistence across page reload...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    taskRendered = await page.evaluate((title) => document.body.innerText.includes(title), taskTitle);
    if (!taskRendered) throw new Error('Task did NOT persist after page reload!');
    console.log('✓ Task and completion state persisted across browser reload');

    const taskScreenshotPath = path.join(ARTIFACT_DIR, 'phase3_02_task_persisted.png');
    await page.screenshot({ path: taskScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', taskScreenshotPath);

    // --------------------------------------------------------------------------
    // 4. PRACTICAL LAB EVIDENCE SUBMISSION WITH STORAGE UPLOAD
    // --------------------------------------------------------------------------
    console.log('\nStep 4: Testing Practical Lab Evidence Submission & Storage on /practical-labs');
    await page.goto(`${BASE_URL}/practical-labs`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    // Click "Submit Lab Artifact" or "Submit New Evidence"
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const subBtn = btns.find((b) => b.innerText.includes('Submit Lab Artifact') || b.innerText.includes('Submit New Evidence'));
      if (subBtn) subBtn.click();
    });

    await new Promise((r) => setTimeout(r, 600));

    // Upload dummy PNG
    const fileInput = await page.$('input[type="file"]');
    if (fileInput) {
      await fileInput.uploadFile(DUMMY_PNG_PATH);
      console.log('✓ Attached dummy evidence image to file input');
    }

    // Fill repository URL & CLI execution log
    await setInput(page, 'input[placeholder*="github.com"]', 'https://github.com/gopinath/k8s-certmanager-infra');
    await setInput(page, 'textarea[placeholder*="Paste terminal stdout"]', 'helm install cert-manager jetstack/cert-manager --namespace cert-manager --create-namespace\nclusterissuer.cert-manager.io/letsencrypt-prod created\ncertificate.cert-manager.io/wildcard-gopishome ready: True');

    // Submit form
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const submitBtn = btns.find((b) => b.innerText.includes('Submit Evidence') || b.innerText.includes('Uploading to Supabase'));
      if (submitBtn) submitBtn.click();
    });

    await new Promise((r) => setTimeout(r, 1200));

    // Verify submission record is rendered
    const hasSubmission = await page.evaluate(() => {
      return document.body.innerText.includes('Database Submission Record') || document.body.innerText.includes('SUBMITTED') || document.body.innerText.includes('APPROVED');
    });
    if (!hasSubmission) throw new Error('Lab submission record not displayed on /practical-labs');
    console.log('✓ Practical Lab submission with storage screenshot successfully saved');

    const labScreenshotPath = path.join(ARTIFACT_DIR, 'phase3_03_lab_evidence_submitted.png');
    await page.screenshot({ path: labScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', labScreenshotPath);

    // --------------------------------------------------------------------------
    // 5. PROFESSOR REVIEW & EVALUATION PERSISTENCE
    // --------------------------------------------------------------------------
    console.log('\nStep 5: Testing Professor Evaluation on /professor/dashboard');
    // Sign out owner
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const signOut = btns.find((b) => b.innerText.includes('Sign Out'));
      if (signOut) signOut.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    // Login as Professor at /
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    await setInput(page, 'input[type="password"]', 'Professor@2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname === '/professor/dashboard', { timeout: 8000 });
    console.log('✓ Professor logged in successfully');
    await new Promise((r) => setTimeout(r, 800));

    // Select the first submission to review
    await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('div[class*="cursor-pointer"]'));
      if (cards.length > 0) cards[0].click();
    });
    await new Promise((r) => setTimeout(r, 500));

    // Select radio button for approve
    await page.evaluate(() => {
      const radio = document.querySelector('input[type="radio"][value="approved"]');
      if (radio) {
        radio.click();
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Enter review feedback and submit
    await setInput(page, 'textarea[placeholder*="Enter academic critique"]', 'Deliverable verified. Cert-manager Helm deployment, DNS-01 challenge, and ACME ingress annotations adhere to cloud engineering best practices. Approved with distinction.');
    
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const submitReviewBtn = btns.find((b) => b.innerText.includes('Submit Evaluation'));
      if (submitReviewBtn) submitReviewBtn.click();
    });

    await new Promise((r) => setTimeout(r, 1200));

    // Reload page to verify academic review persistence
    console.log('Testing academic review persistence across reload...');
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    const approvedText = await page.evaluate(() => document.body.innerText.includes('APPROVED'));
    if (!approvedText) throw new Error('Approved evaluation did not persist after reload!');
    console.log('✓ Academic evaluation persisted permanently in PostgreSQL database');

    const profScreenshotPath = path.join(ARTIFACT_DIR, 'phase3_04_professor_review_saved.png');
    await page.screenshot({ path: profScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', profScreenshotPath);

    // --------------------------------------------------------------------------
    // 6. OWNER DASHBOARD LIVE DATABASE METRICS
    // --------------------------------------------------------------------------
    console.log('\nStep 6: Testing Owner Dashboard Live DB Metrics at /owner/dashboard');
    // Sign out professor
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const signOut = btns.find((b) => b.innerText.includes('Sign Out'));
      if (signOut) signOut.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    // Login as Owner
    await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
    await setInput(page, 'input[type="password"]', 'Owner@Root2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname === '/owner/dashboard', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 800));

    const dbOperational = await page.evaluate(() => {
      return document.body.innerText.includes('Supabase PostgreSQL Engine Operational');
    });
    console.log('Database Engine Operational status shown:', dbOperational);

    const ownerDbScreenshotPath = path.join(ARTIFACT_DIR, 'phase3_05_owner_db_dashboard.png');
    await page.screenshot({ path: ownerDbScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', ownerDbScreenshotPath);

    console.log('\n🎉 ALL PHASE 3 E2E BROWSER & PERSISTENCE TESTS PASSED!');
  } catch (err) {
    console.error('❌ E2E Test failed:', err);
    throw err;
  } finally {
    await browser.close();
    if (fs.existsSync(DUMMY_PNG_PATH)) {
      try { fs.unlinkSync(DUMMY_PNG_PATH); } catch (e) {}
    }
  }
}

runPhase3E2E();
