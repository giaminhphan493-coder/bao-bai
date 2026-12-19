import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getMessaging, getToken, onMessage, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';

const CFG = window.BB_CONFIG;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let reg = null;
let messaging = null;

function titleFor(ak) {
  return ak === 'tb' ? 'Thông báo từ giáo viên' : 'Báo bài từ giáo viên';
}
function showAnn(ak, text) {
  $('annT').textContent = titleFor(ak);
  $('annB').textContent = text || '';
  $('ann').hidden = false;
}
$('annC').onclick = () => { $('ann').hidden = true; };
$('barX').onclick = () => { $('bar').hidden = true; };

// Mở từ thông báo: ?ann=...&ak=...
if (params.get('ann')) showAnn(params.get('ak'), params.get('ann'));

async function registerToken() {
  const tok = await getToken(messaging, { vapidKey: CFG.vapidKey, serviceWorkerRegistration: reg });
  if (tok) {
    try {
      await fetch(CFG.appsUrl + '?fcmreg=1&tok=' + encodeURIComponent(tok), { mode: 'no-cors' });
    } catch (e) {}
  }
}

async function setupPush() {
  // Đăng ký service worker trước để Chrome nhận diện được việc cài đặt ứng dụng
  if ('serviceWorker' in navigator) {
    try {
      reg = await navigator.serviceWorker.register('firebase-messaging-sw.js');
      await navigator.serviceWorker.ready;
    } catch (e) { console.warn('Không đăng ký được service worker:', e); }
  }
  const configured = !CFG.vapidKey.startsWith('THAY') && !CFG.firebase.apiKey.startsWith('THAY');
  if (!configured || !reg || !('Notification' in window)) return;
  if (!(await isSupported())) return;
  messaging = getMessaging(initializeApp(CFG.firebase));
  // Đang mở app: thông báo hiện ngay trong màn hình
  onMessage(messaging, payload => {
    const d = payload.data || {};
    showAnn(d.ak, d.ann);
  });
  // Bấm vào thông báo khi app đang mở sẵn
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data && e.data.type === 'bbOpen') showAnn(e.data.ak, e.data.ann);
  });
  if (Notification.permission === 'granted') {
    await registerToken();
  } else if (Notification.permission === 'default') {
    $('bar').hidden = false;
  }
}

$('barOk').onclick = async () => {
  $('bar').hidden = true;
  const p = await Notification.requestPermission();
  if (p === 'granted' && messaging) await registerToken();
};

setupPush().catch(err => console.warn('Chưa bật được thông báo:', err));
