import { DownloadIcon, ExternalLinkIcon, ShareIcon } from './Icons';

/** صف الأزرار الثلاثة (فتح/مشاركة/تحميل) المستخدم لأي ملف ثابت — مقرر أو جدول اختبارات */
export function FileActionRow({
  href,
  file,
  name,
  onShare,
}: {
  href: string;
  file: string;
  name: string;
  onShare: () => void;
}) {
  return (
    <div className="course-file-actions">
      <a
        className="course-file-action"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`فتح ${name} في تبويب جديد`}
      >
        <ExternalLinkIcon size={14} />
        فتح
      </a>
      <button type="button" className="course-file-action" aria-label={`مشاركة ${name}`} onClick={onShare}>
        <ShareIcon size={14} />
        مشاركة
      </button>
      <a className="course-file-action" href={href} download={file} aria-label={`تحميل ${name}`}>
        <DownloadIcon size={14} />
        تحميل
      </a>
    </div>
  );
}
