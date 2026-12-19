// المعرّفات ثابتة — الأسماء يمكن تعديلها بحرية
export const SUBJECTS = [
  { id: 'e-pm', name: 'الإدارة الإلكترونية للمشاريع', short: 'الإدارة الإلكترونية' },
  { id: 'feasibility', name: 'الجدوى الاقتصادية للمشاريع', short: 'الجدوى الاقتصادية' },
  { id: 'finance', name: 'تمويل المشاريع', short: 'تمويل المشاريع' },
  { id: 'supply', name: 'إدارة الإمداد والتموين', short: 'الإمداد والتموين' },
  { id: 'quality', name: 'إدارة الجودة في المشاريع', short: 'إدارة الجودة' },
  { id: 'risk', name: 'إدارة المخاطر في المشاريع', short: 'إدارة المخاطر' },
  { id: 'cost', name: 'محاسبة التكاليف', short: 'محاسبة التكاليف' },
  { id: 'capstone', name: 'مشروع تطبيقي', short: 'مشروع تطبيقي' },
] as const;

export const SECTION_SLUG = __SECTION_SLUG__;
