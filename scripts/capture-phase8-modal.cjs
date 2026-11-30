const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:3000/owner');
  await page.waitForSelector('input[type="password"]');
  await page.type('input[type="password"]', 'Owner@Root2026!');
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => window.location.pathname.includes('/owner/dashboard'));
  await page.goto('http://localhost:3000/learning-path');
  await page.waitForSelector('h2, h3');
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const btn = btns.find(b => b.innerText.includes('Open Day') || b.innerText.includes('Continue'));
    if (btn) btn.click();
    else {
      const d1 = Array.from(document.querySelectorAll('div')).find(el => el.innerText && el.innerText.includes('Linux Kernel'));
      if (d1) d1.click();
    }
  });
  await new Promise(r => setTimeout(r, 1500));
  const shotPath = path.join('C:\\Users\\GOPINATH\\.gemini\\antigravity\\brain\\eaeb6930-a431-4df4-852e-b02d1f4a5cd3', 'phase8_03_desktop_daily_lesson_modal.png');
  await page.screenshot({ path: shotPath, fullPage: false });
  await browser.close();
  console.log('Saved phase8_03_desktop_daily_lesson_modal.png');
})();
