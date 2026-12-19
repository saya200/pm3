/* Service Worker: كاش بسيط لواجهة الموقع (تثبيت PWA + فتح بدون اتصال بعد أول زيارة) */
const CACHE = 'shell-v1';
const SCOPE = self.registration.scope;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// الشبكة أولًا، والكاش كاحتياط عند انقطاع الاتصال (لملفات الموقع نفسه فقط)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  event.respondWith(
    (async () => {
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => {});
        }
        return res;
      } catch (err) {
        const cached = (await caches.match(req)) || (req.mode === 'navigate' ? await caches.match(SCOPE) : undefined);
        if (cached) return cached;
        throw err;
      }
    })(),
  );
});
