import { formatFileSize, shareFile } from '../data/files';
import { FileDownIcon } from './Icons';
import { FileActionRow } from './FileActionRow';
import { useToast } from './Toasts';

/**
 * ملف جدول الاختبارات النهائية — يُضبط يدويًا هنا بعد وضع الملف في public/finals/.
 * null = لم يصل الجدول بعد؛ تظهر حالة فارغة واضحة بدلًا منه.
 */
const FINALS_FILE: { name: string; file: string; ext: string; sizeKB: number } | null = {
  name: 'جدول اختبارات نهاية الفصل الأول',
  file: 'جدول-الاختبارات-النهائية.png',
  ext: 'png',
  sizeKB: 268,
};

function finalsFileHref(file: string): string {
  return `${import.meta.env.BASE_URL}finals/${encodeURIComponent(file)}`;
}

/** تبويب «الجدول النهائي»: يعرض ملف جدول الاختبارات النهائية كما هو — بنفس نمط ملفات المواد العلمية تمامًا */
export function FinalsPanel() {
  const toast = useToast();

  if (!FINALS_FILE) {
    return (
      <div className="empty">
        <p className="empty-title">جدول الاختبارات النهائية غير متوفر بعد</p>
        <p className="muted">سيُضاف فور استلام الجدول الرسمي من الجامعة.</p>
      </div>
    );
  }

  const href = finalsFileHref(FINALS_FILE.file);

  return (
    <div className="courses-panel">
      <p className="muted small courses-intro">جدول الاختبارات النهائية الرسمي — بصيغته الأصلية كما وصل.</p>
      <div className="course-files" style={{ padding: 0 }}>
        <ul>
          <li className="course-file">
            <div className="course-file-info">
              <FileDownIcon className="course-file-icon" />
              <span className="course-file-name">{FINALS_FILE.name}</span>
              <span className="course-file-meta">
                {FINALS_FILE.ext.toUpperCase()} · {formatFileSize(FINALS_FILE.sizeKB)}
              </span>
            </div>
            <FileActionRow
              href={href}
              file={FINALS_FILE.file}
              name={FINALS_FILE.name}
              onShare={() =>
                void shareFile(href, FINALS_FILE.file, FINALS_FILE.ext, FINALS_FILE.name, (text, kind) =>
                  toast({ text, kind: kind ?? 'info' }),
                )
              }
            />
          </li>
        </ul>
      </div>
    </div>
  );
}
