import { expect, test, type Page } from '@playwright/test';

test('تبويب الجدول النهائي يظهر افتراضيًا بملف الجدول الرسمي', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');

  await expect(page.getByRole('tab', { name: 'الجدول النهائي' })).toHaveAttribute('aria-selected', 'true');
  const link = page.getByRole('link', { name: /فتح/ });
  const res = await page.request.get(new URL((await link.getAttribute('href'))!, page.url()).toString());
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toBe('image/png');

  expect(errors).toEqual([]);
});

const openCourses = async (page: Page) => {
  await page.clock.setFixedTime(new Date('2026-12-20T12:00:00+03:00'));
  await page.goto('./');
  await page.getByRole('tab', { name: 'المواد العلمية' }).click();
};

test('المواد الثمان مرتبة حسب أقرب اختبار، وصفحة المادة تعرض ملفاتها بأزرار فتح/مشاركة/تحميل', async ({ page }) => {
  await openCourses(page);
  const subjects = page.locator('.course-subject');
  await expect(subjects).toHaveCount(8);
  await expect(subjects.first()).toContainText('الجدوى الاقتصادية');
  await expect(subjects.first()).toContainText('اختبارها اليوم');
  await expect(subjects.last()).toContainText('مشروع تطبيقي');

  await subjects.first().click();
  await expect(page.locator('.course-file')).toHaveCount(12);
  const first = page.locator('.course-file').first();
  await expect(first).toContainText('الوحدة الأولى');
  await expect(first.getByRole('link', { name: /فتح/ })).toHaveAttribute('target', '_blank');
  await expect(first.getByRole('button', { name: /مشاركة/ })).toBeVisible();
  await expect(first.getByRole('link', { name: /تحميل/ })).toHaveAttribute('download', 'الوحدة الأولى.pdf');

  await page.goBack();
  await expect(subjects).toHaveCount(8);
});

test('كل رابط ملف في كل مادة يعمل، والعدد الكلي 78', async ({ page }) => {
  await openCourses(page);
  let total = 0;
  for (const id of ['e-pm', 'feasibility', 'finance', 'supply', 'quality', 'risk', 'cost']) {
    await page.goto(`./#courses/${id}`);
    await expect(page.locator('.course-file').first()).toBeVisible();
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

test('المادة بلا محتوى تعرض إشارة واضحة بدل الاختفاء', async ({ page }) => {
  await page.goto('./#courses/capstone');
  await expect(page.getByText('لا يوجد محتوى بعد لهذه المادة.')).toBeVisible();
});
