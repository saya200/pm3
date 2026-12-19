import { useEffect, useState } from 'react';
import { CoursesPanel } from './components/CoursesPanel';
import { FinalsPanel } from './components/FinalsPanel';

/** المسار من العنوان: #finals | #courses | #courses/<المادة> — يدعم زر الرجوع ومشاركة رابط مادة */
function useRoute() {
  const [hash, setHash] = useState(() => location.hash);
  useEffect(() => {
    const onChange = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const [tab, subjectId] = hash.slice(1).split('/');
  return { tab: tab === 'courses' ? 'courses' : 'finals', subjectId };
}

export default function App() {
  const { tab, subjectId } = useRoute();

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <div className="logo">
            <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="جامعة الحدود الشمالية" />
          </div>
          <div className="brand-text">
            <span className="brand-sub">دبلوم عالي إدارة المشاريع</span>
            <h1>الشعبة الثالثة</h1>
          </div>
        </div>
      </header>

      <nav className="main-tabs" role="tablist" aria-label="أقسام الصفحة">
        <button
          role="tab"
          aria-selected={tab === 'finals'}
          className={tab === 'finals' ? 'on' : ''}
          onClick={() => (location.hash = 'finals')}
        >
          الجدول النهائي
        </button>
        <button
          role="tab"
          aria-selected={tab === 'courses'}
          className={tab === 'courses' ? 'on' : ''}
          onClick={() => (location.hash = 'courses')}
        >
          المواد العلمية
        </button>
      </nav>

      <main>{tab === 'finals' ? <FinalsPanel /> : <CoursesPanel subjectId={subjectId} />}</main>
    </div>
  );
}
