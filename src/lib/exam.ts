import { plural } from './arabic';

const DAY = 86_400_000;
const EXAM_MINUTES = 45;
const RIYADH_OFFSET = 3 * 3_600_000; // بلا توقيت صيفي

const riyadhDay = (ms: number) => Math.floor((ms + RIYADH_OFFSET) / DAY);
const DAYS = { one: 'يوم واحد', two: 'يومين', few: 'أيام', many: 'يومًا' };

export type ExamStatus = { label: string; tone: 'now' | 'soon' | 'later' | 'done' };

export function examStatus(exam: string, now: number): ExamStatus {
  const start = Date.parse(exam);
  if (now >= start + EXAM_MINUTES * 60_000) return { label: 'انتهى اختبارها', tone: 'done' };
  const days = riyadhDay(start) - riyadhDay(now);
  if (days <= 0) return { label: 'اختبارها اليوم 6:00 م', tone: 'now' };
  if (days === 1) return { label: 'اختبارها غدًا 6:00 م', tone: 'soon' };
  return { label: `اختبارها بعد ${plural(days, DAYS)}`, tone: 'later' };
}

/** الأقرب اختبارًا أولًا، ثم التي انتهى اختبارها، ثم التي بلا اختبار */
export function sortByExam<T extends { exam: string | null }>(list: readonly T[], now: number): T[] {
  const rank = (s: T) => (!s.exam ? 2 : examStatus(s.exam, now).tone === 'done' ? 1 : 0);
  return [...list].sort((a, b) => rank(a) - rank(b) || (a.exam ?? '').localeCompare(b.exam ?? ''));
}
