const WORDS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];

function one(word: string): number | null {
  const teen = / عشرة?$/.test(word);
  const base = word.replace(/ عشرة?$/, '').replace(/ة$/, '');
  if (base === 'الأولى') return 1;
  if (base === 'الحادي') return 11;
  const n = WORDS.indexOf(base) + 1;
  return n ? n + (teen ? 10 : 0) : null;
}

/** رقم الملف من اسمه: «الوحدة الرابعة» ← "4"، «الأسبوعان الثامن والتاسع» ← "8–9"، وإلا null */
export function ordinalOf(name: string): string | null {
  const m = name.match(/^(?:الوحدة|المحاضرة|الأسبوع|الأسبوعان) (.+)$/);
  if (!m) return null;
  const nums = m[1].split(' و').map(one);
  return nums.includes(null) ? null : nums.join('–');
}
