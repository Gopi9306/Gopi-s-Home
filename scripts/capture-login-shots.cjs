const puppeteer = require('puppeteer');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3';
const BASE_URL = 'http://localhost:3000';

async function captureLoginScreenshots() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  // 1. Professor login screen
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_05_professor_login_screen.png') });

  // 2. Professor login error
  await page.type('input[type="password"]', 'WrongPass');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_06_professor_login_error.png') });

  // 3. Owner login screen
  await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_07_owner_login_screen.png') });

  // 4. Owner login error
  await page.type('input[type="password"]', 'WrongPass');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'phase2_08_owner_login_error.png') });

  await browser.close();
  console.log('✓ Captured 4 login state screenshots.');
}

captureLoginScreenshots();
