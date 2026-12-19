import { useState } from 'react';
import { CoursesPanel } from './components/CoursesPanel';
import { FinalsPanel } from './components/FinalsPanel';

type Tab = 'finals' | 'courses';

export default function App() {
  const [tab, setTab] = useState<Tab>('finals');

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
          onClick={() => setTab('finals')}
        >
          الجدول النهائي
        </button>
        <button
          role="tab"
          aria-selected={tab === 'courses'}
          className={tab === 'courses' ? 'on' : ''}
          onClick={() => setTab('courses')}
        >
          المواد العلمية
        </button>
      </nav>

      <main>{tab === 'finals' ? <FinalsPanel /> : <CoursesPanel />}</main>
    </div>
  );
}
