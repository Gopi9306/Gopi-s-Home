const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3';
const BASE_URL = 'http://localhost:3000';

async function runVerification() {
  console.log('--- Starting UI Verification & Screenshot Generation ---');

  if (!fs.existsSync(ARTIFACT_DIR)) {
    fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.toString());
  });

  try {
    // 1. Desktop Home Dashboard
    await page.setViewport({ width: 1440, height: 960, deviceScaleFactor: 2 });
    console.log('Navigating to Home Dashboard: ' + BASE_URL);
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_home_dashboard_desktop.png'), fullPage: false });
    console.log('✓ 01_home_dashboard_desktop.png captured');

    // 2. Learning Path
    await page.goto(`${BASE_URL}/learning-path`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '02_learning_path.png'), fullPage: false });
    console.log('✓ 02_learning_path.png captured');

    // 3. Practical Labs
    await page.goto(`${BASE_URL}/practical-labs`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '03_practical_labs.png'), fullPage: false });
    console.log('✓ 03_practical_labs.png captured');

    // 4. Projects
    await page.goto(`${BASE_URL}/projects`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '04_projects.png'), fullPage: false });
    console.log('✓ 04_projects.png captured');

    // 5. My Skills
    await page.goto(`${BASE_URL}/my-skills`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '05_my_skills.png'), fullPage: false });
    console.log('✓ 05_my_skills.png captured');

    // 6. My Notes
    await page.goto(`${BASE_URL}/my-notes`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '06_my_notes.png'), fullPage: false });
    console.log('✓ 06_my_notes.png captured');

    // 7. Progress
    await page.goto(`${BASE_URL}/progress`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '07_progress.png'), fullPage: false });
    console.log('✓ 07_progress.png captured');

    // 8. Professor Login
    await page.goto(`${BASE_URL}/professor/login`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '08_professor_login.png'), fullPage: false });
    console.log('✓ 08_professor_login.png captured');

    // 9. Professor Dashboard
    await page.goto(`${BASE_URL}/professor/dashboard`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '09_professor_dashboard.png'), fullPage: false });
    console.log('✓ 09_professor_dashboard.png captured');

    // 10. Owner Login (/owner)
    await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '10_owner_login.png'), fullPage: false });
    console.log('✓ 10_owner_login.png captured');

    // 11. Owner Dashboard (/owner/dashboard)
    await page.goto(`${BASE_URL}/owner/dashboard`, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '11_owner_dashboard.png'), fullPage: false });
    console.log('✓ 11_owner_dashboard.png captured');

    // 12. Mobile Home View (390x844 iPhone 14 / mobile spec)
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, '12_home_mobile.png'), fullPage: false });
    console.log('✓ 12_home_mobile.png captured');

    // 13. Mobile Drawer Navigation Opened
    const hamburgerBtn = await page.$('button[aria-label="Open menu"]');
    if (hamburgerBtn) {
      await hamburgerBtn.click();
      await new Promise((r) => setTimeout(r, 400));
      await page.screenshot({ path: path.join(ARTIFACT_DIR, '13_mobile_drawer.png'), fullPage: false });
      console.log('✓ 13_mobile_drawer.png captured');
    }

    console.log('\n--- Verification Summary ---');
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console Errors:', consoleErrors);
    } else {
      console.log('Zero console errors encountered across all routes.');
    }
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runVerification();
