/** توحيد الكتابة العربية للبحث: الهمزات والتاء المربوطة والألف المقصورة والتشكيل والأرقام الهندية */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
}

/** كل كلمة في الاستعلام يجب أن توجد في النص (بأي ترتيب)، مع تجاهل «ال» التعريف */
export function matches(text: string, query: string): boolean {
  const hay = normalize(text);
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w) || (w.startsWith('ال') && w.length > 3 && hay.includes(w.slice(2))));
}
