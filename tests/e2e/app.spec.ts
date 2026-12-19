import { expect, test } from '@playwright/test';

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

test('تبويب المواد العلمية: كل المواد الثمان تظهر، وملفات مادة تُفتح مع أزرار فتح/مشاركة/تحميل', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: 'المواد العلمية' }).click();
  await expect(page.getByRole('tab', { name: 'المواد العلمية' })).toHaveAttribute('aria-selected', 'true');

  const subjects = page.locator('.course-subject');
  await expect(subjects).toHaveCount(8);
  await expect(page.getByText('مشروع تطبيقي')).toBeVisible();

  await page.locator('.course-subject-head', { hasText: 'الجدوى الاقتصادية للمشاريع' }).click();
  const firstFile = page.locator('.course-file').first();
  await expect(firstFile.getByText('الوحدة الأولى')).toBeVisible();

  const openLink = firstFile.getByRole('link', { name: /فتح/ });
  await expect(openLink).toHaveAttribute('target', '_blank');
  await expect(openLink).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(firstFile.getByRole('button', { name: /مشاركة/ })).toBeVisible();
  await expect(firstFile.getByRole('link', { name: /تحميل/ })).toHaveAttribute('download', 'الوحدة الأولى.pdf');

  const href = await openLink.getAttribute('href');
  const res = await page.request.get(new URL(href!, page.url()).toString());
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toBe('application/pdf');
});

test('المادة بلا محتوى تعرض إشارة واضحة بدل الاختفاء', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('tab', { name: 'المواد العلمية' }).click();
  await page.locator('.course-subject-head', { hasText: 'مشروع تطبيقي' }).click();
  await expect(page.getByText('لا يوجد محتوى بعد لهذه المادة.')).toBeVisible();
});
