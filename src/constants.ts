// المعرّفات ثابتة — الأسماء يمكن تعديلها بحرية
// exam: بداية إتاحة الاختبار (توقيت الرياض) من الجدول الرسمي public/finals — المدة 45 دقيقة
export const SUBJECTS = [
  { id: 'e-pm', name: 'الإدارة الإلكترونية للمشاريع', exam: '2026-12-23T18:00:00+03:00' },
  { id: 'feasibility', name: 'الجدوى الاقتصادية للمشاريع', exam: '2026-12-20T18:00:00+03:00' },
  { id: 'finance', name: 'تمويل المشاريع', exam: '2026-12-21T18:00:00+03:00' },
  { id: 'supply', name: 'إدارة الإمداد والتموين', exam: '2026-12-22T18:00:00+03:00' },
  { id: 'quality', name: 'إدارة الجودة في المشاريع', exam: '2026-12-27T18:00:00+03:00' },
  { id: 'risk', name: 'إدارة المخاطر في المشاريع', exam: '2026-12-24T18:00:00+03:00' },
  { id: 'cost', name: 'محاسبة التكاليف', exam: '2026-12-28T18:00:00+03:00' },
  { id: 'capstone', name: 'مشروع تطبيقي', exam: null },
] as const;

export type Subject = (typeof SUBJECTS)[number];

export const SECTION_SLUG = __SECTION_SLUG__;
