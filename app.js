import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getMessaging, getToken, onMessage, isSupported } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';

const CFG = window.BB_CONFIG;
const CFG_OK = !CFG.vapidKey.startsWith('THAY') && !CFG.firebase.apiKey.startsWith('THAY');
function isApp(){return matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true}
function applyIcon(i){i=[1,2,3,4].indexOf(Number(i))>=0?Number(i):1;const m=document.querySelector('link[rel="manifest"]');if(m)m.href='manifest-'+i+'.json';document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(l=>{l.href='icons/'+i+'-192.png'})}
window.bbIconCb=r=>applyIcon(r&&r.i);
const icS=document.createElement('script');icS.src=CFG.appsUrl+'?icon=get&dev='+encodeURIComponent(window.BB_DEV||'')+'&cb=bbIconCb';document.head.appendChild(icS);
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
    if (isApp()) $('ask').hidden = false;
  } else if (Notification.permission === 'denied') {
    $('dny').hidden = false;
  }
  bellState();
}

$('askOk').onclick = async () => {
  $('ask').hidden = true;
  const p = await Notification.requestPermission();
  if (p === 'granted') { if (!messaging) await setupPush(); if (messaging) await registerToken(); toast('Đã bật thông báo'); }
  bellState();
};
window.addEventListener('appinstalled',()=>{if(Notification.permission==='default')$('ask').hidden=false});
$('askNo').onclick = () => { $('ask').hidden = true; };
$('dnyOk').onclick = () => { $('dny').hidden = true; };

function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{e.hidden=true},2800)}
function bellState(){const b=$('bell');if(!b)return;const p=('Notification' in window)?Notification.permission:'denied';let c='off',tip='Bật thông báo';if(!CFG_OK){c='bad';tip='Chưa cấu hình thông báo'}else if(p==='granted'){c='on';tip='Đã bật thông báo'}else if(p==='denied'){c='bad';tip='Thông báo đang bị chặn'}b.className=c;b.title=tip}
$('bell').onclick=async()=>{
  if(!CFG_OK){toast('Chưa điền cấu hình Firebase trong config.js');return}
  if(!('Notification' in window)){toast('Trình duyệt này không hỗ trợ thông báo');return}
  if(Notification.permission==='denied'){$('dny').hidden=false;return}
  if(Notification.permission==='default'){const p=await Notification.requestPermission();if(p!=='granted'){bellState();toast('Bạn chưa cho phép thông báo');return}}
  try{
    if(!messaging)await setupPush();
    if(!messaging)throw new Error('chưa khởi tạo được FCM');
    await registerToken();
    toast('Đã đăng ký nhận thông báo cho máy này');
  }catch(e){toast('Chưa đăng ký được: '+e.message)}
  bellState();
};
setupPush().catch(err => console.warn('Chưa bật được thông báo:', err));
bellState();
document.addEventListener('visibilitychange',bellState);
