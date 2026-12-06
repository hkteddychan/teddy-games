// ============ Service Worker：離線支援（cache-first） ============
// 淨係得 index.html 一個 app shell——預先快取，斷網都開到。
//
// ★ 版本更新：改咗 index.html 之後將 VERSION +1，新 SW 用新 cache 名安裝，
//   activate 時刪走舊 cache（見下方 activate）。
// ★ Capacitor／D1 bundle 預留：包 app 後將 BUNDLE_KEY 改做 bundle 版本 key
//   （例如 'd1-2026w50'），bundle 更新時 bump 就成個 cache 換代，策略唔使改。
const VERSION = 'v2';
const BUNDLE_KEY = 'web';                      // 預留 bundle 版本 key
const CACHE_NAME = `pmp-${BUNDLE_KEY}-${VERSION}`;

// 預先快取：app 必要嘅全部嘢
const PRECACHE = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './icons/icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())          // 新版即時接管
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        // 刪走所有舊版 pmp-* cache（唔同名 = 舊版）
        keys.filter(k => k.startsWith('pmp-') && k !== CACHE_NAME)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  // 只處理同源 GET；其他照直去網絡
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // 導航請求：cache-first，offline 時後備用快取咗嘅 index.html（斷網唔會白屏）
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then(cached => {
        const net = fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put('./index.html', copy));
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // 其餘資源：cache-first，未快取先上網並存入快取
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});

// 讓頁面可以叫 SW 立即交接（版本更新流程用）
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
