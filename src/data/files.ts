/** مساعدات عامة لعرض/مشاركة ملف ثابت (مقرر أو جدول اختبارات) — مستقلة عن أي خادم أو قاعدة بيانات */

/** حجم مقروء: "850 كيلوبايت" أو "9.9 ميجابايت" */
export function formatFileSize(sizeKB: number): string {
  if (sizeKB < 1024) return `${sizeKB} كيلوبايت`;
  return `${(sizeKB / 1024).toFixed(1)} ميجابايت`;
}

export const MIME: Record<string, string> = {
  pdf: 'application/pdf',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

/**
 * مشاركة ملف: يحاول مشاركة الملف نفسه (تنزيله كـBlob ثم كـFile)، وإلا رابطه فقط،
 * وإن لم يدعم المتصفح المشاركة إطلاقًا ينسخ الرابط للحافظة بدلًا من ذلك.
 * المستخدم إن ألغى نافذة المشاركة بنفسه (AbortError) لا نفعل شيئًا إضافيًا.
 */
export async function shareFile(
  href: string,
  fileName: string,
  ext: string,
  title: string,
  notify: (text: string, kind?: 'success' | 'error') => void,
): Promise<void> {
  const absoluteUrl = new URL(href, location.href).toString();
  const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };

  if (typeof nav.share === 'function') {
    let shareData: ShareData = { title, url: absoluteUrl };

    if (typeof nav.canShare === 'function') {
      try {
        const res = await fetch(href);
        if (res.ok) {
          const blob = await res.blob();
          const mime = MIME[ext.toLowerCase()] ?? 'application/octet-stream';
          const file = new File([blob], fileName, { type: mime });
          if (nav.canShare({ files: [file] })) shareData = { files: [file], title };
        }
      } catch {
        /* تعذّر تجهيز الملف نفسه — نشارك الرابط بدلًا منه */
      }
    }

    try {
      await nav.share(shareData);
      return;
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return; // ألغى المستخدم المشاركة بنفسه
      // خطأ غير متوقع: ننتقل لنسخ الرابط كحل أخير
    }
  }

  try {
    await navigator.clipboard.writeText(absoluteUrl);
    notify('تم نسخ الرابط', 'success');
  } catch {
    notify(absoluteUrl);
  }
}
