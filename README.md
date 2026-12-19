# الشعبة الثالثة — المواد العلمية والجدول النهائي

موقع ثابت: المواد العلمية (PDF/PPTX) للمواد السبع، وأيقونة «الجدول النهائي» تعرض صورة جدول الاختبارات كمعاينة.

> ملاحظة: كانت هذه المنصة تحتوي سابقًا ميزة تنبيهات حية (واجبات/اختبارات/مناقشات) تعتمد على Firebase. حُذفت الميزة بالكامل من الكود — الموقع الآن ثابت بالكامل بدون أي خادم أو قاعدة بيانات. تاريخها لا يزال في commits سابقة إن احتجت الرجوع إليها لاحقًا.

## الـStack
React + TypeScript + Vite، مبني كموقع ثابت (PWA) على GitHub Pages. لا يوجد خادم ولا قاعدة بيانات ولا حسابات — فقط ملفات ثابتة.

## التشغيل محليًا
```bash
npm install
npm run dev     # http://127.0.0.1:5173/s/dev-section-local/
```

## النشر
- **Settings ← Pages ← Source: GitHub Actions**.
- **Settings ← Secrets and variables ← Actions**: أضف السر `SECTION_SLUG` (مسار الشعبة، أحرف إنجليزية صغيرة وأرقام، 10 خانات أو أكثر).
- كل دفع للفرع الافتراضي ينشر تلقائيًا على:
  **`https://<user>.github.io/<repo>/s/<SECTION_SLUG>/`**

الصفحة الرئيسية للمستودع على Pages (بدون المسار) تعرض فقط "الرابط غير مكتمل" ولا تكشف الرابط.

### تغيير رابط الشعبة
غيّر السر `SECTION_SLUG` في GitHub ثم أعد تشغيل النشر (تبويب Actions).

## إدارة الملفات

### المواد العلمية (`public/courses/<اسم المادة>/`)
```bash
# 1) أضف سطر الملف في src/data/catalog.json (بترتيب ظهوره): name, topic, src
node scripts/import-courses.mjs "<مجلد المواد المحلي>"   # ينظف الـ Metadata وينسخ
npm run courses:manifest                                  # يعيد بناء src/data/courses.generated.ts
```
مواعيد الاختبارات (ترتيب المواد وشاراتها) في `src/constants.ts`.

### الجدول النهائي (`public/finals/`)
صورة واحدة؛ لتحديثها استبدل الملف (أو غيّر اسمه في `src/components/FinalsViewer.tsx`). امسح بياناتها الوصفية قبل الرفع.

## الاختبارات
```bash
npm run lint && npm run typecheck
npm test              # اختبارات الوحدة (صيغ العربية، مواعيد الاختبارات، البحث)
npm run test:e2e      # المعاينة، ترتيب المواد، البحث، وكل روابط الملفات
```

## هيكل المشروع
```
src/
  App.tsx                     الهيدر وأيقونة الجدول
  components/CoursesPanel.tsx تبويب المواد العلمية
  components/FinalsPanel.tsx  تبويب الجدول النهائي
  data/courses.ts              مسارات ملفات المواد
  data/catalog.json            فهرس الملفات: الترتيب والعناوين ومصدر كل ملف
  data/courses.generated.ts    قائمة الملفات (مولّدة تلقائيًا)
  data/files.ts                مشاركة/حجم الملف (عام، يُستخدم من المواد والجدول)
public/courses/                ملفات المحاضرات (PDF/PPTX) لكل مادة
public/finals/                 ملف الجدول النهائي
scripts/gen-courses-manifest.mjs  يبني courses.generated.ts من public/courses/
.github/workflows/              النشر، الاختبارات
```
