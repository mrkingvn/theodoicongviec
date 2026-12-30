/* Service worker: chạy không cần mạng */
const CACHE='vps-a844fc1b0e';
const FILES=["./", "docs/chon-AI-va-dung-hieu-qua.pdf", "docs/huong-dan-dung-AI-can-bo-xa.pdf", "fonts/BeVietnam-Bold.ttf", "fonts/Tinos-Bold.ttf", "fonts/Tinos-Italic.ttf", "fonts/Tinos-Regular.ttf", "fonts/bvp-400.woff", "fonts/bvp-500.woff", "fonts/bvp-600.woff", "fonts/bvp-700.woff", "icons/apple-180.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/logo.svg", "icons/maskable-512.png", "index.html", "js/ai-chon-data.js", "js/ai-guide-data.js", "js/ai-io.js", "js/ai-src.js", "js/app.js", "js/boot-a.js", "js/boot-z.js", "js/core.js", "js/migrate.js", "js/online.js", "js/settings.js", "js/t-ai.js", "js/t-aiguide.js", "js/t-conv.js", "js/t-fin.js", "js/t-guide-data.js", "js/t-guide-data2.js", "js/t-guide.js", "js/t-idphoto.js", "js/t-nhac.js", "js/t-office.js", "js/t-onboard.js", "js/t-pdf.js", "js/t-phatthanh.js", "js/t-scan.js", "js/t-util.js", "js/t-work.js", "lib/JsBarcode.all.min.js", "lib/fb/firebase-app-compat.js", "lib/fb/firebase-auth-compat.js", "lib/fb/firebase-firestore-compat.js", "lib/fontkit.min.js", "lib/heic2any.min.js", "lib/jsQR.js", "lib/jszip.min.js", "lib/lame/LICENSE", "lib/lame/lame.min.js", "lib/mammoth.browser.min.js", "lib/pdf-lib.min.js", "lib/pdf.min.js", "lib/pdf.worker.min.js", "lib/qrcode.js", "lib/xlsx.full.min.js", "manifest.webmanifest"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='vps-nhac'&&k!=='vps-ai').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return r}).catch(()=>caches.match('./index.html')));return}
  if(u.pathname.includes('/lib/mp/')){e.respondWith(caches.open('vps-ai').then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}))));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return res})))});

/* Nhắc việc chạy nền (Chrome/Android, app đã cài) và bấm vào thông báo */
async function nhacNen(){
  try{const ch=await caches.open('vps-nhac');const r=await ch.match('./__nhac.json');if(!r)return;const c=await r.json();if(!c.on)return;
    const now=new Date();const k=now.toISOString().slice(0,10);const lr=await ch.match('./__nhac-last');if(lr&&(await lr.text())===k)return;
    const [h,m]=String(c.gio||'07:30').split(':').map(Number);if(now.getHours()*60+now.getMinutes()<h*60+m)return;
    const t0=new Date();t0.setHours(0,0,0,0);const d=s=>Math.round((new Date(s+'T00:00:00')-t0)/864e5);
    const L=(c.items||[]).map(x=>({...x,d:d(x.due)}));const qua=L.filter(x=>x.d<0),nay=L.filter(x=>x.d===0),toi=L.filter(x=>x.d>0&&x.d<=c.truoc);
    if(!qua.length&&!nay.length&&!toi.length)return;
    const p=[];if(qua.length)p.push(qua.length+' việc quá hạn');if(nay.length)p.push(nay.length+' việc đến hạn hôm nay');if(toi.length)p.push(toi.length+' việc sắp đến hạn');
    await self.registration.showNotification('Nhắc việc: '+p.join(', '),{body:[...qua,...nay,...toi].slice(0,3).map(x=>'• '+x.t).join('\n'),tag:'nhac-viec',icon:'icons/icon-192.png',data:{url:'./index.html#t-nhacviec'}});
    await ch.put('./__nhac-last',new Response(k));
  }catch(e){}
}
self.addEventListener('periodicsync',e=>{if(e.tag==='nhac-viec')e.waitUntil(nhacNen())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./index.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){c.navigate&&c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
