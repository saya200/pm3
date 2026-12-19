import { describe, expect, it } from 'vitest';
import { plural } from '../../src/lib/arabic';
import { formatFileSize } from '../../src/data/files';

describe('plural', () => {
  const FORMS = { one: 'ملف واحد', two: 'ملفان', few: 'ملفات', many: 'ملفًا' };
  it('يختار الصيغة الصحيحة حسب العدد', () => {
    expect(plural(1, FORMS)).toBe('ملف واحد');
    expect(plural(2, FORMS)).toBe('ملفان');
    expect(plural(5, FORMS)).toBe('5 ملفات');
    expect(plural(15, FORMS)).toBe('15 ملفًا');
  });
});

describe('formatFileSize', () => {
  it('كيلوبايت تحت 1024، وإلا ميجابايت بمنزلة عشرية', () => {
    expect(formatFileSize(850)).toBe('850 كيلوبايت');
    expect(formatFileSize(10153)).toBe('9.9 ميجابايت');
  });
});
