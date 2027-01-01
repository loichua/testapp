/* Service worker — mạng trước, bản lưu khi mất mạng hoặc mạng quá chậm.
 *  - Ưu tiên bản MỚI NHẤT từ mạng. Nếu sau NET_TIMEOUT mà mạng chưa trả lời và đã có bản lưu thì dùng bản lưu ngay
 *    (mạng vẫn chạy tiếp ở nền để cập nhật bản lưu cho lần sau); chưa có bản lưu thì đành chờ mạng.
 *  - Máy chủ đã trả lời nhưng trang tải nhỏ giọt (mạng yếu, không đứt): quá PAGE_TIMEOUT mà chưa tải TRỌN thì cũng
 *    dùng bản lưu theo đúng cách trên.
 *  - Hỏi lại máy chủ bằng cache:'no-cache' (ETag/Last-Modified): chưa đổi thì nhận 304, không tải lại cả tệp.
 *  - Mất mạng: chỉ lúc MỞ TRANG (navigate) mới trả index.html làm dự phòng; tệp con không có bản lưu thì báo lỗi thật.
 *  - Tên bản lưu do build.js sinh từ VERSION (kt-NGÀY-x). Chỉ xoá bản lưu CŨ của chính sw.js; KHÔNG đụng kt-data-v1,
 *    kt-store-v1, kt-pgx-v3 của app. Tệp này được dựng từ src/sw.js — đừng sửa trực tiếp trong dist/. */
const CACHE = 'kt-20261226-g'; // do build.js sinh từ VERSION: 2026.12.14e → kt-20261214-e
const NET_TIMEOUT = 4000; // ms chờ máy chủ bắt đầu trả lời trước khi chuyển sang bản lưu
const PAGE_TIMEOUT = 10000; // ms tối đa (tính từ lúc hỏi mạng) để tải TRỌN trang trước khi chuyển sang bản lưu
const PRECACHE = ['./', './index.html'];
const keyOf = (u) => u.origin + u.pathname; // bỏ ?_u=… để mỗi tệp chỉ có MỘT bản lưu

const precache = (c, p) => fetch(p, { cache: 'no-cache' }).then((r) => (r.ok ? c.put(p, r) : null));

self.addEventListener('install', (e) => {
  self.skipWaiting(); // bản mới kích hoạt ngay, không chờ đóng hết tab
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.all(PRECACHE.map((p) => precache(c, p))))
      .catch(() => {})
  ); // cài lúc mất mạng / thiếu tệp: bỏ qua, sẽ lưu dần khi người dùng mở trang
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => /^kt-\d{8}-/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function fromCache(key, isNav) {
  const c = await caches.open(CACHE);
  return (await c.match(key)) || (isNav ? await c.match('./index.html') : undefined);
}

// Kết quả của p, hoặc null nếu quá ms mà p chưa xong (p vẫn chạy tiếp). p lỗi trước hạn → ném lỗi như p.
function within(p, ms) {
  let deadline;
  const late = new Promise((res) => {
    deadline = setTimeout(() => res(null), ms);
  });
  return Promise.race([p, late]).finally(() => clearTimeout(deadline));
}

async function netFirst(e, r, u) {
  const key = keyOf(u),
    isNav = r.mode === 'navigate';
  const keep = (p) => {
    try {
      e.waitUntil(p);
    } catch (_) {
      /* bỏ qua: waitUntil chỉ ném lỗi khi sự kiện đã kết thúc, không còn gì để giữ */
    }
  }; // giữ SW sống tới khi mạng xong, kể cả sau khi đã trả bản lưu
  const net = fetch(r.url, { cache: 'no-cache' }).then((res) => {
    if (res.ok) {
      const cp = res.clone();
      keep(
        caches
          .open(CACHE)
          .then((c) => c.put(key, cp))
          .catch(() => {})
      );
    }
    return res;
  });
  // Lần kiểm tra bản mới có ?_u=… cố ý đòi bản thật từ mạng → không được thay bằng bản lưu khi mạng chậm.
  const patient = u.searchParams.has('_u');
  // Trang (navigate) phải tải TRỌN rồi mới đưa cho trình duyệt: mạng đứt giữa chừng thì lỗi rơi vào catch bên dưới
  // (dùng bản lưu), thay vì hiện một trang tải dở.
  const whole = async (res) => (isNav && res.status === 200 ? new Response(await res.blob(), res) : res);
  const page = net.then(whole); // trang đã tải trọn (tệp con: chính phản hồi của mạng)
  page.catch(() => {}); // lỗi được xử lý ở nơi await bên dưới
  try {
    if (!patient) {
      const start = Date.now();
      if (await within(net, NET_TIMEOUT)) {
        const done = await within(page, PAGE_TIMEOUT - (Date.now() - start));
        if (done) return done;
      }
      const hit = await fromCache(key, isNav);
      if (hit) {
        keep(page.catch(() => {}));
        return hit;
      } // mạng chậm + có bản lưu → dùng bản lưu, mạng cập nhật ở nền
    }
    return await page; // không có gì để dự phòng → chờ mạng
  } catch (_) {
    return (await fromCache(key, isNav)) || Response.error(); // mất mạng / lỗi mạng
  }
}

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.headers.has('range')) return; // yêu cầu một phần: để trình duyệt tự xử lý
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // GitHub API / raw không đi qua đây
  if (/\/version\.json$/.test(u.pathname)) return; // kiểm tra phiên bản phải luôn là dữ liệu thật từ mạng, không lưu, không dự phòng
  e.respondWith(netFirst(e, r, u));
});
