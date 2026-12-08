// ============ Service Worker：離線支援（cache-first） ============
// 離線玩：所有遊戲資源（頁面／字庫／鼓勵音效）預先快取，斷網都可繼續玩。
//
// ★ 版本更新：改咗 index.html / words.js / assets 之後，將 VERSION +1，
//   新 SW 會用新 cache 名安裝，activate 時刪走舊 cache（見下方 activate）。
// ★ Capacitor／D1 bundle 預留：包 app 後字庫改由 D1 bundle 下發，
//   到時將 BUNDLE_KEY 改做 bundle 版本 key（例如 'd1-2026w50'），
//   bundle 更新時 bump BUNDLE_KEY 就會整個 cache 換代，策略唔使改。
const VERSION = 'v2';
const BUNDLE_KEY = 'web';                      // 預留 bundle 版本 key
const CACHE_NAME = `ccg-${BUNDLE_KEY}-${VERSION}`;

// 預先快取：玩遊戲必要嘅全部嘢（issue #4 要求：index.html、wordbank/words.js、assets/*.mp3）
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './wordbank/words.js',
  './game.js',
  './assets/encourage_50.mp3',
  './assets/encourage_70.mp3',
  './assets/encourage_90.mp3',
  './assets/encourage_100.mp3',
  './icons/icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())          // 新版即時接管（簡單 app，唔使等用戶關頁面）
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        // 刪走所有舊版 ccg-* cache（唔同名 = 舊版）
        keys.filter(k => k.startsWith('ccg-') && k !== CACHE_NAME)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  // 只處理同源 GET（音效／字庫／頁面）；其他照直去網絡
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // 導航請求：cache-first，offline 時後備用快取咗嘅 index.html（SPA 唔會白屏）
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then(cached => {
        const net = fetch(req).then(res => {
          // 順手更新導航快取（stale-while-revalidate 味道）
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