import type { Exam } from '../lib/ics';
import { googleCalendarUrl } from '../lib/ics';
import { CalendarIcon } from './Icons';

/** file: "all" أو معرّف المادة؛ exam يضيف خيار تقويم Google للمادة الواحدة */
export function CalendarLinks({ file, label, exam }: { file: string; label: string; exam?: Exam }) {
  return (
    <div className="calendar-links">
      <a className="calendar-link" href={`${import.meta.env.BASE_URL}calendar/${file}.ics`}>
        <CalendarIcon size={15} />
        {label}
      </a>
      {exam && (
        <a className="calendar-link" href={googleCalendarUrl(exam)} target="_blank" rel="noopener noreferrer">
          تقويم Google
        </a>
      )}
    </div>
  );
}
