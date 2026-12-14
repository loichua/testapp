/* Service worker: luôn thử lấy bản MỚI NHẤT từ mạng trước, chỉ dùng bản lưu sẵn khi mất mạng. */
const CACHE = 'kt-20261214-a';   // chỉ xoá các bản lưu CŨ của chính sw.js (kt-NGÀY-x); KHÔNG đụng kt-data-v1, kt-store-v1, kt-pgx-v3 của app
self.addEventListener('install', e => {
  self.skipWaiting();                                   // bản mới kích hoạt ngay, không chờ đóng hết tab
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^kt-\d{8}-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;              // GitHub API / raw không đi qua đây
  const key = u.origin + u.pathname;                      // bỏ phần ?_u=… để mỗi tệp chỉ có MỘT bản lưu (trước đây mỗi lần kiểm tra bản mới lại lưu thêm một bản)
  e.respondWith(
    fetch(r.url, { cache:'no-store' })
      .then(res => { if (res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)).catch(() => {}); } return res; })
      .catch(() => caches.match(key).then(m => m || caches.match('./index.html')))
  );
});
