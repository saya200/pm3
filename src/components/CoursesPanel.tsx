import { useState } from 'react';
import { SUBJECTS, type Subject } from '../constants';
import type { CourseFile } from '../data/courses';
import { COURSE_FILES } from '../data/courses.generated';
import { useNow } from '../hooks/useNow';
import { reviewKey, useReviewed } from '../hooks/useReviewed';
import { plural } from '../lib/arabic';
import { examStatus, sortByExam } from '../lib/exam';
import { matches } from '../lib/search';
import { BulkActions } from './BulkActions';
import { CalendarLinks } from './CalendarLinks';
import { CourseFileRow } from './CourseFileRow';
import { BackIcon, ChevronDown, SearchIcon } from './Icons';

const FILES_PLURAL = { one: 'ملف واحد', two: 'ملفان', few: 'ملفات', many: 'ملفًا' };
const RESULTS_PLURAL = { one: 'نتيجة واحدة', two: 'نتيجتان', few: 'نتائج', many: 'نتيجة' };

const filesOf = (id: string): CourseFile[] => COURSE_FILES[id] ?? [];

function useReviewedCount() {
  const reviewed = useReviewed();
  return (id: string) => filesOf(id).filter((f) => reviewed.has(reviewKey(id, f.file))).length;
}

function ExamChip({ exam, now }: { exam: string | null; now: number }) {
  if (!exam) return null;
  const { label, tone } = examStatus(exam, now);
  return <span className={`exam-chip exam-${tone}`}>{label}</span>;
}

function FileList({ subjectId, files }: { subjectId: string; files: CourseFile[] }) {
  return (
    <ul className="course-files">
      {files.map((f) => (
        <CourseFileRow key={f.file} subjectId={subjectId} f={f} />
      ))}
    </ul>
  );
}

function SubjectView({ subject, now }: { subject: Subject; now: number }) {
  const files = filesOf(subject.id);
  const main = files.filter((f) => !f.extra);
  const extra = files.filter((f) => f.extra);
  const done = useReviewedCount()(subject.id);
  const upcoming = subject.exam && examStatus(subject.exam, now).tone !== 'done';

  return (
    <section aria-labelledby="subject-title">
      <a className="back-link" href="#courses">
        <BackIcon size={16} />
        كل المواد
      </a>
      <div className="subject-title">
        <h2 id="subject-title" style={{ viewTransitionName: `subject-${subject.id}` }}>{subject.name}</h2>
        <div className="subject-meta">
          <ExamChip exam={subject.exam} now={now} />
          {files.length > 0 && <span>{plural(files.length, FILES_PLURAL)}</span>}
        </div>
      </div>
      {upcoming && (
        <CalendarLinks
          file={subject.id}
          label="أضف الاختبار للتقويم"
          exam={{ id: subject.id, name: subject.name, exam: subject.exam }}
        />
      )}
      {files.length > 0 && (
        <div className="review-progress">
          <span>
            راجعت {done} من {files.length}
          </span>
          <progress max={files.length} value={done} aria-label="تقدم المراجعة" />
        </div>
      )}
      {files.length === 0 && <p className="muted small">لا يوجد محتوى بعد لهذه المادة.</p>}
      {files.length > 1 && <BulkActions key={subject.id} subject={subject} files={files} />}
      <FileList subjectId={subject.id} files={main} />
      {extra.length > 0 && (
        <>
          <h3 className="group-title">ملاحق ومواضيع إضافية</h3>
          <FileList subjectId={subject.id} files={extra} />
        </>
      )}
    </section>
  );
}

function SearchResults({ query }: { query: string }) {
  const groups = SUBJECTS.map((s) => ({
    subject: s,
    files: filesOf(s.id).filter((f) => matches(`${s.name} ${f.name} ${f.topic}`, query)),
  })).filter((g) => g.files.length > 0);
  const total = groups.reduce((n, g) => n + g.files.length, 0);

  return (
    <div>
      <p className="muted small" role="status">
        {total === 0 ? 'لا توجد نتائج — جرّب كلمة أخرى.' : plural(total, RESULTS_PLURAL)}
      </p>
      {groups.map((g) => (
        <section key={g.subject.id}>
          <h3 className="group-title">{g.subject.name}</h3>
          <FileList subjectId={g.subject.id} files={g.files} />
        </section>
      ))}
    </div>
  );
}

/** تبويب «المواد العلمية»: المواد مرتبة حسب أقرب اختبار + بحث شامل، ولكل مادة صفحتها */
export function CoursesPanel({ subjectId }: { subjectId?: string }) {
  const [query, setQuery] = useState('');
  const now = useNow();
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const reviewedCount = useReviewedCount();

  if (subject) return <SubjectView subject={subject} now={now} />;

  return (
    <div>
      <div className="search">
        <SearchIcon size={17} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث: التعادل، المخاطر…"
          aria-label="بحث في ملفات المواد"
        />
      </div>
      {query.trim() ? (
        <SearchResults query={query} />
      ) : (
        <ul className="course-subjects">
          {sortByExam(SUBJECTS, now).map((s) => (
            <li key={s.id}>
              <a className="course-subject" href={`#courses/${s.id}`}>
                <span className="course-subject-name" style={{ viewTransitionName: `subject-${s.id}` }}>{s.name}</span>
                <span className="subject-meta">
                  <ExamChip exam={s.exam} now={now} />
                  <span>
                    {filesOf(s.id).length > 0 ? plural(filesOf(s.id).length, FILES_PLURAL) : 'لا يوجد محتوى بعد'}
                  </span>
                  {reviewedCount(s.id) > 0 && (
                    <span className="reviewed-count">
                      راجعت {reviewedCount(s.id)} من {filesOf(s.id).length}
                    </span>
                  )}
                </span>
                <ChevronDown size={16} className="go" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
