const CACHE_NAME = "frozen-smile-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // لا نكاش طلبات Google Sheets CSV عشان تكون دايماً حية ومباشرة
  if (url.hostname.includes("docs.google.com") || url.hostname.includes("googleusercontent.com")) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }

  // لصفحة المتجر الرئيسية (HTML): نحاول دائماً من الشبكة أولاً ثم الكاش عند انقطاع النت
  const isHtmlRequest =
    req.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html");

  if (isHtmlRequest) {
    event.respondWith(
      fetch(new Request(req, { cache: "no-store" }))
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // لباقي الملفات والأيقونات: شبكة أولاً مع التحديث في الكاش، والرجوع للكاش عند عدم وجود نت
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.ok && url.origin === self.location.origin) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() => caches.match(req))
  );
});
