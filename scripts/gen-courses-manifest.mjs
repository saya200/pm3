// يُولَّد منه src/data/courses.generated.ts من src/data/catalog.json + أحجام الملفات — لا تعدّل الناتج يدويًا.
//
// لإضافة ملف: أضف سطره في catalog.json (بترتيب ظهوره)، ثم:
//   node scripts/import-courses.mjs "<مجلد المواد المحلي>" && npm run courses:manifest
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SUBJECT_NAMES } from './subjects.mjs';

const catalog = JSON.parse(readFileSync('src/data/catalog.json', 'utf8'));
const manifest = {};
let total = 0;

for (const [id, folder] of Object.entries(SUBJECT_NAMES)) {
  const dir = join('public/courses', folder);
  let onDisk = [];
  try {
    onDisk = readdirSync(dir);
  } catch {
    /* مادة بلا مجلد */
  }
  manifest[id] = (catalog[id] ?? []).map(({ name, topic, src, extra }) => {
    const ext = src.toLowerCase().endsWith('.pptx') ? 'pptx' : 'pdf';
    const file = `${name}.${ext}`;
    const sizeKB = Math.max(1, Math.round(statSync(join(dir, file)).size / 1024));
    return { name, topic, file, ext, sizeKB, ...(extra && { extra }) };
  });
  const orphans = onDisk.filter((f) => !manifest[id].some((e) => e.file === f));
  if (orphans.length) throw new Error(`ملفات في ${dir} غير مذكورة في الفهرس: ${orphans.join('، ')}`);
  total += manifest[id].length;
}

const out = `// يُولَّد تلقائيًا عبر: npm run courses:manifest — لا تعدّله يدويًا.
// المصدر: src/data/catalog.json — راجع scripts/gen-courses-manifest.mjs
import type { CourseFile } from './courses';

export const COURSE_FILES: Record<string, CourseFile[]> = ${JSON.stringify(manifest, null, 2)};
`;
writeFileSync('src/data/courses.generated.ts', out);
console.log(`[courses] ${total} ملفًا: ${Object.entries(manifest).map(([k, v]) => `${k}=${v.length}`).join(' ')}`);
