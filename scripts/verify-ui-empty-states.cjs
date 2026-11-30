const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = path.resolve('C:/Users/GOPINATH/.gemini/antigravity/brain/eaeb6930-a431-4df4-852e-b02d1f4a5cd3');

async function testUI() {
  console.log('[Puppeteer] Launching headless browser...');
  const os = require('os');
  const tempProfile = path.join(os.tmpdir(), 'puppeteer_test_' + Date.now());
  const browser = await puppeteer.launch({
    headless: 'new',
    userDataDir: tempProfile,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  console.log('[Puppeteer] 1. Navigating to Owner Login (/owner)...');
  await page.goto('http://localhost:3000/owner', { waitUntil: 'networkidle0' });
  await page.type('input[type="password"]', 'gopi_owner_secret_2026');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' });
  console.log('[Puppeteer] Logged in as Owner, current URL:', page.url());

  // 1. Home Dashboard
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_01_owner_home_dashboard.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_01_owner_home_dashboard.png');

  // 2. Learning Path Page
  await page.goto('http://localhost:3000/learning-path', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_02_learning_path_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_02_learning_path_empty_state.png');

  // 3. Practical Labs Page
  await page.goto('http://localhost:3000/practical-labs', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_03_practical_labs_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_03_practical_labs_empty_state.png');

  // 4. Projects Page
  await page.goto('http://localhost:3000/projects', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_04_projects_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_04_projects_empty_state.png');

  // 5. My Skills Page
  await page.goto('http://localhost:3000/my-skills', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_05_my_skills_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_05_my_skills_empty_state.png');

  // 6. My Notes Page
  await page.goto('http://localhost:3000/my-notes', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_06_my_notes_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_06_my_notes_empty_state.png');

  // 7. Progress Page
  await page.goto('http://localhost:3000/progress', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_07_progress_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_07_progress_empty_state.png');

  // 8. Professor Dashboard
  console.log('[Puppeteer] Logging in as Professor...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
  await page.type('input[type="password"]', 'prof_mentor_pass_2026');
  await page.click('button[type="submit"]');
  await page.waitForNavigation({ waitUntil: 'networkidle0' });
  console.log('[Puppeteer] Current URL:', page.url());
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'clean_08_professor_dashboard_empty_state.png'), fullPage: true });
  console.log('[Puppeteer] Captured clean_08_professor_dashboard_empty_state.png');

  await browser.close();
  console.log('[Puppeteer] All UI captures completed successfully!');
}

testUI().catch((err) => {
  console.error('[Puppeteer] Error:', err);
  process.exit(1);
});
