const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3';
const BASE_URL = 'http://localhost:3000';

async function setInput(page, selector, text) {
  await page.waitForSelector(selector);
  await page.$eval(selector, (el) => {
    el.value = '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.type(selector, text);
}

async function runE2ETests() {
  console.log('--- Starting Phase 2 E2E Browser Testing ---\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  page.on('console', (msg) => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', (err) => console.log('PAGE ERROR:', err.toString()));
  page.on('response', (res) => {
    if (res.status() >= 400) {
      console.log('HTTP ERROR:', res.status(), res.url());
    }
  });

  try {
    // 1. Direct unauthenticated access to /professor/dashboard
    console.log('Step 1: Testing direct unauthenticated access to /professor/dashboard');
    await page.goto(`${BASE_URL}/professor/dashboard`, { waitUntil: 'networkidle0' });
    const url1 = page.url();
    console.log('Redirected to:', url1);
    if (!url1.endsWith('/') && !url1.includes('/?')) {
      throw new Error(`Expected redirect to / but got ${url1}`);
    }
    console.log('✓ Unauthenticated user successfully redirected to /');

    // 2. Direct unauthenticated access to /owner/dashboard
    console.log('\nStep 2: Testing direct unauthenticated access to /owner/dashboard');
    await page.goto(`${BASE_URL}/owner/dashboard`, { waitUntil: 'networkidle0' });
    const url2 = page.url();
    console.log('Redirected to:', url2);
    if (!url2.includes('/owner')) {
      throw new Error(`Expected redirect to /owner but got ${url2}`);
    }
    console.log('✓ Unauthenticated user successfully redirected to /owner');

    // 3. Direct unauthenticated access to /learning-path
    console.log('\nStep 3: Testing direct unauthenticated access to /learning-path');
    await page.goto(`${BASE_URL}/learning-path`, { waitUntil: 'networkidle0' });
    const url3 = page.url();
    console.log('Redirected to:', url3);
    if (!url3.endsWith('/') && !url3.includes('/?')) {
      throw new Error(`Expected redirect to / but got ${url3}`);
    }
    console.log('✓ Unauthenticated user successfully redirected to /');

    // 4. Professor login with incorrect password
    console.log('\nStep 4: Testing Professor login with INCORRECT password');
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    
    // Check no username/email input exists
    const emailInputs = await page.$$('input[type="email"], input[name="username"]');
    if (emailInputs.length > 0) throw new Error('Found username/email inputs on Professor login!');

    // Check no owner login link exists
    const ownerLinks = await page.$$('a[href="/owner"]');
    if (ownerLinks.length > 0) throw new Error('Found owner login link on Professor login screen!');

    await setInput(page, 'input[type="password"]', 'WrongProfPass123');
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 600));

    const errorEl = await page.$('div[role="alert"]');
    if (!errorEl) throw new Error('Error banner not displayed on incorrect professor password');
    const errorText = await page.evaluate((el) => el.innerText, errorEl);
    console.log('Error displayed:', errorText);
    if (!errorText.includes('Incorrect professor password')) {
      throw new Error(`Unexpected error text: ${errorText}`);
    }
    console.log('✓ Incorrect professor password displays clear error');

    // 5. Professor login with CORRECT password
    console.log('\nStep 5: Testing Professor login with CORRECT password');
    await setInput(page, 'input[type="password"]', 'Professor@2026!');
    await page.click('button[type="submit"]');

    await page.waitForFunction(() => window.location.pathname === '/professor/dashboard', { timeout: 8000 });
    const profUrl = page.url();
    console.log('Navigated to:', profUrl);
    if (!profUrl.includes('/professor/dashboard')) {
      throw new Error(`Expected /professor/dashboard but got ${profUrl}`);
    }

    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_01_professor_authenticated.png'), fullPage: false });
    console.log('✓ Saved phase2_01_professor_authenticated.png');

    // 6. Cross-role access restriction: Professor attempts to access /owner/dashboard
    console.log('\nStep 6: Testing cross-role access: Professor visiting /owner/dashboard');
    await page.goto(`${BASE_URL}/owner/dashboard`, { waitUntil: 'networkidle0' });
    const crossRoleHeader = await page.evaluate(() => document.body.innerText);
    if (!crossRoleHeader.includes('403') || !crossRoleHeader.includes('Cross-Role Access Restricted')) {
      throw new Error('Professor was able to access owner dashboard or 403 was not shown!');
    }
    console.log('✓ Cross-role access properly blocked with 403 Restricted screen');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_02_cross_role_restricted.png'), fullPage: false });
    console.log('✓ Saved phase2_02_cross_role_restricted.png');

    // 7. Session persistence: reload /professor/dashboard
    console.log('\nStep 7: Testing session persistence on page reload');
    await page.goto(`${BASE_URL}/professor/dashboard`, { waitUntil: 'networkidle0' });
    const reloadedText = await page.evaluate(() => document.body.innerText);
    if (!reloadedText.includes('Professor Evaluation Dashboard')) {
      throw new Error('Session was lost on reload!');
    }
    console.log('✓ Session persists across page reloads');

    // 8. Logout functionality
    console.log('\nStep 8: Testing Professor Logout');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const btn = btns.find((b) => b.innerText.includes('Sign Out'));
      if (btn) btn.click();
    });
    await page.waitForFunction(() => window.location.pathname === '/', { timeout: 5000 });
    const afterLogoutUrl = page.url();
    console.log('After logout URL:', afterLogoutUrl);
    if (!afterLogoutUrl.endsWith('/') && !afterLogoutUrl.includes('/?')) {
      throw new Error(`Expected redirect to / after logout, got ${afterLogoutUrl}`);
    }
    console.log('✓ Professor logged out cleanly and redirected to /');

    // 9. Owner login with INCORRECT password
    console.log('\nStep 9: Testing Owner login with INCORRECT password');
    await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
    await setInput(page, 'input[type="password"]', 'WrongOwnerPass');
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 600));

    const ownerErrorEl = await page.$('div[role="alert"]');
    if (!ownerErrorEl) throw new Error('Error banner not displayed on incorrect owner password');
    const ownerErrorText = await page.evaluate((el) => el.innerText, ownerErrorEl);
    console.log('Owner error displayed:', ownerErrorText);
    if (!ownerErrorText.includes('Incorrect owner master password')) {
      throw new Error(`Unexpected owner error: ${ownerErrorText}`);
    }
    console.log('✓ Incorrect owner password displays clear error');

    // 10. Owner login with CORRECT password
    console.log('\nStep 10: Testing Owner login with CORRECT password');
    await setInput(page, 'input[type="password"]', 'Owner@Root2026!');
    await page.click('button[type="submit"]');

    await page.waitForFunction(() => window.location.pathname === '/owner/dashboard', { timeout: 8000 });
    const ownerUrl = page.url();
    console.log('Owner redirected to:', ownerUrl);
    if (!ownerUrl.includes('/owner/dashboard')) {
      throw new Error(`Expected /owner/dashboard but got ${ownerUrl}`);
    }

    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_03_owner_authenticated.png'), fullPage: false });
    console.log('✓ Saved phase2_03_owner_authenticated.png');

    // 11. Owner navigating to learning records (/home, /learning-path)
    console.log('\nStep 11: Testing Owner access to learning records');
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    console.log('Current URL on /home:', page.url());
    const homeText = await page.evaluate(() => document.body.innerText);
    if (!homeText.includes("Gopi's Home") || !homeText.includes("OWNER")) {
      throw new Error('Owner unable to view learning records');
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_04_owner_learning_records.png'), fullPage: false });
    console.log('✓ Saved phase2_04_owner_learning_records.png');

    // 12. LocalStorage tampering test
    console.log('\nStep 12: Testing LocalStorage tampering prevention');
    await page.evaluate(() => {
      localStorage.setItem('gopis_home_session_token', 'tampered.fake.jwt.token');
    });
    await page.goto(`${BASE_URL}/owner/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.location.pathname === '/owner', { timeout: 5000 });
    const tamperedUrl = page.url();
    console.log('URL after tamper attempt:', tamperedUrl);
    if (!tamperedUrl.includes('/owner')) {
      throw new Error('Tampered token allowed access to protected route!');
    }
    console.log('✓ Tampered local storage rejected by server-side validation and redirected to login');

    console.log('\n🎉 ALL 12 E2E BROWSER TESTS PASSED!');
  } catch (err) {
    console.error('❌ E2E Test Failure:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runE2ETests();
