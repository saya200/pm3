import { SUBJECTS } from '../constants';
import { shareFile } from './files';

export interface CourseFile {
  /** اسم العرض بصيغة المادة: «الوحدة الرابعة»، «المحاضرة الأولى»… */
  name: string;
  /** عنوان الموضوع (من الملف نفسه) */
  topic: string;
  /** اسم الملف الفعلي داخل public/courses/<المادة>/ */
  file: string;
  ext: 'pdf' | 'pptx';
  sizeKB: number;
  /** ملحق أو موضوع خارج التسلسل */
  extra?: boolean;
}

export { formatFileSize } from './files';

/** رابط الملف تحت مسار الموقع الحالي (يعمل بأي مسار GitHub Pages ومع أي رابط عشوائي) */
export function courseFileHref(subjectId: string, file: string): string {
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const folder = subject ? subject.name : subjectId;
  return `${import.meta.env.BASE_URL}courses/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`;
}

export function shareCourseFile(
  subjectId: string,
  f: CourseFile,
  notify: (text: string, kind?: 'success' | 'error') => void,
): Promise<void> {
  return shareFile(courseFileHref(subjectId, f.file), f.file, f.ext, `${f.name} — ${f.topic}`, notify);
}
