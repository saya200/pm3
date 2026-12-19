import { useSyncExternalStore } from 'react';

/** علامات «راجعته» — على جهاز الطالب فقط (localStorage) */
const KEY = 'reviewed';
const listeners = new Set<() => void>();

function load(): ReadonlySet<string> {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

let current = load();

function emit(next: ReadonlySet<string>) {
  current = next;
  listeners.forEach((l) => l());
}

export const reviewKey = (subjectId: string, file: string) => `${subjectId}/${file}`;

export function toggleReviewed(key: string) {
  const next = new Set(load());
  if (!next.delete(key)) next.add(key);
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* التخزين غير متاح: تبقى العلامة حتى إغلاق الصفحة */
  }
  emit(next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // تزامن بين التبويبات المفتوحة
  const onStorage = (e: StorageEvent) => e.key === KEY && emit(load());
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const useReviewed = () => useSyncExternalStore(subscribe, () => current);
