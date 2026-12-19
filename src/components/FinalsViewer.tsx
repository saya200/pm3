import { useEffect, useRef, useState } from 'react';
import { CalendarLinks } from './CalendarLinks';
import { CloseIcon } from './Icons';

/** ملف الجدول الرسمي داخل public/finals/ */
const FINALS_SRC = `${import.meta.env.BASE_URL}finals/${encodeURIComponent('جدول-الاختبارات-النهائية.png')}`;

/** معاينة صورة جدول الاختبارات النهائية فوق الصفحة؛ الضغط على الصورة يكبّرها */
export function FinalsViewer({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label="جدول الاختبارات النهائية"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="viewer-head">
        <h2>الجدول النهائي</h2>
        <button type="button" className="icon-action" aria-label="إغلاق" onClick={onClose}>
          <CloseIcon size={20} />
        </button>
      </div>
      <div className="viewer-body">
        <button
          type="button"
          className={zoom ? 'viewer-image zoomed' : 'viewer-image'}
          aria-label={zoom ? 'تصغير الصورة' : 'تكبير الصورة'}
          onClick={() => setZoom((z) => !z)}
        >
          <img src={FINALS_SRC} alt="جدول اختبارات نهاية الفصل الدراسي الأول — مواعيد المقررات السبعة" />
        </button>
      </div>
      <p className="muted small viewer-hint">اضغط على الصورة للتكبير</p>
      <CalendarLinks file="all" label="أضف كل الاختبارات للتقويم (تنبيه قبل ساعة)" />
    </dialog>
  );
}
