import { courseFileHref, formatFileSize, shareCourseFile, type CourseFile } from '../data/courses';
import { reviewKey, toggleReviewed, useReviewed } from '../hooks/useReviewed';
import { ordinalOf } from '../lib/ordinal';
import { CheckIcon, DownloadIcon, ShareIcon } from './Icons';
import { useToast } from './Toasts';

/** سطر ملف مضغوط: الضغط على السطر يفتح الملف، وزرّان جانبيان للمشاركة والتحميل */
export function CourseFileRow({ subjectId, f }: { subjectId: string; f: CourseFile }) {
  const toast = useToast();
  const href = courseFileHref(subjectId, f.file);

  const num = ordinalOf(f.name);
  const key = reviewKey(subjectId, f.file);
  const done = useReviewed().has(key);

  return (
    <li className={done ? 'course-file reviewed' : 'course-file'}>
      <a
        className="course-file-open"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`فتح ${f.name}: ${f.topic} في تبويب جديد`}
      >
        <span className="course-file-num" aria-hidden="true">
          {num ?? (f.extra ? '+' : '★')}
        </span>
        <span className="course-file-name">{f.name}</span>
        <span className="course-file-topic">{f.topic}</span>
      </a>
      <div className="course-file-bar">
        <button
          type="button"
          className="review-toggle"
          aria-pressed={done}
          aria-label={`راجعته: ${f.name}`}
          onClick={() => toggleReviewed(key)}
        >
          <CheckIcon size={14} />
          راجعته
        </button>
        <span className="course-file-meta">
          {f.ext.toUpperCase()} · {formatFileSize(f.sizeKB)}
        </span>
      <button
        type="button"
        className="icon-action"
        aria-label={`مشاركة ${f.name}`}
        title="مشاركة"
        onClick={() => void shareCourseFile(subjectId, f, (text, kind) => toast({ text, kind: kind ?? 'info' }))}
      >
        <ShareIcon size={17} />
      </button>
      <a className="icon-action" href={href} download={f.file} aria-label={`تحميل ${f.name}`} title="تحميل">
        <DownloadIcon size={17} />
      </a>
      </div>
    </li>
  );
}
