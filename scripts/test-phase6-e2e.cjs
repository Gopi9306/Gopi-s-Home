/**
 * Puppeteer E2E Visual Verification for Phase 6:
 * Projects, Skills Matrix, and 3-Tab Notes/Doubts/Reflections
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3');
if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function runE2E() {
  console.log('\n--- Starting Phase 6 E2E Visual Verification Suite ---\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    // --------------------------------------------------------------------------
    // Step 1: Owner Login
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

    // --------------------------------------------------------------------------
    // Step 2: Projects Module - 5 Portfolio Projects View
    // --------------------------------------------------------------------------
    console.log('\nStep 2: Navigating to /projects...');
    await page.goto('http://localhost:3000/projects', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1500));

    const shot1Path = path.join(ARTIFACT_DIR, 'phase6_01_projects_portfolio.png');
    await page.screenshot({ path: shot1Path, fullPage: false });
    console.log(`✓ Captured Screenshot 1: ${shot1Path}`);

    // --------------------------------------------------------------------------
    // Step 3: Projects Module - Create / Edit Project Modal
    // --------------------------------------------------------------------------
    console.log('\nStep 3: Opening New Project modal...');
    const newProjectBtn = await page.waitForSelector('button ::-p-text(New Project)', { timeout: 5000 });
    if (newProjectBtn) {
      await newProjectBtn.click();
      await new Promise((r) => setTimeout(r, 800));

      const shot2Path = path.join(ARTIFACT_DIR, 'phase6_02_project_crud_modal.png');
      await page.screenshot({ path: shot2Path, fullPage: false });
      console.log(`✓ Captured Screenshot 2: ${shot2Path}`);

      // Close modal
      const cancelBtn = await page.$('button ::-p-text(Cancel)');
      if (cancelBtn) await cancelBtn.click();
      await new Promise((r) => setTimeout(r, 500));
    }

    // --------------------------------------------------------------------------
    // Step 4: My Skills Module - 12 Categories & Skills Matrix
    // --------------------------------------------------------------------------
    console.log('\nStep 4: Navigating to /my-skills...');
    await page.goto('http://localhost:3000/my-skills', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1500));

    const shot3Path = path.join(ARTIFACT_DIR, 'phase6_03_my_skills_matrix.png');
    await page.screenshot({ path: shot3Path, fullPage: false });
    console.log(`✓ Captured Screenshot 3: ${shot3Path}`);

    // --------------------------------------------------------------------------
    // Step 5: My Skills Module - Manual Proficiency Update Modal
    // --------------------------------------------------------------------------
    console.log('\nStep 5: Opening Manual Proficiency Evaluation modal...');
    const updateProfBtn = await page.waitForSelector('button ::-p-text(Update Proficiency)', { timeout: 5000 });
    if (updateProfBtn) {
      await updateProfBtn.click();
      await new Promise((r) => setTimeout(r, 800));

      const shot4Path = path.join(ARTIFACT_DIR, 'phase6_04_skills_update_modal.png');
      await page.screenshot({ path: shot4Path, fullPage: false });
      console.log(`✓ Captured Screenshot 4: ${shot4Path}`);

      // Close modal
      const cancelBtn = await page.$('button ::-p-text(Cancel)');
      if (cancelBtn) await cancelBtn.click();
      await new Promise((r) => setTimeout(r, 500));
    }

    // --------------------------------------------------------------------------
    // Step 6: My Notes Module - 3 Tabs (Technical Notes, Doubts, Reflections)
    // --------------------------------------------------------------------------
    console.log('\nStep 6: Navigating to /my-notes...');
    await page.goto('http://localhost:3000/my-notes', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 1000));

    // Switch to Tab B: Doubts & Solutions to showcase error traces and solutions
    console.log('Switching to Tab B: Doubts & Solutions...');
    const doubtsTab = await page.waitForSelector('button ::-p-text(B. Doubts & Solutions)', { timeout: 5000 });
    if (doubtsTab) {
      await doubtsTab.click();
      await new Promise((r) => setTimeout(r, 1000));
    }

    const shot5Path = path.join(ARTIFACT_DIR, 'phase6_05_my_notes_3_tabs.png');
    await page.screenshot({ path: shot5Path, fullPage: false });
    console.log(`✓ Captured Screenshot 5: ${shot5Path}`);

    console.log('\n--- All Phase 6 E2E Browser Visual Tests Passed Successfully! ---\n');
  } catch (err) {
    console.error('E2E Verification Error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runE2E();
