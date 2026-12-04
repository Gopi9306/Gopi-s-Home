const puppeteer = require('puppeteer');
const os = require('os');
const path = require('path');

const BASE_URL = 'http://localhost:3001';
const VIEWPORTS = [
  { name: '320px (Portrait)', width: 320, height: 568 },
  { name: '360px (Portrait)', width: 360, height: 740 },
  { name: '375px (Portrait)', width: 375, height: 667 },
  { name: '390px (Portrait)', width: 390, height: 844 },
  { name: '414px (Portrait)', width: 414, height: 896 },
  { name: '430px (Portrait)', width: 430, height: 932 },
  { name: '480px (Portrait)', width: 480, height: 800 },
  { name: '667x375 (Landscape)', width: 667, height: 375 },
  { name: '844x390 (Landscape)', width: 844, height: 390 },
  { name: '768px (Tablet)', width: 768, height: 1024 },
  { name: '1024px (Laptop)', width: 1024, height: 768 },
  { name: '1280px (Desktop)', width: 1280, height: 800 },
  { name: '1440px (Desktop)', width: 1440, height: 900 },
];

async function run() {
  const userDataDir = path.join(os.tmpdir(), 'pupp_phase8_' + Date.now());
  const browser = await puppeteer.launch({
    headless: 'new',
    userDataDir,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  let passed = 0;
  let failed = 0;

  function check(label, cond, detail) {
    if (cond) {
      console.log(`[PASS] ${label}`);
      passed++;
    } else {
      console.error(`[FAIL] ${label}${detail ? ' -> ' + detail : ''}`);
      failed++;
    }
  }

  try {
    // 1. Owner Login (/owner)
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/owner`, { waitUntil: 'networkidle0' });
    await page.type('input[type="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[role="alert"]');
    const errText = await page.$eval('[role="alert"]', (el) => el.textContent);
    check('Owner invalid password rejected in UI', errText.includes('Incorrect'), errText);

    await page.$eval('input[type="password"]', (el) => { el.value = ''; });
    await page.type('input[type="password"]', 'gopi2306');
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
    ]);
    check('Owner login redirects to /owner/dashboard', page.url().includes('/owner/dashboard'), page.url());

    // 2. Test all 13 viewport configurations on /home + nav visibility
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
      const metrics = await page.evaluate(() => {
        window.scrollTo(0, 300);
        const docWidth = document.documentElement.scrollWidth;
        const winWidth = window.innerWidth;
        const bottomNav = document.querySelector('nav[aria-label="Mobile bottom navigation"]');
        const bottomNavStyle = bottomNav ? window.getComputedStyle(bottomNav) : null;
        const bottomNavRect = bottomNav ? bottomNav.getBoundingClientRect() : null;
        const sidebar = document.querySelector('aside');
        const sidebarStyle = sidebar ? window.getComputedStyle(sidebar) : null;
        return {
          overflowX: docWidth > winWidth,
          docWidth,
          winWidth,
          bottomNavVisible: bottomNavStyle && bottomNavStyle.display !== 'none' && bottomNavRect && bottomNavRect.height > 0,
          bottomNavFixedAtBottom: bottomNavRect ? Math.abs(bottomNavRect.bottom - window.innerHeight) <= 2 : false,
          sidebarVisible: sidebarStyle ? sidebarStyle.display !== 'none' : false,
        };
      });

      check(
        `Viewport ${vp.name}: zero horizontal overflow (${metrics.docWidth} <= ${metrics.winWidth})`,
        !metrics.overflowX,
        `scrollWidth=${metrics.docWidth}, innerWidth=${metrics.winWidth}`
      );

      if (vp.width < 1024) {
        check(
          `Viewport ${vp.name}: fixed mobile bottom nav visible at bottom`,
          metrics.bottomNavVisible && metrics.bottomNavFixedAtBottom,
          JSON.stringify(metrics)
        );
      } else {
        check(
          `Viewport ${vp.name}: desktop sidebar visible & mobile bottom nav hidden`,
          metrics.sidebarVisible && !metrics.bottomNavVisible,
          JSON.stringify(metrics)
        );
      }
    }

    // 3. Test More Drawer & Secondary Pages at 320px
    await page.setViewport({ width: 320, height: 568 });
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    await page.click('button[aria-label="More destinations"]');
    await new Promise((r) => setTimeout(r, 250));
    const moreExpanded = await page.$eval('button[aria-label="More destinations"]', (el) => el.getAttribute('aria-expanded'));
    check('Mobile More drawer opens at 320px', moreExpanded === 'true');
    await page.click('button[aria-label="Close more menu"]');

    // 4. Test Daily Lesson Modal & Phase Final Project Modal at 375px
    await page.setViewport({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/learning-path`, { waitUntil: 'networkidle0' });
    const lpOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    check('Learning Path zero overflow at 375px', !lpOverflow);

    // Open Day 01 lesson
    await page.goto(`${BASE_URL}/learning-path?day=1`, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 400));
    const hasGithubInputInDaily = await page.evaluate(() => document.body.innerText.includes('GitHub Repository URL'));
    check('Daily lesson has NO GitHub Repository URL field', !hasGithubInputInDaily);
    await page.click('button[aria-label="Close"]');

    // Open Final Phase Project Modal
    const clickedProjBtn = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent && b.textContent.includes('Open Final Project')
      );
      if (btn) { btn.click(); return true; }
      return false;
    });
    if (clickedProjBtn) {
      await new Promise((r) => setTimeout(r, 300));
      const modalVisible = await page.evaluate(() => document.body.innerText.includes('GitHub Submission Steps'));
      check('Phase Final Project modal opens with GitHub workflow', modalVisible);
      await page.click('button[aria-label="Close final project modal"]');
    } else {
      check('Phase Final Project button found on Learning Path', false);
    }

    // 5. Test Practical Labs, Projects, My Skills, Progress at 360px
    await page.setViewport({ width: 360, height: 740 });
    for (const route of ['/practical-labs', '/projects', '/my-skills', '/progress']) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle0' });
      const ov = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      check(`Route ${route} zero horizontal overflow at 360px`, !ov);
    }

    // 6. Logout and test Professor Login & Professor Dashboard at 375px and 1280px
    await page.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
    await page.click('button[aria-label="More destinations"]');
    await new Promise((r) => setTimeout(r, 250));
    await Promise.all([
      page.evaluate(() => {
        const btn = Array.from(document.querySelectorAll('button')).find((b) =>
          b.textContent && b.textContent.includes('Sign Out')
        );
        if (btn) btn.click();
      }),
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
    ]);

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' });
    await page.type('input[type="password"]', 'g2r2');
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
    ]);
    check('Professor login redirects to /professor/dashboard', page.url().includes('/professor/dashboard'), page.url());

    await page.setViewport({ width: 375, height: 667 });
    await new Promise((r) => setTimeout(r, 300));
    const profOv375 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    check('Professor dashboard zero overflow at 375px', !profOv375);

    await page.setViewport({ width: 1280, height: 800 });
    await new Promise((r) => setTimeout(r, 300));
    const profOv1280 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    check('Professor dashboard zero overflow at 1280px', !profOv1280);

    console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
