import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';

test('لا خانات: المواد هي الصفحة، وأيقونة الجدول النهائي تعرض صورته كمعاينة', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');

  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.locator('.course-subject')).toHaveCount(7);

  await page.getByRole('link', { name: 'الجدول النهائي' }).click();
  const image = page.getByRole('dialog').getByRole('img');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'تكبير الصورة' }).click();
  await expect(page.getByRole('button', { name: 'تصغير الصورة' })).toBeVisible();

  await page.getByRole('button', { name: 'إغلاق' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // زر الرجوع وEsc يغلقان المعاينة ويبقى الطالب في صفحة المادة
  await page.goto('./#courses/risk');
  await page.getByRole('link', { name: 'الجدول النهائي' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'إدارة المخاطر في المشاريع' })).toBeVisible();
  expect(errors).toEqual([]);
});

const openCourses = async (page: Page) => {
  await page.clock.setFixedTime(new Date('2026-12-20T12:00:00+03:00'));
  await page.goto('./');
};

test('المواد السبع مرتبة حسب أقرب اختبار، وصفحة المادة تعرض ملفاتها بأزرار فتح/مشاركة/تحميل', async ({ page }) => {
  await openCourses(page);
  const subjects = page.locator('.course-subject');
  await expect(subjects).toHaveCount(7);
  await expect(subjects.first()).toContainText('الجدوى الاقتصادية');
  await expect(subjects.first()).toContainText('اختبارها اليوم');
  await expect(page.getByText('مشروع تطبيقي')).toHaveCount(0);

  await subjects.first().click();
  await expect(page.locator('.course-file')).toHaveCount(12);
  const first = page.locator('.course-file').first();
  await expect(first).toContainText('الوحدة الأولى');
  await expect(first.locator('.course-file-num')).toHaveText('1');
  await expect(first.getByRole('link', { name: /فتح/ })).toHaveAttribute('target', '_blank');
  await expect(first.getByRole('button', { name: /مشاركة/ })).toBeVisible();
  await expect(first.getByRole('link', { name: /تحميل/ })).toHaveAttribute('download', 'الوحدة الأولى.pdf');

  await page.goBack();
  await expect(subjects).toHaveCount(7);
});

test('كل رابط ملف في كل مادة يعمل، والعدد الكلي 78', async ({ page }) => {
  await openCourses(page);
  let total = 0;
  const counts = { 'e-pm': 8, feasibility: 12, finance: 11, supply: 11, quality: 14, risk: 13, cost: 9 };
  for (const [id, count] of Object.entries(counts)) {
    await page.goto(`./#courses/${id}`);
    await expect(page.locator('.course-file')).toHaveCount(count);
    for (const a of await page.locator('.course-file-open').all()) {
      const res = await page.request.head(new URL((await a.getAttribute('href'))!, page.url()).toString());
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).not.toContain('text/html'); // غير الموجود يرجع صفحة HTML
      total++;
    }
  }
  expect(total).toBe(78);
});

test('البحث يتجاهل الهمزات ويجمع النتائج حسب المادة', async ({ page }) => {
  await openCourses(page);
  await page.getByRole('searchbox').fill('امن سيبراني');
  await expect(page.locator('.course-file')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'الإدارة الإلكترونية للمشاريع' })).toBeVisible();
  await page.getByRole('searchbox').fill('zzz');
  await expect(page.getByText('لا توجد نتائج')).toBeVisible();
});

test('تنزيل الكل يعطي ملف ZIP فيه كل ملفات المادة بالترتيب', async ({ page }) => {
  await page.goto('./#courses/cost');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /تنزيل الكل/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('محاسبة التكاليف.zip');
  const entries = unzipSync(readFileSync(await download.path()));
  const names = Object.keys(entries);
  expect(names).toHaveLength(9);
  expect(names[0]).toMatch(/^01 الوحدة الأولى - .*\.pptx$/);
  const source = readFileSync('public/courses/محاسبة التكاليف/الوحدة الأولى.pptx');
  expect(Buffer.compare(Buffer.from(entries[names[0]]!), source)).toBe(0);
});

test('مشاركة الكل: يجهّز الملفات ثم يسلّمها للمشاركة بضغطة ثانية', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { shared: number };
    Object.assign(navigator, {
      canShare: () => true,
      share: async (d: ShareData) => void (w.shared = d.files?.length ?? 0),
    });
  });
  await page.goto('./#courses/supply');
  await page.getByRole('button', { name: 'مشاركة الكل' }).click();
  await page.getByRole('button', { name: 'جاهزة — اضغط للإرسال' }).click();
  expect(await page.evaluate(() => (window as unknown as { shared: number }).shared)).toBe(11);
});

test('مشاركة الكل على جهاز لا يقبل الملفات: يشارك رابط المادة', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { url: string };
    Object.assign(navigator, { canShare: () => false, share: async (d: ShareData) => void (w.url = d.url ?? '') });
  });
  await page.goto('./#courses/quality');
  await page.getByRole('button', { name: 'مشاركة الكل' }).click();
  expect(await page.evaluate(() => (window as unknown as { url: string }).url)).toContain('#courses/quality');
});
