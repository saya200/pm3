import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { CoursesPanel } from './components/CoursesPanel';
import { FinalsViewer } from './components/FinalsViewer';
import { CalendarIcon } from './components/Icons';

/** اتجاه الانتقال: دخول صفحة مادة، أو رجوع منها، وإلا تلاشٍ (معاينة الجدول) */
function direction(from: string, to: string): 'forward' | 'back' | 'fade' {
  if (from === 'finals' || to === 'finals') return 'fade';
  return to.includes('/') ? 'forward' : 'back';
}

/** المسار من العنوان: #finals | #courses/<المادة> — يدعم زر الرجوع ومشاركة رابط مادة */
function useHash() {
  const [hash, setHash] = useState(() => location.hash.slice(1));
  useEffect(() => {
    let current = location.hash.slice(1);
    const onChange = () => {
      const next = location.hash.slice(1);
      document.documentElement.dataset.nav = direction(current, next);
      current = next;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // المتصفحات التي لا تدعم View Transitions تنتقل مباشرة
      if (still || !document.startViewTransition) setHash(next);
      else document.startViewTransition(() => flushSync(() => setHash(next)));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const finals = hash === 'finals';
  // الصفحة تحت المعاينة تبقى كما كانت
  const [page, setPage] = useState(() => (finals ? '' : hash));
  if (!finals && page !== hash) setPage(hash);
  const subjectId = page.split('/')[1];

  // قبل لقطة الانتقال الجديدة، وبلا قيمة مُرجعة (scrollTo يرجع Promise في المتصفحات الحديثة)
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const closeFinals = () => {
    location.hash = page || 'courses';
  };

  return (
    <div className="app">
      <header className="top">
        <a className="finals-button" href="#finals">
          <CalendarIcon size={22} />
          <span>الجدول النهائي</span>
        </a>
        <div className="brand">
          <div className="brand-text">
            <span className="brand-sub">دبلوم عالي إدارة المشاريع</span>
            <h1>الشعبة الثالثة</h1>
          </div>
          <div className="logo">
            <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="جامعة الحدود الشمالية" />
          </div>
        </div>
      </header>

      <main>
        <CoursesPanel subjectId={subjectId} />
      </main>

      {finals && <FinalsViewer onClose={closeFinals} />}
    </div>
  );
}
