import { useState } from 'react';
import type { Subject } from '../constants';
import { canShareFiles, fetchAll, zipFiles } from '../data/bulk';
import { formatFileSize, type CourseFile } from '../data/courses';
import { DownloadIcon, ShareIcon } from './Icons';
import { useToast } from './Toasts';

type State = { kind: 'idle' } | { kind: 'busy'; for: 'zip' | 'share'; done: number } | { kind: 'ready'; files: File[] };

/** «تنزيل الكل» (ملف ZIP واحد) و«مشاركة الكل» لمادة واحدة */
export function BulkActions({ subject, files }: { subject: Subject; files: CourseFile[] }) {
  const toast = useToast();
  const [state, setState] = useState<State>({ kind: 'idle' });
  const busy = state.kind === 'busy';
  const total = formatFileSize(files.reduce((n, f) => n + f.sizeKB, 0));
  const progress = busy ? `جارٍ التجهيز ${state.done} من ${files.length}…` : '';

  const prepare = async (purpose: 'zip' | 'share') => {
    setState({ kind: 'busy', for: purpose, done: 0 });
    return fetchAll(subject.id, files, (done) => setState({ kind: 'busy', for: purpose, done }));
  };
  const fail = () => {
    setState({ kind: 'idle' });
    toast({ text: 'تعذّر التنزيل — تحقق من الاتصال وحاول مرة أخرى', kind: 'error' });
  };

  const downloadAll = async () => {
    try {
      const blob = await zipFiles(await prepare('zip'));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${subject.name}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setState({ kind: 'idle' });
    } catch {
      fail();
    }
  };

  /** حين لا يقبل الجهاز الملفات نفسها: رابط صفحة المادة */
  const shareLink = async (why: string) => {
    const url = new URL(`#courses/${subject.id}`, location.href).toString();
    try {
      if (navigator.share) await navigator.share({ title: subject.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ text: `${why} — نُسخ رابط المادة`, kind: 'success' });
      }
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') toast({ text: url, kind: 'info' });
    }
  };

  const shareAll = async () => {
    if (state.kind === 'ready') {
      // ضغطة ثانية: المتصفح لا يسمح بفتح المشاركة إلا بعد ضغطة حديثة، والتنزيل يستغرق وقتًا
      try {
        await navigator.share({ files: state.files, title: subject.name });
        setState({ kind: 'idle' });
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
        setState({ kind: 'idle' });
        toast({ text: 'جهازك رفض مشاركة هذا العدد من الملفات — استخدم «تنزيل الكل»', kind: 'error' });
      }
      return;
    }
    if (!canShareFiles(files)) return shareLink('جهازك لا يشارك هذه الملفات دفعة واحدة');
    try {
      setState({ kind: 'ready', files: await prepare('share') });
    } catch {
      fail();
    }
  };

  return (
    <div className="bulk">
      <button type="button" className="bulk-button primary" disabled={busy} onClick={() => void downloadAll()}>
        <DownloadIcon size={16} />
        {busy && state.for === 'zip' ? (
          progress
        ) : (
          <span className="bulk-label">
            تنزيل الكل<small>{total}</small>
          </span>
        )}
      </button>
      <button type="button" className="bulk-button" disabled={busy} onClick={() => void shareAll()}>
        <ShareIcon size={16} />
        {busy && state.for === 'share' ? progress : state.kind === 'ready' ? 'جاهزة — اضغط للإرسال' : 'مشاركة الكل'}
      </button>
    </div>
  );
}
