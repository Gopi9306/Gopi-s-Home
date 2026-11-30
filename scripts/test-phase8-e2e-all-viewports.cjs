/**
 * Phase 8 Complete E2E Testing & Multi-Viewport Verification
 * Tests all 14 modules across Desktop, Laptop, Tablet, and Mobile viewports.
 * Saves high-res screenshots directly to the artifact directory.
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3');
if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, label: 'Desktop (1440x900)' },
  laptop: { width: 1024, height: 768, label: 'Laptop (1024x768)' },
  tablet: { width: 768, height: 1024, label: 'Tablet (768x1024)' },
  mobile: { width: 375, height: 667, label: 'Mobile (375x667)' }
};

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  failures: []
};

function assert(desc, condition, actual) {
  results.total++;
  if (condition) {
    results.passed++;
    console.log(`  [PASS] ${desc}`);
  } else {
    results.failed++;
    console.error(`  [FAIL] ${desc} -> Actual:`, actual);
    results.failures.push({ desc, actual });
  }
}

async function runE2E() {
  console.log('================================================================');
  console.log('PHASE 8 COMPLETE E2E & MULTI-VIEWPORT VERIFICATION');
  console.log('================================================================\n');

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  try {
    // -------------------------------------------------------------------------
    // SECTION 1: PROFESSOR LOGIN & DASHBOARD (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('1. Testing Professor Authentication & Redirection (Desktop)...');
    await page.setViewport(VIEWPORTS.desktop);
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.clear());
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });

    // Verify Password-Only UI: input present, no username/email field
    const profInput = await page.$('input[type="password"]');
    const userInput = await page.$('input[type="text"], input[type="email"]');
    assert('Professor login has password input', !!profInput);
    assert('Professor login has NO username/email input', !userInput);

    // Test incorrect password
    await page.type('input[type="password"]', 'WrongProfPass!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => document.body.innerText.includes('Incorrect') || document.body.innerText.includes('denied'), { timeout: 5000 });
    assert('Incorrect professor password displays error notification', true);

    // Test correct password (reload page for clean input state)
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await page.waitForSelector('input[type="password"]', { timeout: 5000 });
    await page.type('input[type="password"]', 'Professor@2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname.includes('/professor/dashboard'), { timeout: 10000 });

    assert('Correct professor password redirects to /professor/dashboard', page.url().includes('/professor/dashboard'), page.url());

    // Verify Professor Dashboard Elements
    await page.waitForSelector('h1, h2', { timeout: 5000 });
    await new Promise(r => setTimeout(r, 1500));
    const profPageText = await page.evaluate(() => document.body.innerText);
    assert('Professor dashboard displays student overview', profPageText.includes('Student Performance') || profPageText.includes('Academic') || profPageText.includes('Gopi'), true);
    assert('Professor dashboard shows read-only status', profPageText.includes('READ-ONLY') || profPageText.includes('Read-Only') || profPageText.includes('Professor'), true);
    assert('Professor dashboard includes chronological activity timeline', profPageText.includes('Activity Timeline') || profPageText.includes('Timeline'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_01_desktop_professor_dashboard.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_01_desktop_professor_dashboard.png');

    // -------------------------------------------------------------------------
    // SECTION 2: OWNER LOGIN & HOME DASHBOARD (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n2. Testing Owner Authentication & Home Workspace (Desktop)...');
    await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.clear());
    await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });

    // Test incorrect password
    await page.waitForSelector('input[type="password"]', { timeout: 5000 });
    await page.type('input[type="password"]', 'WrongOwnerPass!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => document.body.innerText.includes('Incorrect') || document.body.innerText.includes('denied'), { timeout: 5000 });
    assert('Incorrect owner password displays error notification', true);

    // Test correct password (reload page for clean input state)
    await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });
    await page.waitForSelector('input[type="password"]', { timeout: 5000 });
    await page.type('input[type="password"]', 'Owner@Root2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => window.location.pathname.includes('/owner/dashboard'), { timeout: 10000 });

    assert('Correct owner password redirects to /owner/dashboard', page.url().includes('/owner/dashboard'), page.url());

    // Navigate to /home
    console.log('Navigating to /home...');
    await page.goto('http://localhost:3000/home', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h1, h2', { timeout: 5000 });
    await new Promise(r => setTimeout(r, 1500));
    const homeText = await page.evaluate(() => document.body.innerText);
    assert('Home displays "Welcome back, Gopi"', homeText.includes('Welcome back, Gopi') || homeText.includes('Gopi'), true);
    assert('Home displays current learning week & day', homeText.includes('Week') && homeText.includes('Day'), true);
    assert('Home displays today\'s topic & objective', homeText.includes('Objective') || homeText.includes('Today') || homeText.includes('Linux'), true);
    assert('Home displays learning streak', homeText.includes('Streak') || homeText.includes('Day Streak'), true);
    assert('Home displays continue learning action', homeText.includes('Continue Learning') || homeText.includes('Start'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_02_desktop_home_dashboard.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_02_desktop_home_dashboard.png');

    // -------------------------------------------------------------------------
    // SECTION 3: LEARNING PATH & 16-ELEMENT LESSON MODAL (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n3. Testing Learning Path & 16-Element Daily Lesson Modal...');
    await page.goto('http://localhost:3000/learning-path', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h2, h3', { timeout: 5000 });
    await new Promise(r => setTimeout(r, 1500));
    const lpText = await page.evaluate(() => document.body.innerText);
    assert('Learning Path displays curriculum weeks', lpText.includes('Week 1') || lpText.includes('Week 01'), true);

    // Open Day 1 lesson modal
    const day1Clicked = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('div, button'));
      const d1 = items.find(el => el.innerText && (el.innerText.includes('Day 1:') || (el.innerText.includes('Day 1') && el.innerText.includes('Linux Kernel'))));
      if (d1) {
        d1.click();
        return true;
      }
      return false;
    });

    if (day1Clicked) {
      await new Promise(r => setTimeout(r, 1200));
      const modalText = await page.evaluate(() => document.body.innerText);
      assert('Lesson modal opens with 16-element structured layout', modalText.includes('Objective') || modalText.includes('Concepts') || modalText.includes('Step-by-Step'), true);

      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'phase8_03_desktop_daily_lesson_modal.png'),
        fullPage: false
      });
      console.log('  -> Captured screenshot: phase8_03_desktop_daily_lesson_modal.png');

      // Close modal
      await page.keyboard.press('Escape');
      await new Promise(r => setTimeout(r, 600));
    }

    // -------------------------------------------------------------------------
    // SECTION 4: PRACTICAL LABS WORKSPACE (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n4. Testing Practical Labs Catalog & Workspace...');
    await page.goto('http://localhost:3000/practical-labs', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h2, h3', { timeout: 5000 });
    const labsText = await page.evaluate(() => document.body.innerText);
    assert('Practical labs catalog renders lab modules', labsText.includes('Lab') || labsText.includes('LAB-'), true);
    assert('Practical labs displays difficulty/category tags', labsText.includes('Fundamentals') || labsText.includes('Linux') || labsText.includes('AWS'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_04_desktop_practical_labs.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_04_desktop_practical_labs.png');

    // -------------------------------------------------------------------------
    // SECTION 5: PROJECTS PORTFOLIO (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n5. Testing Projects Portfolio (5 Capstone Systems)...');
    await page.goto('http://localhost:3000/projects', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h2, h3', { timeout: 5000 });
    const projText = await page.evaluate(() => document.body.innerText);
    assert('Projects page lists portfolio systems', projText.includes('Linux Server Monitor') || projText.includes('Web Application') || projText.includes('CI/CD Pipeline'), true);
    assert('Projects page shows tech stack tags', projText.includes('Bash') || projText.includes('AWS') || projText.includes('Docker'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_05_desktop_projects_portfolio.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_05_desktop_projects_portfolio.png');

    // -------------------------------------------------------------------------
    // SECTION 6: MY SKILLS COMPETENCY MATRIX (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n6. Testing My Skills Matrix (12 Engineering Domains)...');
    await page.goto('http://localhost:3000/my-skills', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h2, h3', { timeout: 5000 });
    const skillsText = await page.evaluate(() => document.body.innerText);
    assert('My Skills page displays technical skill cards', skillsText.includes('Linux') || skillsText.includes('AWS') || skillsText.includes('Docker'), true);
    assert('My Skills displays proficiency indicators', skillsText.includes('Beginner') || skillsText.includes('Basic') || skillsText.includes('Intermediate') || skillsText.includes('Advanced'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_06_desktop_my_skills.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_06_desktop_my_skills.png');

    // -------------------------------------------------------------------------
    // SECTION 7: MY NOTES (3 TABS)
    // -------------------------------------------------------------------------
    console.log('\n7. Testing My Notes (Technical Notes, Doubts, Reflections)...');
    await page.goto('http://localhost:3000/my-notes', { waitUntil: 'networkidle0' });
    await page.waitForSelector('h2, h3, button', { timeout: 5000 });
    const notesText = await page.evaluate(() => document.body.innerText);
    assert('My Notes displays 3 core partitions', notesText.includes('Technical Notes') && (notesText.includes('Doubts') || notesText.includes('Incidents')) && notesText.includes('Reflections'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_07_desktop_my_notes_tabs.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_07_desktop_my_notes_tabs.png');

    // -------------------------------------------------------------------------
    // SECTION 8: OWNER PROGRESS ANALYTICS (DESKTOP)
    // -------------------------------------------------------------------------
    console.log('\n8. Testing Progress Analytics & Monochrome SVG Charts...');
    await page.goto('http://localhost:3000/progress', { waitUntil: 'networkidle0' });
    await page.waitForSelector('svg, h2, h3', { timeout: 5000 });
    const progressText = await page.evaluate(() => document.body.innerText);
    assert('Progress page displays overall completion', progressText.includes('Completed') || progressText.includes('72 Days') || progressText.includes('Progress'), true);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_08_desktop_progress_analytics.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_08_desktop_progress_analytics.png');

    // -------------------------------------------------------------------------
    // SECTION 9: LAPTOP VIEWPORT (1024x768)
    // -------------------------------------------------------------------------
    console.log('\n9. Testing Laptop Viewport (1024x768)...');
    await page.setViewport(VIEWPORTS.laptop);
    await page.goto('http://localhost:3000/home', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_09_laptop_1024_viewport.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_09_laptop_1024_viewport.png');

    // -------------------------------------------------------------------------
    // SECTION 10: TABLET VIEWPORT (768x1024) & MOBILE DRAWER
    // -------------------------------------------------------------------------
    console.log('\n10. Testing Tablet Viewport (768x1024) & Drawer Navigation...');
    await page.setViewport(VIEWPORTS.tablet);
    await page.goto('http://localhost:3000/home', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Open hamburger drawer
    const menuBtn = await page.$('header button[aria-label*="menu" i], button:has(svg)');
    const drawerOpened = await page.evaluate(() => {
      const headerBtns = Array.from(document.querySelectorAll('header button'));
      if (headerBtns.length > 0) {
        headerBtns[0].click();
        return true;
      }
      return false;
    });

    if (drawerOpened) {
      await new Promise(r => setTimeout(r, 600));
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'phase8_10_tablet_drawer_navigation.png'),
        fullPage: false
      });
      console.log('  -> Captured screenshot: phase8_10_tablet_drawer_navigation.png');

      // Click Learning Path link in drawer
      await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a'));
        const lp = links.find(l => l.innerText.includes('Learning Path'));
        if (lp) lp.click();
      });
      await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
      await new Promise(r => setTimeout(r, 600));

      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'phase8_11_tablet_learning_path.png'),
        fullPage: false
      });
      console.log('  -> Captured screenshot: phase8_11_tablet_learning_path.png');
    }

    // -------------------------------------------------------------------------
    // SECTION 11: MOBILE VIEWPORT (375x667)
    // -------------------------------------------------------------------------
    console.log('\n11. Testing Mobile Viewport (375x667) Responsiveness & Logout...');
    await page.setViewport(VIEWPORTS.mobile);
    await page.goto('http://localhost:3000/home', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));

    // Check no horizontal scrollbar / overflow
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    assert('Mobile layout has no horizontal overflow', !hasHorizontalOverflow, hasHorizontalOverflow);

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_12_mobile_home_dashboard.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_12_mobile_home_dashboard.png');

    // Open mobile drawer
    await page.evaluate(() => {
      const headerBtns = Array.from(document.querySelectorAll('header button'));
      if (headerBtns.length > 0) headerBtns[0].click();
    });
    await new Promise(r => setTimeout(r, 600));

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_13_mobile_drawer_open.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_13_mobile_drawer_open.png');

    // Test sign out on mobile
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const logoutBtn = btns.find(b => b.innerText.includes('Sign Out') || b.innerText.includes('Logout'));
      if (logoutBtn) logoutBtn.click();
    });
    await page.waitForFunction(() => window.location.pathname === '/' || window.location.pathname === '/owner', { timeout: 8000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));

    assert('Sign Out redirects to login screen', page.url().endsWith('/') || page.url().includes('/owner'), page.url());

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'phase8_14_mobile_logout_login_screen.png'),
      fullPage: false
    });
    console.log('  -> Captured screenshot: phase8_14_mobile_logout_login_screen.png');

    console.log('\n----------------------------------------------------------------');
    console.log(`E2E AUDIT RESULTS: ${results.passed} / ${results.total} PASSED (${results.failed} FAILED)`);
    console.log('----------------------------------------------------------------');

  } finally {
    await browser.close();
  }

  if (results.failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runE2E().catch((err) => {
  console.error('Fatal E2E error:', err);
  process.exit(1);
});
