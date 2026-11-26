// اختبار متصفح حقيقي: بيلف على الصفحات، يبعت رسالة تواصل، ويتأكد إن الكابتن يقدر يشوفها من صفحته.
// بيشتغل من غير PostgreSQL حقيقي (بيستخدم قاعدة متوافقة معه في الذاكرة عشان الاختبار).
// التشغيل: npm run e2e  (بيحتاج Google Chrome؛ لو مكانه مختلف: CHROME_PATH=/path/to/chrome npm run e2e)
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { newDb } from 'pg-mem';
import { openDb } from '../server/db.js';
import { makeApp } from '../server/app.js';

const out = process.env.SHOTS || '/tmp/shots';
mkdirSync(out, { recursive: true });
const mem = newDb();
const db = await openDb(new (mem.adapters.createPg().Pool)());
const srv = makeApp(db, { adminKey: 'e2e-admin-key' }).listen(3222);
await new Promise((r) => srv.once('listening', r));
const base = 'http://localhost:3222';

const hdr = await fetch(base + '/api/health').then((r) => r.headers);
assert.equal(hdr.get('x-frame-options'), 'DENY');
assert.ok(hdr.get('content-security-policy'));

// مكان كروم بيختلف من جهاز لجهاز: عدّله بمتغير CHROME_PATH لو لزم.
const chromePath = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: chromePath, args: ['--no-sandbox'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ar-EG' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const nav = page.locator('header.nav nav');
  // لقطات الصفحة الكاملة: ننزّل لآخر الصفحة الأول عشان الصور الـlazy تحمّل، وبعدين نستنى كل الصور تكمّل.
  const shot = async (p, name) => {
    await p.evaluate(async () => {
      await new Promise((done) => {
        let y = 0;
        const t = setInterval(() => {
          y += window.innerHeight;
          window.scrollTo(0, y);
          if (y >= document.body.scrollHeight) { clearInterval(t); done(); }
        }, 100);
      });
    });
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.complete || i.decode().catch(() => {}))));
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/` + name, fullPage: true });
  };

  await page.goto(base);
  await page.getByRole('heading', { name: /تدريب شخصي/ }).waitFor();
  await shot(page, 'home.png');

  await page.getByRole('link', { name: 'شوف التمارين' }).click();
  await page.getByRole('heading', { name: 'التمارين' }).waitFor();
  await page.getByRole('button', { name: 'رجل' }).click();
  await page.getByText('سكوات').first().waitFor();
  await shot(page, 'exercises.png');
  await page.getByRole('button', { name: 'الكل' }).click();

  await nav.getByRole('link', { name: 'نصائح وتغذية' }).click();
  await page.getByText('مش بديل عن استشارة طبية').waitFor();
  await shot(page, 'advice.png');

  await nav.getByRole('link', { name: 'الصور' }).click();
  await page.locator('.gallery img').first().waitFor();
  await shot(page, 'photos.png');

  await nav.getByRole('link', { name: 'عن الكابتن' }).click();
  await page.getByRole('heading', { name: 'الكابتن' }).waitFor();
  await shot(page, 'about.png');

  await nav.getByRole('link', { name: 'تواصل', exact: true }).click();
  await page.getByLabel('الاسم').fill('أحمد تجريبي');
  await page.getByLabel('رقم موبايل أو واتساب').fill('01000000000');
  await page.getByLabel('رسالتك').fill('عايز أستفسر عن المتابعة الأونلاين والأسعار');
  await page.getByRole('button', { name: 'ابعت الرسالة' }).click();
  await page.getByText('اتحفظت رسالتك').waitFor();
  await shot(page, 'contact-sent.png');

  // الرسالة اتحفظت فعلًا في قاعدة البيانات
  const row = (await db.query('SELECT * FROM messages ORDER BY id DESC LIMIT 1')).rows[0];
  assert.equal(row.name, 'أحمد تجريبي');
  assert.match(row.body, /المتابعة الأونلاين/);

  // صفحة الكابتن: دخول غلط مترفض، دخول صح يعرض الرسالة
  await page.goto(base + '/admin');
  await page.getByLabel('كلمة السر').fill('wrong');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.getByText('كلمة السر غلط').waitFor();
  await page.getByLabel('كلمة السر').fill('e2e-admin-key');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.getByText('أحمد تجريبي').waitFor();
  await page.getByText('عايز أستفسر عن المتابعة الأونلاين والأسعار').waitFor();
  await shot(page, 'admin.png');

  // موبايل
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' });
  const mp = await mob.newPage();
  await mp.goto(base);
  await mp.getByRole('heading', { name: /تدريب شخصي/ }).waitFor();
  await mp.getByRole('button', { name: 'القايمة' }).click();
  await mp.locator('header.nav nav').getByRole('link', { name: 'التمارين' }).click();
  await mp.getByText('بنش برس بالدمبل').first().waitFor();
  await shot(mp, 'mobile-exercises.png');
  await mob.close();

  assert.deepEqual(errors.filter((e) => !/status of (400|401)/.test(e)), []); // 400/401 فحص مقصود للمسارات السلبية
  console.log('E2E PASS');
} finally {
  await browser.close();
  srv.close();
  await db.end();
}
