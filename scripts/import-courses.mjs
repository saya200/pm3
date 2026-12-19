// ينسخ ملفات المواد من المجلد المحلي إلى public/courses بعد تنظيف بياناتها الوصفية، حسب src/data/catalog.json
//
//   node scripts/import-courses.mjs "C:/المسار/إلى/مجلد المواد"
//
// يتوقف بخطأ إن وُجد ملف بالمصدر غير مذكور في الفهرس، أو ملف «مكرر» (same) لم يعد مطابقًا.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import * as mupdf from 'mupdf';

const source = process.argv[2];
if (!source) throw new Error('مرّر مسار مجلد المواد المحلي');
const catalog = JSON.parse(readFileSync('src/data/catalog.json', 'utf8'));
const { SUBJECT_NAMES } = await import('./subjects.mjs');
const hash = (data) => createHash('sha256').update(data).digest('hex');

const openPdf = (buf) => mupdf.Document.openDocument(buf, 'application/pdf');

/** بصمة المحتوى المرئي (نص كل صفحة) — للتأكد أن التنظيف لم يغيّر شيئًا */
function fingerprint(buf, ext) {
  if (ext === '.pdf') {
    const doc = openPdf(buf);
    const pages = [];
    for (let i = 0; i < doc.countPages(); i++) pages.push(doc.loadPage(i).toStructuredText().asText());
    return hash(JSON.stringify(pages));
  }
  const zip = unzipSync(buf);
  const slides = Object.keys(zip).filter((k) => /^ppt\/slides\/slide\d+\.xml$/.test(k));
  return hash(slides.sort().map((k) => strFromU8(zip[k])).join(''));
}

function cleanPdf(buf) {
  // حفظة أولى توحّد جداول xref؛ بعض الملفات (تحديثات تراكمية) يتجاهل حذف Info قبلها
  const doc = openPdf(Buffer.from(openPdf(buf).saveToBuffer('garbage=compact').asUint8Array()));
  doc.getTrailer().delete('Info');
  for (let i = 1; i < doc.countObjects(); i++) {
    const obj = doc.newIndirect(i).resolve();
    if (!obj.isDictionary()) continue;
    obj.delete('Metadata');
    obj.delete('PieceInfo');
    const type = obj.get('Type');
    const subtype = obj.get('Subtype');
    // T في التعليقات التوضيحية هو اسم كاتبها (بعكس حقول النماذج Widget)
    if (type.isName() && type.asName() === 'Annot' && !(subtype.isName() && subtype.asName() === 'Widget'))
      obj.delete('T');
  }
  return Buffer.from(doc.saveToBuffer('garbage=compact,compress=yes').asUint8Array());
}

/** لا يوجد اسم مؤلف/عنوان في خصائص الملف (ملفات PPTX تُفحص وسومها الشخصية) */
function isClean(buf, ext) {
  if (ext === '.pdf') {
    const doc = openPdf(buf);
    return ['Author', 'Title', 'Subject', 'Keywords', 'Creator'].every((k) => !doc.getMetaData(`info:${k}`));
  }
  return !hasPersonalTags(buf);
}

const hasPersonalTags = (buf) => {
  const zip = unzipSync(buf);
  return Object.keys(zip)
    .filter((k) => /^docProps\/(core|app)\.xml$/.test(k))
    .some((k) => [...strFromU8(zip[k]).matchAll(PERSONAL_TAGS)].some((m) => !/>\s*<\//.test(m[0])));
};

const PERSONAL_TAGS = /<(dc:creator|cp:lastModifiedBy|dc:title|dc:subject|dc:description|cp:keywords|cp:category|Company|Manager)(\s[^>]*)?>[^<]*<\/\1>/g;

function cleanPptx(buf) {
  const zip = unzipSync(buf);
  for (const key of Object.keys(zip)) {
    if (/^docProps\/(core|app)\.xml$/.test(key))
      zip[key] = strToU8(strFromU8(zip[key]).replace(PERSONAL_TAGS, '<$1$2></$1>'));
    if (/^ppt\/(commentAuthors|authors)\.xml$/.test(key))
      zip[key] = strToU8(strFromU8(zip[key]).replace(/ (name|initials|userId|providerId)="[^"]*"/g, ' $1=""'));
  }
  return Buffer.from(zipSync(zip, { level: 6 }));
}

const read = (rel) => readFileSync(join(source, rel));
const used = new Set();
let written = 0;
let kept = 0;

for (const [id, entries] of Object.entries(catalog)) {
  const dir = join('public/courses', SUBJECT_NAMES[id]);
  if (entries.length) mkdirSync(dir, { recursive: true });
  for (const entry of entries) {
    const original = read(entry.src);
    used.add(entry.src);
    for (const twin of entry.same ?? []) {
      if (hash(read(twin)) !== hash(original)) throw new Error(`لم يعد مطابقًا: ${twin}`);
      used.add(twin);
    }
    const ext = extname(entry.src).toLowerCase();
    const target = join(dir, entry.name + ext);
    const want = fingerprint(original, ext);
    if (existsSync(target) && fingerprint(readFileSync(target), ext) === want && isClean(readFileSync(target), ext)) {
      kept++;
      continue;
    }
    const clean = ext === '.pdf' ? cleanPdf(original) : cleanPptx(original);
    if (fingerprint(clean, ext) !== want) throw new Error(`التنظيف غيّر المحتوى: ${entry.src}`);
    writeFileSync(target, clean);
    written++;
  }
}

const all = readdirSync(source, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => join(e.parentPath, e.name).slice(join(source).length + 1).replaceAll('\\', '/'));
const missing = all.filter((f) => !used.has(f));
if (missing.length) throw new Error(`ملفات بالمصدر غير مذكورة في الفهرس:\n${missing.join('\n')}`);
console.log(`[import] المصدر ${all.length} ملفًا — كُتب ${written}، أُبقي ${kept}، مكررات مستبعدة ${all.length - written - kept}`);
