/* Nhắc việc: gom việc có hạn từ "Việc cần làm", việc được giao trong app Theo dõi công việc;
   thông báo trên máy (khi app mở, hoặc chạy nền nếu trình duyệt hỗ trợ), xuất lịch điện thoại (.ics). */
(function(){
'use strict';
const {$,$$,esc,el}=TC;
const CFGK='vps-nhac';
const cfg=()=>{try{return {on:false,truoc:1,gio:'07:30',...JSON.parse(localStorage.getItem(CFGK)||'{}')}}catch(e){return {on:false,truoc:1,gio:'07:30'}}};
const saveCfg=o=>{try{localStorage.setItem(CFGK,JSON.stringify({...cfg(),...o}))}catch(e){}};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const vn=s=>s?s.split('-').reverse().join('/'):'';
const days=s=>Math.round((new Date(s+'T00:00:00')-today())/864e5);

/* Hạn của việc giao trong app Theo dõi: ưu tiên hanHoanThanh; nếu không, lấy ngày muộn nhất ghi trong "Thời hạn"
   (giống cách app Theo dõi tính), hiểu thêm "cuối tháng M/YYYY". */
function dueOfGiao(t){
  if(/^\d{4}-\d\d-\d\d$/.test(t.hanHoanThanh||''))return t.hanHoanThanh;
  const s=String(t.thoiHan||'');const ds=[];let m;const re=/(\d{1,2})\/(\d{1,2})\/(\d{4})/g;
  while((m=re.exec(s)))ds.push(new Date(+m[3],+m[2]-1,+m[1]));
  const ct=/cuối\s*tháng\s*(\d{1,2})\s*\/\s*(\d{4})/i.exec(s);if(ct)ds.push(new Date(+ct[2],+ct[1],0));
  if(!ds.length)return '';
  return iso(new Date(Math.max(...ds.map(d=>d.getTime()))));
}
TC.dueOfGiao=dueOfGiao;

async function collect(){
  const out=[];
  try{(await TC.store.list('tasks')).forEach(t=>{if(!t.done)out.push({src:'local',id:t.id,title:t.title,due:t.due||'',note:t.note||t.area||''})})}catch(e){}
  const O=TC.online;
  if(O&&O.tasks&&O.me)O.tasks.forEach((t,i)=>out.push({src:'giao',id:'g'+(t.id||i),title:String(t.noiDung||''),due:dueOfGiao(t),note:(t.chuTri===O.me.name?'Chủ trì':'Thực hiện')+(t.thoiHan?' · thời hạn: '+t.thoiHan:''),link:O.workUrl&&O.workUrl()}));
  out.forEach(x=>x.d=x.due?days(x.due):null);
  out.sort((a,b)=>(a.d??1e9)-(b.d??1e9));
  return out;
}
TC.nhac={collect,cfg};

function groups(items){
  const c=cfg();
  return [
    ['qua','Quá hạn',items.filter(x=>x.d!==null&&x.d<0)],
    ['nay','Hôm nay',items.filter(x=>x.d===0)],
    ['gan',`Trong ${Math.max(3,c.truoc)} ngày tới`,items.filter(x=>x.d>0&&x.d<=Math.max(3,c.truoc))],
    ['sap','Sắp tới (30 ngày)',items.filter(x=>x.d>Math.max(3,c.truoc)&&x.d<=30)],
    ['khac','Chưa có hạn cụ thể',items.filter(x=>x.d===null)]];
}

/* ---------- Thông báo ---------- */
const canNotify=()=>'Notification' in window;
async function notify(title,body,tag){
  if(!canNotify()||Notification.permission!=='granted')return false;
  try{const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
    if(reg&&reg.showNotification){await reg.showNotification(title,{body,tag:tag||'nhac-viec',icon:'icons/icon-192.png',badge:'icons/favicon-32.png',data:{url:'./index.html#t-nhacviec'}});return true}
  }catch(e){}
  try{const n=new Notification(title,{body,tag:tag||'nhac-viec',icon:'icons/icon-192.png'});n.onclick=()=>{window.focus();location.hash='t-nhacviec'};return true}catch(e){return false}
}
function summary(items){
  const c=cfg();const qua=items.filter(x=>x.d!==null&&x.d<0),nay=items.filter(x=>x.d===0),toi=items.filter(x=>x.d>0&&x.d<=c.truoc);
  if(!qua.length&&!nay.length&&!toi.length)return null;
  const parts=[];if(qua.length)parts.push(qua.length+' việc quá hạn');if(nay.length)parts.push(nay.length+' việc đến hạn hôm nay');if(toi.length)parts.push(toi.length+' việc đến hạn trong '+c.truoc+' ngày');
  const first=[...qua,...nay,...toi].slice(0,3).map(x=>'• '+x.title.slice(0,70)).join('\n');
  return {title:'Nhắc việc: '+parts.join(', '),body:first};
}
/* Lưu bản tóm tắt cho service worker (chạy nền) */
async function snapshot(items){
  try{if(!('caches' in window))return;const c=cfg();const ch=await caches.open('vps-nhac');
    await ch.put('./__nhac.json',new Response(JSON.stringify({on:c.on,truoc:c.truoc,gio:c.gio,items:items.filter(x=>x.due).map(x=>({t:x.title.slice(0,90),due:x.due}))}),{headers:{'content-type':'application/json'}}))}catch(e){}
}
async function check(force){
  const c=cfg();const items=await collect();snapshot(items);updBadge(items);
  if(!c.on&&!force)return items;
  const now=new Date();const [h,m]=String(c.gio||'07:30').split(':').map(Number);
  const k=iso(now);let last='';try{last=localStorage.getItem('vps-nhac-last')||''}catch(e){}
  if(!force&&(last===k||now.getHours()*60+now.getMinutes()<h*60+m))return items;
  const s=summary(items);
  if(s&&await notify(s.title,s.body)){try{localStorage.setItem('vps-nhac-last',k)}catch(e){}}
  else if(force)await notify('Nhắc việc — Tân Chi Số','Không có việc nào quá hạn hoặc sắp đến hạn.');
  return items;
}
TC.nhac.check=check;
async function regPeriodic(){
  try{const reg=await navigator.serviceWorker.ready;if(!('periodicSync' in reg))return 'khong';
    const st=await navigator.permissions.query({name:'periodic-background-sync'}).catch(()=>({state:'denied'}));
    if(st.state!=='granted')return 'chua';await reg.periodicSync.register('nhac-viec',{minInterval:6*3600e3});return 'ok'}catch(e){return 'loi'}
}
/* số việc gấp trên menu */
function updBadge(items){
  const n=items.filter(x=>x.d!==null&&x.d<=0).length;
  const a=$('#nav a[data-h="t-nhacviec"]');
  if(a){let b=$('.nbadge',a);if(!b){b=el('<em class="nbadge"></em>');a.append(b)}b.textContent=n||'';b.style.display=n?'':'none'}
  try{if(navigator.setAppBadge){n?navigator.setAppBadge(n):navigator.clearAppBadge()}}catch(e){}
}

/* ---------- Lịch điện thoại (.ics) và Google Calendar ---------- */
const icsEsc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const fold=l=>{const out=[];let s=l;while(s.length>72){out.push(s.slice(0,72));s=' '+s.slice(72)}out.push(s);return out.join('\r\n')};
const ymd=s=>s.replace(/-/g,'');
const plus1=s=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+1);return iso(d)};
function ics(items){
  const c=cfg();const [h,m]=String(c.gio||'07:30').split(':').map(Number);const mins=c.truoc*1440-(h*60+m);
  const trig=mins>=0?`-PT${Math.floor(mins/60)}H${mins%60}M`:`PT${Math.floor(-mins/60)}H${(-mins)%60}M`;
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tan Chi So//Nhac viec//VI','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Nhắc việc Tân Chi Số'];
  items.filter(x=>x.due).forEach(x=>{L.push('BEGIN:VEVENT',`UID:${String(x.id).replace(/[^\w-]/g,'')}-${ymd(x.due)}@tanchiso`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${ymd(x.due)}`,`DTEND;VALUE=DATE:${ymd(plus1(x.due))}`,fold('SUMMARY:'+icsEsc('Hạn: '+x.title)),fold('DESCRIPTION:'+icsEsc((x.note||'')+(x.link?'\n'+x.link:''))),'BEGIN:VALARM','ACTION:DISPLAY',`TRIGGER:${trig}`,fold('DESCRIPTION:'+icsEsc('Nhắc việc: '+x.title)),'END:VALARM','END:VEVENT')});
  L.push('END:VCALENDAR');return L.join('\r\n');
}
const gcal=x=>'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Hạn: '+x.title)+'&dates='+ymd(x.due)+'/'+ymd(plus1(x.due))+'&details='+encodeURIComponent(x.note||'');

const css=document.createElement('style');css.textContent=`.nbadge{margin-left:auto;background:#fff;color:var(--red);border-radius:99px;font-style:normal;font-size:12px;font-weight:700;padding:0 7px;min-width:20px;text-align:center}
.nh-g h3{display:flex;align-items:center;gap:8px}.nh-g h3 .c{font-size:12px;border-radius:99px;padding:1px 8px;background:var(--tint)}.nh-g.qua h3 .c{background:var(--red);color:#fff}.nh-g.nay h3 .c{background:#e8a21c;color:#fff}
.nh-it{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line)}.nh-it .n{flex:1;min-width:0}.nh-it small{color:var(--mute);display:block}.nh-src{font-size:11px;border-radius:6px;padding:1px 6px;background:var(--tint);white-space:nowrap}
.nh-home .list li small{color:var(--mute)}.nh-d{font-weight:700;white-space:nowrap}.nh-d.qua{color:var(--red)}`;document.head.append(css);

/* ---------- Công cụ Nhắc việc ---------- */
TC.add({cat:'work',id:'nhacviec',name:'Nhắc việc',desc:'Việc quá hạn, đến hạn hôm nay, sắp đến hạn — từ Việc cần làm và việc được giao; thông báo trên máy, đưa vào lịch điện thoại',icon:'bell',hot:1,kw:'nhac viec han thong bao lich',open(r){
  const draw=async()=>{
    const c=cfg();const items=await collect();const G=groups(items);
    const perm=canNotify()?Notification.permission:'none';
    r.innerHTML=`<div class="two"><div>${G.map(([k,t,l])=>l.length||k!=='khac'?`<div class="panel nh-g ${k}"><h3>${esc(t)} <span class="c">${l.length}</span></h3>${l.length?l.map(x=>`<div class="nh-it" data-id="${esc(x.id)}"><span class="n"><b></b><small>${x.due?`Hạn ${vn(x.due)}${x.d<0?` · quá ${-x.d} ngày`:x.d===0?' · hôm nay':` · còn ${x.d} ngày`}`:'Chưa có ngày cụ thể'}${x.note?' · '+esc(x.note):''}</small></span><span class="nh-src">${x.src==='giao'?'Được giao':'Việc của tôi'}</span>${x.src==='local'?`<button class="btn alt sm" type="button" data-done="${esc(x.id)}" title="Đánh dấu đã xong">Xong</button>`:''}${x.due?`<a class="btn alt sm" target="_blank" rel="noopener" href="${esc(gcal(x))}" title="Thêm vào Google Calendar">Lịch</a>`:''}</div>`).join(''):'<p class="note">Không có.</p>'}</div>`:'').join('')}
      <p class="note">Việc của tôi lấy từ công cụ <a href="#t-tasks">Việc cần làm</a> (kể cả việc đưa vào từ Cách thức triển khai, Lịch việc định kỳ, Sổ tay cán bộ mới). Việc được giao lấy từ app Theo dõi công việc khi anh/chị đã đăng nhập và được duyệt.</p></div>
      <div><div class="panel"><h3>Cài đặt nhắc</h3>
        <label class="ck"><input type="checkbox" id="nh-on" ${c.on?'checked':''}> Hiện thông báo nhắc việc trên máy này</label>
        <div class="g2">${TC.field('Nhắc trước',`<select id="nh-tr">${[0,1,2,3,5,7].map(n=>`<option value="${n}" ${+c.truoc===n?'selected':''}>${n?n+' ngày':'Đúng ngày hạn'}</option>`).join('')}</select>`)}${TC.field('Giờ nhắc mỗi ngày',`<input type="time" id="nh-gio" value="${esc(c.gio)}">`)}</div>
        <div class="row"><button class="btn alt sm" type="button" id="nh-test">Thử thông báo</button></div>
        <p class="note" id="nh-st">${perm==='denied'?'Trình duyệt đang chặn thông báo của trang này: mở cài đặt trang (biểu tượng ổ khóa cạnh địa chỉ) → cho phép Thông báo.':perm==='none'?'Trình duyệt này không hỗ trợ thông báo — hãy dùng lịch điện thoại bên dưới.':''}</p>
        <p class="note">Thông báo hiện khi Tân Chi Số đang mở (và chạy nền 1–2 lần/ngày trên điện thoại Android đã cài app). Muốn chắc chắn được nhắc cả khi tắt app, hãy đưa việc vào <b>lịch điện thoại</b>.</p></div>
       <div class="panel"><h3>Đưa vào lịch điện thoại</h3><p class="note">Tải tệp lịch rồi mở trên điện thoại (iPhone, Android) hoặc Outlook: mỗi việc thành một sự kiện cả ngày, có chuông nhắc ${c.truoc?c.truoc+' ngày trước':'đúng ngày'} lúc ${esc(c.gio)}.</p>
        <button class="btn" type="button" id="nh-ics" ${items.some(x=>x.due&&(x.d??-1)>=0)?'':'disabled'}>Tải lịch nhắc việc (.ics)</button><div class="outw"></div></div></div></div>`;
    $$('.nh-it',r).forEach(d=>{const x=items.find(y=>String(y.id)===d.dataset.id);if(x)$('b',d).textContent=x.title});
    const res=TC.out($('.outw',r));res.tool='Nhắc việc';
    $$('[data-done]',r).forEach(b=>b.onclick=async()=>{const t=(await TC.store.list('tasks')).find(x=>String(x.id)===b.dataset.done);if(t){t.done=true;t.doneAt=TC.today();await TC.store.put('tasks',t)}draw();check()});
    $('#nh-tr',r).onchange=e=>{saveCfg({truoc:+e.target.value});draw()};
    $('#nh-gio',r).onchange=e=>{saveCfg({gio:e.target.value||'07:30'})};
    $('#nh-on',r).onchange=async e=>{
      if(e.target.checked){if(!canNotify()){$('#nh-st',r).textContent='Trình duyệt không hỗ trợ thông báo.';e.target.checked=false;return}
        const p=await Notification.requestPermission();if(p!=='granted'){$('#nh-st',r).textContent='Chưa được cấp quyền thông báo.';e.target.checked=false;saveCfg({on:false});return}
        saveCfg({on:true});const pr=await regPeriodic();$('#nh-st',r).textContent='Đã bật. '+(pr==='ok'?'Điện thoại này hỗ trợ nhắc chạy nền.':'Thông báo hiện khi mở app.');snapshot(items)}
      else saveCfg({on:false})};
    $('#nh-test',r).onclick=async()=>{if(canNotify()&&Notification.permission==='default')await Notification.requestPermission();const ok=await check(true);if(!canNotify()||Notification.permission!=='granted')$('#nh-st',r).textContent='Chưa được cấp quyền thông báo.'};
    $('#nh-ics',r).onclick=()=>{const L=items.filter(x=>x.due&&x.d>=0);res.clear();res.file('nhac-viec-'+TC.today()+'.ics',new Blob([ics(L)],{type:'text/calendar;charset=utf-8'}))};
  };
  draw();const h=()=>{if(r.isConnected)draw();else document.removeEventListener('tc-online',h)};document.addEventListener('tc-online',h);
}});

/* ---------- Khối "Nhắc việc" trên trang chủ ---------- */
async function homeBlock(){
  const v=$('#view');const hero=v&&$('.hero',v);if(!hero)return;
  const items=await collect();const urg=items.filter(x=>x.d!==null&&x.d<=Math.max(3,cfg().truoc));
  let x=$('#nh-home');if(!x){x=el('<section class="sec nh-home" id="nh-home"></section>');(($('#onl-home',v))||hero).after(x)}
  if(!urg.length){x.innerHTML='';x.style.display='none';return}
  x.style.display='';
  x.innerHTML=`<div class="panel"><div class="hd"><h2>Nhắc việc</h2><a href="#t-nhacviec">Xem tất cả</a></div><ul class="list">${urg.slice(0,6).map((t,i)=>`<li><span class="n"><b data-i="${i}"></b><small>${t.src==='giao'?'Được giao':'Việc của tôi'}</small></span><span class="nh-d ${t.d<0?'qua':''}">${t.d<0?'Quá '+(-t.d)+' ngày':t.d===0?'Hôm nay':'Còn '+t.d+' ngày'}</span></li>`).join('')}</ul></div>`;
  $$('b[data-i]',x).forEach(b=>b.textContent=urg[+b.dataset.i].title);
}
document.addEventListener('tc-route',e=>{if((e.detail||'home')==='home')setTimeout(homeBlock,50)});
document.addEventListener('tc-online',()=>{if(!location.hash||location.hash==='#home')homeBlock();check()});
addEventListener('load',()=>{setTimeout(()=>{check();if(!location.hash||location.hash==='#home')homeBlock()},2500);setInterval(check,30*60e3)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
})();
