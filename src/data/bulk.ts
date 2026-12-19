import { courseFileHref, type CourseFile } from './courses';
import { MIME } from './files';

/** اسم الملف داخل الحزمة: برقم تسلسلي ليحفظ الترتيب، ثم الاسم والموضوع */
export function bundleName(f: CourseFile, index: number): string {
  const clean = `${f.name} - ${f.topic}`.replace(/[\\/:*?"<>|]/g, '-');
  return `${String(index + 1).padStart(2, '0')} ${clean}.${f.ext}`;
}

/** ينزّل ملفات المادة واحدًا بعد الآخر مع إبلاغ التقدم */
export async function fetchAll(
  subjectId: string,
  files: CourseFile[],
  onProgress: (done: number) => void,
): Promise<File[]> {
  const out: File[] = [];
  for (const [i, f] of files.entries()) {
    const res = await fetch(courseFileHref(subjectId, f.file));
    if (!res.ok) throw new Error(`${res.status} ${f.file}`);
    out.push(new File([await res.blob()], bundleName(f, i), { type: MIME[f.ext] }));
    onProgress(i + 1);
  }
  return out;
}

/** حزمة ZIP بلا إعادة ضغط (ملفات PDF/PPTX مضغوطة أصلًا) */
export async function zipFiles(files: File[]): Promise<Blob> {
  const { zipSync } = await import('fflate');
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) entries[f.name] = new Uint8Array(await f.arrayBuffer());
  return new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: 'application/zip' });
}

/** هل يقبل الجهاز مشاركة هذه الأنواع وهذا العدد؟ يُفحص بملفات فارغة قبل تنزيل أي شيء */
export function canShareFiles(files: CourseFile[]): boolean {
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
  return navigator.canShare({
    files: files.map((f, i) => new File(['x'], bundleName(f, i), { type: MIME[f.ext] })),
  });
}
