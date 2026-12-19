import { describe, expect, it } from 'vitest';
import { plural } from '../../src/lib/arabic';
import { formatFileSize } from '../../src/data/files';
import { examStatus, sortByExam } from '../../src/lib/exam';
import { matches } from '../../src/lib/search';
import { buildIcs } from '../../src/lib/ics';
import { SUBJECTS } from '../../src/constants';
import { ordinalOf } from '../../src/lib/ordinal';
import { COURSE_FILES } from '../../src/data/courses.generated';

describe('plural', () => {
  const FORMS = { one: 'ملف واحد', two: 'ملفان', few: 'ملفات', many: 'ملفًا' };
  it('يختار الصيغة الصحيحة حسب العدد', () => {
    expect(plural(1, FORMS)).toBe('ملف واحد');
    expect(plural(2, FORMS)).toBe('ملفان');
    expect(plural(5, FORMS)).toBe('5 ملفات');
    expect(plural(15, FORMS)).toBe('15 ملفًا');
  });
});

describe('formatFileSize', () => {
  it('كيلوبايت تحت 1024، وإلا ميجابايت بمنزلة عشرية', () => {
    expect(formatFileSize(850)).toBe('850 كيلوبايت');
    expect(formatFileSize(10153)).toBe('9.9 ميجابايت');
  });
});

describe('examStatus', () => {
  const exam = '2026-12-20T18:00:00+03:00';
  const at = (s: string) => examStatus(exam, Date.parse(s));
  it('يحسب الأيام بتقويم الرياض', () => {
    expect(at('2026-12-19T23:59:00+03:00').tone).toBe('soon');
    expect(at('2026-12-20T00:01:00+03:00').tone).toBe('now');
    expect(at('2026-12-20T18:44:00+03:00').tone).toBe('now');
    expect(at('2026-12-20T18:45:00+03:00').tone).toBe('done');
    expect(at('2026-12-18T10:00:00+03:00').label).toBe('اختبارها بعد يومين');
  });
  it('الأقرب أولًا، ثم المنتهية، ثم بلا اختبار', () => {
    const list = [{ exam: null }, { exam }, { exam: '2026-12-28T18:00:00+03:00' }, { exam: '2026-12-22T18:00:00+03:00' }];
    const sorted = sortByExam(list, Date.parse('2026-12-21T00:00:00+03:00'));
    expect(sorted.map((s) => s.exam?.slice(8, 10) ?? null)).toEqual(['22', '28', '20', null]);
  });
});

describe('matches', () => {
  it('يتجاهل الهمزات والتاء المربوطة و«ال» التعريف', () => {
    expect(matches('المحاضرة الأولى — إدارة المخاطر', 'محاضره اولي ادارة')).toBe(true);
    expect(matches('الأمن السيبراني', 'السيبرانى')).toBe(true);
    expect(matches('تمويل المشاريع', 'جدوى')).toBe(false);
  });
});

describe('ordinalOf', () => {
  it('كل ملفات الفهرس المرقمة تعطي رقمها', () => {
    expect(ordinalOf('الوحدة الأولى')).toBe('1');
    expect(ordinalOf('المحاضرة الثانية عشرة')).toBe('12');
    expect(ordinalOf('المحاضرة الحادية عشرة')).toBe('11');
    expect(ordinalOf('الأسبوعان العاشر والحادي عشر')).toBe('10–11');
    expect(ordinalOf('الأسبوعان الثاني عشر والثالث عشر')).toBe('12–13');
    expect(ordinalOf('المحاضرة الأخيرة')).toBeNull();
    const unnumbered = Object.values(COURSE_FILES)
      .flat()
      .filter((f) => !f.extra && ordinalOf(f.name) === null);
    expect(unnumbered.map((f) => f.name)).toEqual(['المحاضرة الأخيرة']);
  });
});

describe('buildIcs', () => {
  const ics = buildIcs(SUBJECTS.map((s) => ({ ...s })));
  it('سبعة أحداث بتوقيت UTC وتنبيه قبل ساعة', () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(7);
    expect(ics.match(/TRIGGER:-PT1H/g)).toHaveLength(7);
    expect(ics).toContain('DTSTART:20261220T150000Z\r\nDTEND:20261220T154500Z');
  });
  it('لا سطر يتجاوز 75 بايتًا، والنص العربي سليم بعد الطي', () => {
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics.replaceAll('\r\n ', '')).toContain('SUMMARY:اختبار الإدارة الإلكترونية للمشاريع');
  });
});
