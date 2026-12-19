/** صيغ العدد العربية: [مفرد, مثنى, جمع (٣-١٠), تمييز (١١+)] */
export type PluralForms = { one: string; two: string; few: string; many: string };

export function plural(n: number, f: PluralForms): string {
  if (n === 1) return f.one;
  if (n === 2) return f.two;
  if (n >= 3 && n <= 10) return `${n} ${f.few}`;
  return `${n} ${f.many}`;
}
