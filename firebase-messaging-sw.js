self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (event) => { event.waitUntil(self.clients.claim()); });

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBcmKnSWZzGg4G4FQITOvCK__aIO1k4l3o",
  authDomain: "smiley-delivery.firebaseapp.com",
  databaseURL: "https://smiley-delivery-default-rtdb.firebaseio.com",
  projectId: "smiley-delivery",
  storageBucket: "smiley-delivery.firebasestorage.app",
  messagingSenderId: "17514692149",
  appId: "1:17514692149:web:d0f5f5e97ca32347dabb7c"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notif = (payload && payload.notification) || {};
  const data = (payload && payload.data) || {};
  const title = notif.title || data.title || "FROZEN SMILE";
  const body = notif.body || data.body || "تحديث جديد بخصوص طلبك";
  const trackUrl = data.trackUrl || "./?myorders=1";
  return self.registration.showNotification(title, {
    body,
    vibrate: [600, 150, 600, 150, 600, 150, 800],
    renotify: true,
    requireInteraction: true,
    silent: false,
    data: { trackUrl },
    tag: data.orderRef ? `fs-order-${data.orderRef}` : "fs-order-update"
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.trackUrl) || "./?myorders=1";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.focus();
          if ("navigate" in client) {
            try { return client.navigate(targetUrl); } catch (_) {}
          }
          return client;
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
