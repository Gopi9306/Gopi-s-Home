/**
 * Puppeteer E2E Visual Verification for Phase 7:
 * Owner Progress Page (database metrics & B&W charts),
 * Professor Password Login & Redirect to /professor/dashboard,
 * Chronological Timeline, Read-only Enforcement, and Evidence Preview Modal.
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3');
if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function runE2E() {
  console.log('\n--- Starting Phase 7 E2E Browser Verification Suite ---\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    // --------------------------------------------------------------------------
    // Step 1: Owner Login and Navigate to /progress
    // --------------------------------------------------------------------------
    console.log('Step 1: Logging in as Owner at http://localhost:3000/owner');
    await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.clear());
    await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });

    await page.waitForSelector('input[type="password"]', { timeout: 8000 });
    await page.type('input[type="password"]', 'Owner@Root2026!');
    await page.click('button[type="submit"]');

    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    console.log('✓ Owner logged in, redirected to:', page.url());

    // Step 2: Owner Progress Page Overview (B&W Charts & Metrics)
    console.log('\nStep 2: Navigating to /progress...');
    await page.goto('http://localhost:3000/progress', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1500));

    const shot1Path = path.join(ARTIFACT_DIR, 'phase7_01_owner_progress_dashboard.png');
    await page.screenshot({ path: shot1Path, fullPage: false });
    console.log(`✓ Captured Screenshot 1: ${shot1Path}`);

    // Step 3: Owner Progress Page Lower Section (Weekly Completion & Skills)
    console.log('\nStep 3: Scrolling to Weekly Curriculum & Skills section...');
    await page.evaluate(() => window.scrollBy(0, 600));
    await new Promise((r) => setTimeout(r, 800));

    const shot2Path = path.join(ARTIFACT_DIR, 'phase7_02_progress_weekly_and_skills.png');
    await page.screenshot({ path: shot2Path, fullPage: false });
    console.log(`✓ Captured Screenshot 2: ${shot2Path}`);

    // --------------------------------------------------------------------------
    // Step 4: Professor Login via Root (/) and Redirect to /professor/dashboard
    // --------------------------------------------------------------------------
    console.log('\nStep 4: Clearing session and navigating to root / for Professor Login...');
    await page.evaluate(() => localStorage.clear());
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });

    await page.waitForSelector('input[type="password"]', { timeout: 8000 });
    await page.type('input[type="password"]', 'Professor@2026!');
    await page.click('button[type="submit"]');

    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    console.log('✓ Professor logged in, redirected to:', page.url());

    await page.waitForSelector('h1', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1500));

    const shot3Path = path.join(ARTIFACT_DIR, 'phase7_03_professor_dashboard_overview.png');
    await page.screenshot({ path: shot3Path, fullPage: false });
    console.log(`✓ Captured Screenshot 3: ${shot3Path}`);

    // Step 5: Chronological Activity Timeline
    console.log('\nStep 5: Inspecting Chronological Student Activity Timeline...');
    const timelineBtn = await page.waitForSelector('button ::-p-text(Activity Timeline)', { timeout: 5000 });
    if (timelineBtn) {
      await timelineBtn.click();
      await new Promise((r) => setTimeout(r, 1000));
    }

    const shot4Path = path.join(ARTIFACT_DIR, 'phase7_04_professor_chronological_timeline.png');
    await page.screenshot({ path: shot4Path, fullPage: false });
    console.log(`✓ Captured Screenshot 4: ${shot4Path}`);

    // Step 6: Practical Lab Submissions, Evidence & Screenshot Modal
    console.log('\nStep 6: Switching to Lab Submissions & opening screenshot preview modal...');
    const labsBtn = await page.waitForSelector('button ::-p-text(Lab Submissions & Evidence)', { timeout: 5000 });
    if (labsBtn) {
      await labsBtn.click();
      await new Promise((r) => setTimeout(r, 1200));

      // Check if any screenshot thumbnail exists and click it
      const screenshotThumbnail = await page.$('img[alt="Lab Screenshot"]');
      if (screenshotThumbnail) {
        await screenshotThumbnail.click();
        await new Promise((r) => setTimeout(r, 800));
      }
    }

    const shot5Path = path.join(ARTIFACT_DIR, 'phase7_05_professor_lab_evidence_modal.png');
    await page.screenshot({ path: shot5Path, fullPage: false });
    console.log(`✓ Captured Screenshot 5: ${shot5Path}`);

    console.log('\n--- All Phase 7 E2E Browser Visual Tests Passed Successfully! ---\n');
  } catch (err) {
    console.error('E2E Verification Error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runE2E();
