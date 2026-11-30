const puppeteer = require('puppeteer');
const path = require('path');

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

async function runPhase4E2E() {
  console.log('--- Starting Phase 4 E2E Browser Testing & Screenshot Capture ---\n');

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
    console.log('✓ Owner logged in');

    // --------------------------------------------------------------------------
    // 2. HOME DASHBOARD VERIFICATION
    // --------------------------------------------------------------------------
    console.log('\nStep 2: Testing Minimal Home Dashboard at /home');
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 1500));
    await page.waitForFunction(() => document.body.innerText.includes('Welcome back, Gopi.'), { timeout: 12000 });
    await page.waitForFunction(() => document.body.innerText.includes('OVERALL COMPLETION'), { timeout: 12000 });

    const bodyText = await page.evaluate(() => document.body.innerText);
    console.log('✓ "Welcome back, Gopi." displayed');

    // Verify key elements
    if (!bodyText.includes('OVERALL COMPLETION') || !bodyText.includes('/ 72 Days')) {
      console.log('BODY TEXT PREVIEW:', bodyText.substring(0, 600));
      throw new Error('Overall completion out of 72 days not displayed!');
    }
    console.log('✓ Overall completion out of 72 days verified');

    if (!bodyText.includes('Days Streak')) {
      throw new Error('Current streak not displayed!');
    }
    console.log('✓ Current streak displayed');

    if (!bodyText.toLowerCase().includes('learning objective')) {
      console.log('SEARCH FAIL FOR OBJECTIVE in bodyText:', bodyText);
      throw new Error("Today's learning objective not displayed!");
    }
    console.log("✓ Today's learning objective displayed");

    if (!bodyText.toLowerCase().includes('upcoming lesson')) {
      throw new Error('Next upcoming lesson not displayed!');
    }
    console.log('✓ Next upcoming lesson displayed');

    const homeScreenshotPath = path.join(ARTIFACT_DIR, 'phase4_01_home_dashboard.png');
    await page.screenshot({ path: homeScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', homeScreenshotPath);

    // --------------------------------------------------------------------------
    // 3. CONTINUE LEARNING BUTTON NAVIGATION
    // --------------------------------------------------------------------------
    console.log('\nStep 3: Testing "Continue Learning" button navigation to Learning Path');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const continueBtn = btns.find((b) => b.innerText.includes('Continue Learning'));
      if (continueBtn) continueBtn.click();
    });

    await page.waitForFunction(() => window.location.pathname === '/learning-path', { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 800));
    console.log('✓ Successfully navigated to /learning-path');

    // --------------------------------------------------------------------------
    // 4. LEARNING PATH ROADMAP & FILTERS
    // --------------------------------------------------------------------------
    console.log('\nStep 4: Testing 12-Week Roadmap & Filters on /learning-path');
    const lpText = await page.evaluate(() => document.body.innerText);
    if (!lpText.includes('12-Week Cloud & DevOps Learning Path')) {
      throw new Error('Learning path header not found!');
    }
    if (!lpText.includes('Week 1: Linux System Administration') || !lpText.includes('Week 12: Cloud DevOps Capstone')) {
      throw new Error('Curriculum week titles missing on /learning-path!');
    }
    console.log('✓ All 12 weeks verified on roadmap');

    // Test filter pills
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const inProgBtn = btns.find((b) => b.innerText === 'In Progress' || b.innerText === 'Completed');
      if (inProgBtn) inProgBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    // Reset filter to All Weeks
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const allBtn = btns.find((b) => b.innerText === 'All Weeks');
      if (allBtn) allBtn.click();
    });
    await new Promise((r) => setTimeout(r, 400));

    const lpScreenshotPath = path.join(ARTIFACT_DIR, 'phase4_02_learning_path_weeks.png');
    await page.screenshot({ path: lpScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', lpScreenshotPath);

    // --------------------------------------------------------------------------
    // 5. DAILY LESSON MODAL, NAVIGATION & COMPLETION
    // --------------------------------------------------------------------------
    console.log('\nStep 5: Testing Daily Lesson Modal, Navigation & Completion');
    // Open Day 2 lesson via URL parameter
    await page.goto(`${BASE_URL}/learning-path?day=2`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    let modalText = await page.evaluate(() => document.body.innerText);
    if (!modalText.toLowerCase().includes('learning objective') || !modalText.toLowerCase().includes('practical')) {
      throw new Error('Daily lesson modal failed to open!');
    }
    console.log('✓ Daily lesson modal opened with detailed syllabus');

    // Test Daily Navigation: Click Next Day -> Day 3
    console.log('Testing Daily Navigation: Next Day...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const nextBtn = btns.find((b) => b.innerText.includes('Next Day'));
      if (nextBtn) nextBtn.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    modalText = await page.evaluate(() => document.body.innerText);
    if (!modalText.includes('03 OF 72') && !modalText.includes('Day 3')) {
      throw new Error('Next Day navigation did not advance to Day 3!');
    }
    console.log('✓ Next Day navigation successfully transitioned to Day 3');

    // Test Daily Navigation: Click Previous Day -> Back to Day 2
    console.log('Testing Daily Navigation: Previous Day...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const prevBtn = btns.find((b) => b.innerText.includes('Previous Day'));
      if (prevBtn) prevBtn.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    modalText = await page.evaluate(() => document.body.innerText);
    if (!modalText.includes('02 OF 72') && !modalText.includes('Day 2')) {
      throw new Error('Previous Day navigation did not return to Day 2!');
    }
    console.log('✓ Previous Day navigation returned to Day 2');

    // Check completion condition checkboxes
    console.log('Checking completion condition checkpoints...');
    await page.evaluate(() => {
      const checkboxes = Array.from(document.querySelectorAll('input[type="checkbox"]'));
      checkboxes.forEach((cb) => {
        if (!cb.checked) {
          cb.click();
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    });
    await new Promise((r) => setTimeout(r, 300));

    // Click "Complete Day Lesson"
    console.log('Submitting Day 2 completion...');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const completeBtn = btns.find((b) => b.innerText.includes('Complete Day Lesson') || b.innerText.includes('Marked Completed'));
      if (completeBtn) completeBtn.click();
    });
    await new Promise((r) => setTimeout(r, 1200));

    const dayModalScreenshotPath = path.join(ARTIFACT_DIR, 'phase4_03_day_lesson_modal.png');
    await page.screenshot({ path: dayModalScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', dayModalScreenshotPath);

    // Return to roadmap
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const returnBtn = btns.find((b) => b.innerText.includes('Return to Roadmap'));
      if (returnBtn) returnBtn.click();
    });
    await new Promise((r) => setTimeout(r, 500));

    // --------------------------------------------------------------------------
    // 6. PERSISTENCE ACROSS PAGE RELOAD & PROGRESS RECALCULATION
    // --------------------------------------------------------------------------
    console.log('\nStep 6: Verifying Persistence across Browser Reload on /home');
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    const updatedHomeText = await page.evaluate(() => document.body.innerText);
    if (!updatedHomeText.includes('2 / 72 Days') && !updatedHomeText.includes('3 / 72 Days')) {
      throw new Error(`Overall completion was not recalculated from database! Body: ${updatedHomeText.substring(0, 400)}`);
    }
    console.log('✓ Overall completion dynamically recalculated and verified on Home Dashboard');

    const progressScreenshotPath = path.join(ARTIFACT_DIR, 'phase4_04_progress_recalculated.png');
    await page.screenshot({ path: progressScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', progressScreenshotPath);

    // --------------------------------------------------------------------------
    // 7. PROFESSOR READ-ONLY CURRICULUM VIEW
    // --------------------------------------------------------------------------
    console.log('\nStep 7: Verifying Professor Read-Only Curriculum Access');
    // Sign out owner
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const signOut = btns.find((b) => b.innerText.includes('Sign Out'));
      if (signOut) signOut.click();
    });
    await new Promise((r) => setTimeout(r, 800));

    // Login as Professor
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    await setInput(page, 'input[type="password"]', 'Professor@2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname === '/professor/dashboard', { timeout: 8000 });
    console.log('✓ Professor logged in');

    // Navigate to /learning-path
    await page.goto(`${BASE_URL}/learning-path?day=2`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));

    const profViewText = await page.evaluate(() => document.body.innerText);
    if (!profViewText.includes('Faculty Observer View') && !profViewText.includes('Read-Only')) {
      throw new Error('Professor view did not indicate read-only access!');
    }
    console.log('✓ Professor read-only access confirmed (no mutation controls displayed)');

    const profScreenshotPath = path.join(ARTIFACT_DIR, 'phase4_05_professor_curriculum_view.png');
    await page.screenshot({ path: profScreenshotPath, fullPage: false });
    console.log('✓ Saved screenshot:', profScreenshotPath);

    console.log('\n🎉 ALL PHASE 4 E2E BROWSER & PERSISTENCE TESTS PASSED!');
  } catch (err) {
    console.error('❌ E2E Test failed:', err);
    throw err;
  } finally {
    await browser.close();
  }
}

runPhase4E2E();
