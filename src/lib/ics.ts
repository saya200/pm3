/** ملفات التقويم (.ics) لمواعيد الاختبارات — تُبنى وقت البناء من SUBJECTS (انظر vite.config.ts) */
export type Exam = { id: string; name: string; exam: string };

const EXAM_MINUTES = 45;
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
const title = (e: Exam) => `اختبار ${e.name}`;

/** سطور RFC 5545 لا تتجاوز 75 بايتًا؛ التتمة تبدأ بمسافة */
function fold(line: string): string {
  const bytes = new TextEncoder();
  let out = '';
  let size = 0;
  for (const ch of line) {
    const n = bytes.encode(ch).length;
    if (size + n > 75) {
      out += '\r\n ';
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
}

export function buildIcs(exams: Exam[]): string {
  const events = exams.flatMap((e) => {
    const start = Date.parse(e.exam);
    return [
      'BEGIN:VEVENT',
      `UID:final-1448-1-${e.id}@section3`,
      'DTSTAMP:20261220T000000Z',
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(start + EXAM_MINUTES * 60_000)}`,
      `SUMMARY:${title(e)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${title(e)} بعد ساعة`,
      'TRIGGER:-PT1H',
      'END:VALARM',
      'END:VEVENT',
    ];
  });
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//section3//finals//AR', ...events, 'END:VCALENDAR'];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** رابط إضافة حدث واحد في تقويم Google (يستخدم تنبيه المستخدم الافتراضي) */
export function googleCalendarUrl(e: Exam): string {
  const start = Date.parse(e.exam);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(e),
    dates: `${stamp(start)}/${stamp(start + EXAM_MINUTES * 60_000)}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
