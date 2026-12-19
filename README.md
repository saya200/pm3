# الشعبة الثالثة — المواد العلمية والجدول النهائي

موقع ثابت بخانتين فقط:
- **الجدول النهائي** — ملف واحد (صورة أو PDF) بجدول الاختبارات النهائية الرسمي، كما وصل من الجامعة بدون أي استخراج أو تحليل.
- **المواد العلمية** — ملفات المحاضرات (PDF/PPTX) للمواد الثمان.

كل ملف يُفتح/يُشارك/يُحمَّل بنفس ثلاثة الأزرار (فتح، مشاركة، تحميل).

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
# ضع الملفات داخل public/courses/<اسم المادة بالضبط كما في src/constants.ts>/
npm run courses:manifest   # يعيد بناء src/data/courses.generated.ts
git add public/courses src/data/courses.generated.ts
git commit -m "تحديث محتوى <المادة>"
git push
```
كل المواد الثمان تظهر دائمًا، حتى بلا محتوى (إشارة "لا يوجد محتوى بعد")، حتى يعرف الطالب أن المادة مُدرجة ولم تُنسَ.

**تسمية الملفات:** استخدم صيغة ترتيبية مثل "الوحدة الأولى" أو "المحاضرة الأولى" أو "الأسبوع الأول" (كل مادة بمفرداتها الخاصة). المولّد (`scripts/gen-courses-manifest.mjs`) يتعرّف تلقائيًا على "الوحدة/المحاضرة/الأسبوع + ترتيب" ويرتّبها رقميًا (الأولى→العاشرة) بدل الترتيب الأبجدي.

### الجدول النهائي (`public/finals/`)
ملف واحد فقط. لإضافته أو تحديثه:
1. ضع الملف داخل `public/finals/`.
2. افتح `src/components/FinalsPanel.tsx` واملأ ثابت `FINALS_FILE` ببيانات الملف:
   ```ts
   const FINALS_FILE = { name: 'الجدول النهائي', file: 'الجدول-النهائي.pdf', ext: 'pdf', sizeKB: 450 };
   ```
3. `git add public/finals src/components/FinalsPanel.tsx && git commit -m "إضافة الجدول النهائي" && git push`

> قبل رفع أي ملف (محاضرة أو جدول)، تحقق من بيانات المستند الوصفية (خصائص الملف في Word/PowerPoint أو "Document Properties" في PDF) وامسح اسم المؤلف إن وُجد — المستودع عام، وهذه البيانات لا تظهر عند فتح الملف عاديًا لكنها مقروءة لمن يفحصه.

## الاختبارات
```bash
npm run lint && npm run typecheck
npm test              # اختبارات الوحدة (صيغ العربية، حجم الملفات)
npm run test:e2e      # تبويبان يعملان، كل المواد تظهر، أزرار فتح/مشاركة/تحميل صحيحة
```

## هيكل المشروع
```
src/
  App.tsx                     التبويبان + الهيدر
  components/CoursesPanel.tsx تبويب المواد العلمية
  components/FinalsPanel.tsx  تبويب الجدول النهائي
  components/FileActionRow.tsx زر فتح/مشاركة/تحميل المشترك
  data/courses.ts              مسارات ملفات المواد
  data/courses.generated.ts    قائمة الملفات (مولّدة تلقائيًا)
  data/files.ts                مشاركة/حجم الملف (عام، يُستخدم من المواد والجدول)
public/courses/                ملفات المحاضرات (PDF/PPTX) لكل مادة
public/finals/                 ملف الجدول النهائي
scripts/gen-courses-manifest.mjs  يبني courses.generated.ts من public/courses/
.github/workflows/              النشر، الاختبارات
```
