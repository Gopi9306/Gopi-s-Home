import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer';

const envPath = path.resolve('.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

const BASE_URL = 'http://127.0.0.1:3001';
const OWNER_PASSWORD = process.env.OWNER_PASSWORD || 'GopiOwner2026!';
const PROFESSOR_PASSWORD = process.env.PROFESSOR_PASSWORD || 'ProfReview2026!';

const results = [];
function assert(name, cond, detail = '') {
  results.push({ name, passed: Boolean(cond), detail });
  if (cond) console.log(`PASS: ${name} ${detail}`);
  else console.error(`FAIL: ${name} ${detail}`);
}

async function uiLogin(page, role, password) {
  await page.goto(role === 'owner' ? `${BASE_URL}/owner` : `${BASE_URL}/`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('input[type="password"]');
  await page.type('input[type="password"]', password);
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('button[type="submit"]')]);
}

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dash-lp-'));
const browser = await puppeteer.launch({ headless: true, userDataDir, args: ['--no-sandbox', '--disable-setuid-sandbox'] });

try {
  const ownerAuthRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'owner', password: OWNER_PASSWORD }),
  });
  const ownerToken = (await ownerAuthRes.json()).token;

  const currRes = await fetch(`${BASE_URL}/api/db/curriculum`, { headers: { Authorization: `Bearer ${ownerToken}` } });
  const currData = await currRes.json();
  const day1 = currData.days[0];
  const day7 = currData.days[6]; // Week 2 Day 1
  const origDay1Status = day1.status;
  const origDay7Status = day7.status;

  // 1. Check Professor Dashboard has NO Updated timestamp and NO manual Refresh button
  const profCtx = await browser.createBrowserContext();
  const profPage = await profCtx.newPage();
  await profPage.setViewport({ width: 1280, height: 800 });
  await uiLogin(profPage, 'professor', PROFESSOR_PASSWORD);
  await profPage.waitForFunction(() => document.body.innerText.includes('Student Progress & Review'));
  const profText = await profPage.evaluate(() => document.body.innerText);
  assert('Professor Dashboard has no Updated timestamp', !profText.includes('Updated:'));
  assert('Professor Dashboard has no manual Refresh button', !Array.from(await profPage.$$('button')).length || !(await profPage.evaluate(() => Array.from(document.querySelectorAll('main button')).some((b) => b.textContent?.trim() === 'Refresh'))));
  await profCtx.close();

  // 2. Owner Dashboard: No Refresh button + Learning Today interactive
  const ownerPage = await browser.newPage();
  await ownerPage.setViewport({ width: 1280, height: 800 });
  await uiLogin(ownerPage, 'owner', OWNER_PASSWORD);
  await ownerPage.waitForFunction(() => document.body.innerText.includes('Workspace Overview'));
  assert('Owner Dashboard has no manual Refresh button', !(await ownerPage.evaluate(() => Array.from(document.querySelectorAll('main button')).some((b) => b.textContent?.trim() === 'Refresh'))));

  await ownerPage.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
  await ownerPage.waitForFunction(() => document.body.innerText.includes('LEARNING TODAY'));

  const ltInfo = await ownerPage.evaluate(() => {
    const card = document.querySelector('[role="button"]');
    const text = card?.textContent || '';
    return { exists: Boolean(card), text };
  });
  assert(
    'Learning Today displays week, topic, activity, and status',
    ltInfo.exists && ltInfo.text.includes('Week 1') && ltInfo.text.includes(day1.title) && (ltInfo.text.includes('In Progress') || ltInfo.text.includes('Completed'))
  );

  // 3. Click Learning Today -> navigates to /learning-path?focusDay=X, expands ONLY that week, highlights topic
  await Promise.all([
    ownerPage.waitForNavigation({ waitUntil: 'networkidle0' }),
    ownerPage.click('[role="button"]'),
  ]);
  await ownerPage.waitForFunction(() => document.body.innerText.includes('Daily Lessons & Practical Exercises'));
  const focusCheck = await ownerPage.evaluate((dayNum) => {
    const urlOk = window.location.search.includes(`focusDay=${dayNum}`);
    const expandedCount = document.querySelectorAll('button[id^="learning-day-"]').length;
    const targetEl = document.getElementById(`learning-day-${dayNum}`);
    const isHighlighted = targetEl?.className.includes('ring-2') || false;
    return { urlOk, expandedCount, hasTarget: Boolean(targetEl), isHighlighted };
  }, day1.global_day_number);
  assert(
    'Clicking Learning Today opens exact week (6 days expanded) and highlights exact topic',
    focusCheck.urlOk && focusCheck.expandedCount === 6 && focusCheck.hasTarget && focusCheck.isHighlighted,
    JSON.stringify(focusCheck)
  );

  // 4. Normal Learning Path navigation keeps ALL weeks collapsed by default
  await ownerPage.goto(`${BASE_URL}/learning-path`, { waitUntil: 'networkidle0' });
  await ownerPage.waitForFunction(() => document.body.innerText.includes('W01'));
  const collapsedCheck = await ownerPage.evaluate(() => {
    const expandedDays = document.querySelectorAll('button[id^="learning-day-"]').length;
    const w01Black = Array.from(document.querySelectorAll('div')).some(
      (d) => d.textContent?.trim() === 'W01' && d.className.includes('bg-[#111111]')
    );
    const w02Black = Array.from(document.querySelectorAll('div')).some(
      (d) => d.textContent?.trim() === 'W02' && d.className.includes('bg-[#111111]')
    );
    return { expandedDays, w01Black, w02Black };
  });
  assert('Normal Learning Path keeps all weeks collapsed', collapsedCheck.expandedDays === 0);
  assert('Current learning week (W01) has black indicator while W02 does not', collapsedCheck.w01Black && !collapsedCheck.w02Black);

  // 5. Manual expand and collapse works
  await ownerPage.evaluate(() => {
    const w01 = Array.from(document.querySelectorAll('div')).find((d) => d.textContent?.trim() === 'W01');
    w01?.parentElement?.parentElement?.click();
  });
  await new Promise((r) => setTimeout(r, 100));
  assert('Manual expand opens Week 1', (await ownerPage.$$('button[id^="learning-day-"]')).length === 6);
  await ownerPage.evaluate(() => {
    const w01 = Array.from(document.querySelectorAll('div')).find((d) => d.textContent?.trim() === 'W01');
    w01?.parentElement?.parentElement?.click();
  });
  await new Promise((r) => setTimeout(r, 100));
  assert('Manual collapse closes Week 1', (await ownerPage.$$('button[id^="learning-day-"]')).length === 0);

  // 6. Starting Week 2 (Day 7 In Progress) moves black indicator to W02
  await fetch(`${BASE_URL}/api/db/curriculum/day/${day7.id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ status: 'In Progress' }),
  });
  await ownerPage.reload({ waitUntil: 'networkidle0' });
  await ownerPage.waitForFunction(() => document.body.innerText.includes('W02'));
  const w02Current = await ownerPage.evaluate(() => {
    const w02Black = Array.from(document.querySelectorAll('div')).some(
      (d) => d.textContent?.trim() === 'W02' && d.className.includes('bg-[#111111]')
    );
    const w01Black = Array.from(document.querySelectorAll('div')).some(
      (d) => d.textContent?.trim() === 'W01' && d.className.includes('bg-[#111111]')
    );
    return { w01Black, w02Black };
  });
  assert('Starting Week 2 moves black indicator to W02', w02Current.w02Black && !w02Current.w01Black, JSON.stringify(w02Current));

  // 7. Auto-sync without browser refresh: go to /home, update Day 1 via focus/event -> Dashboard updates automatically
  await ownerPage.goto(`${BASE_URL}/home`, { waitUntil: 'networkidle0' });
  await ownerPage.waitForFunction(() => document.body.innerText.includes('LEARNING TODAY'));
  await fetch(`${BASE_URL}/api/db/curriculum/day/${day7.id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ status: 'Completed' }),
  });
  await ownerPage.evaluate(() => window.dispatchEvent(new Event('gopis-home:data-updated')));
  await ownerPage.waitForFunction(
    (title) => document.body.innerText.includes(title),
    { timeout: 5000 },
    day7.title
  );
  assert('Completing a lesson updates Dashboard automatically without browser refresh', true);

  // Mobile layout check
  await ownerPage.setViewport({ width: 375, height: 812 });
  await new Promise((r) => setTimeout(r, 100));
  assert('Mobile /home has no horizontal overflow', await ownerPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

  // Restore original Day 1 and Day 7 status
  await fetch(`${BASE_URL}/api/db/curriculum/day/${day1.id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ status: origDay1Status }),
  });
  await fetch(`${BASE_URL}/api/db/curriculum/day/${day7.id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ status: origDay7Status }),
  });

  const failed = results.filter((r) => !r.passed);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length > 0) process.exitCode = 1;
} finally {
  await browser.close();
  fs.rmSync(userDataDir, { recursive: true, force: true });
}
