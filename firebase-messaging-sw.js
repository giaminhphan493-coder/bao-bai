importScripts('config.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const CFG = self.BB_CONFIG;
if (!CFG.firebase.apiKey.startsWith('THAY')) {
  firebase.initializeApp(CFG.firebase);
  const messaging = firebase.messaging();
  // Thông báo dạng dữ liệu: tự hiện khi app đóng hoặc chạy nền
  messaging.onBackgroundMessage(payload => {
    const d = payload.data || {};
    const ann = d.ann || '';
    return self.registration.showNotification(d.title || 'Lớp học số lớp 8/5', {
      body: 'Bạn có thông báo: ' + ann,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'bb-' + (d.ts || Date.now()),
      data: { ann: ann, ak: d.ak || 'tb' }
    });
  });
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(fetch(e.request));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  e.waitUntil((async () => {
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = list.find(c => c.url.indexOf(self.registration.scope) === 0);
    if (win) {
      await win.focus();
      win.postMessage({ type: 'bbOpen', ann: d.ann || '', ak: d.ak || 'tb' });
      return;
    }
    await clients.openWindow(self.registration.scope + '?ann=' + encodeURIComponent(d.ann || '') + '&ak=' + encodeURIComponent(d.ak || 'tb'));
  })());
});
