/* Tân Chi Số — phần TRỰC TUYẾN (tuỳ chọn).
   Mọi công cụ xử lý file vẫn chạy trên máy, không cần đăng nhập, không gửi file đi.
   Khi có mạng (bản web), phần này thêm: tài khoản Google dùng chung với app Theo dõi công việc,
   đếm lượt truy cập/lượt dùng công cụ, cẩm nang dùng chung, bảng tin, việc được giao. */
(function(){
'use strict';
const {$,$$,esc,el}=TC;
const FBCFG={apiKey:'AIzaSyAWZuD3SrYKjDbKjEbX39s8_jVlR5VqNJg',authDomain:'ubnd-xa-tan-chi.firebaseapp.com',projectId:'ubnd-xa-tan-chi',storageBucket:'ubnd-xa-tan-chi.firebasestorage.app',messagingSenderId:'326191347911',appId:'1:326191347911:web:121650d879fe4c32f766e2'};
const O=TC.online={st:'off',user:null,ho:null,cfg:{batBuoc:false,quanTri:[]},staff:null,tasks:null,posts:null,why:''};
const can=()=>TC.standalone&&!TC.desktop&&/^https?:$/.test(location.protocol)&&!window.claude;
O.can=can;
if(!can())O.why=TC.desktop?'Bản cài trên máy tính dùng các công cụ không cần mạng. Đăng nhập, bảng tin, cẩm nang dùng chung có ở bản web.':'Đang chạy trong Claude: phần trực tuyến chỉ có ở bản web.';
const lc=s=>String(s||'').toLowerCase();
const isAdmin=()=>!!(O.user&&(O.cfg.quanTri||[]).map(lc).includes(lc(O.user.email)));
const approved=()=>!!(O.ho&&O.ho.trangThai==='duyet');
const isDuyetVps=()=>!!(O.user&&(O.cfg.duyetVps||[]).map(lc).includes(lc(O.user.email)));
const KHOI={dang:'Khối Đảng',hd:'HĐND',cq:'UBND & đơn vị trực thuộc',mt:'UBMTTQ & đoàn thể',khac:'Khác'};
/* Danh sách cơ quan, đơn vị để cán bộ chọn khi đăng ký (khối Đảng, HĐND, UBND, MTTQ & đoàn thể) */
const DV_REG=[
 ['dang','ttdu','Thường trực Đảng ủy'],['dang','vpdu','Văn phòng Đảng ủy'],['dang','ubkt','Ủy ban Kiểm tra Đảng ủy'],['dang','bxdd','Ban Xây dựng Đảng'],['dang','chibo','Chi bộ trực thuộc Đảng ủy (thôn, trường, cơ quan)'],
 ['hd','tthd','Thường trực HĐND'],['hd','bktns','Ban Kinh tế - Ngân sách HĐND'],['hd','bvhxh','Ban Văn hóa - Xã hội HĐND'],['hd','dbhd','Đại biểu HĐND xã'],
 ['mt','mttq','Ủy ban MTTQ Việt Nam xã (Ban Thường trực, cơ quan)'],['mt','hpn','Hội Liên hiệp Phụ nữ xã'],['mt','doan','Đoàn TNCS Hồ Chí Minh xã'],['mt','ccb','Hội Cựu chiến binh xã'],['mt','hnd','Hội Nông dân xã'],['mt','cdoan','Công đoàn'],['mt','nct','Hội Người cao tuổi xã'],['mt','ctd','Hội Chữ thập đỏ xã'],['mt','khh','Hội Khuyến học xã'],['mt','bctmt','Ban Công tác Mặt trận thôn'],['mt','doanthe','Hội, đoàn thể khác'],
 ['khac','khac','Đơn vị khác']];
const DVL=()=>{const cq=((window.TC_GUIDE_DATA||{}).DV||[]).filter(d=>d.khoi==='cq').map(d=>({id:d.id,khoi:'cq',ten:d.ten}));const R=DV_REG.map(([khoi,id,ten])=>({id,khoi,ten}));cq.push({id:'ca',khoi:'cq',ten:'Công an xã'},{id:'qs',khoi:'cq',ten:'Ban Chỉ huy Quân sự xã'});const i=R.findIndex(d=>d.khoi==='mt');return [...R.slice(0,i),...cq,...R.slice(i)]};
const dvTen=id=>(DVL().find(d=>d.id===id)||{}).ten||'';
const phamVi=u=>u&&u.phamVi==='vps'?'vps':'all';
O.isDuyetVps=isDuyetVps;O.KHOI=KHOI;O.dvTen=dvTen;O.phamVi=()=>phamVi(O.ho);
O.isAdmin=isAdmin;O.approved=approved;
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const emit=()=>document.dispatchEvent(new Event('tc-online'));
let db=null,FV=null;
const dev=(()=>{try{let d=localStorage.getItem('tcx_dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('tcx_dev',d)}return d}catch(e){return 'x'}})();
const devName=()=>{const u=navigator.userAgent;return (/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone/iPad':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Máy khác')+' · Tân Chi Số'};

/* ---------- nạp thư viện khi cần (đã kèm sẵn trong app, chạy cả khi mạng chập chờn) ---------- */
const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Không nạp được '+src));document.head.append(s)});
let starting=null;
O.start=()=>starting||(starting=(async()=>{
  if(!can())return false;
  O.st='loading';emit();
  try{
    if(!window.firebase||!firebase.firestore){await load('lib/fb/firebase-app-compat.js');await load('lib/fb/firebase-auth-compat.js');await load('lib/fb/firebase-firestore-compat.js')}
    if(!firebase.apps.length)firebase.initializeApp(FBCFG);
    db=firebase.firestore();FV=firebase.firestore.FieldValue;
    await new Promise(res=>{let first=true;firebase.auth().onAuthStateChanged(async u=>{O.user=u;await refresh();if(first){first=false;res()}else emit()})});
    O.st='ready';emit();countVisit();
    return true;
  }catch(e){console.warn('online',e);O.st='error';O.why='Chưa kết nối được máy chủ (có thể đang mất mạng).';emit();return false}
})());
async function loadAi(){O.aiChung=null;if(!O.user||!(approved()||isAdmin()))return;try{const s=await db.doc('cau-hinh/ai').get();O.aiChung=s.exists?s.data():null}catch(e){O.aiChung=null}}
async function refresh(){
  try{const s=await db.doc('cau-hinh/chung').get();O.cfgExists=s.exists;if(s.exists)O.cfg={...O.cfg,...s.data()}}catch(e){}
  if(O.user&&!O.cfgExists){try{await db.doc('cau-hinh/chung').set({batBuoc:false,quanTri:[O.user.email],phutKhoa:30,taoLuc:FV.serverTimestamp()});const s=await db.doc('cau-hinh/chung').get();if(s.exists){O.cfg={...O.cfg,...s.data()};O.cfgExists=true}}catch(e){/* không phải quản trị khởi tạo */}}
  O.ho=null;O.staff=null;O.tasks=null;O.posts=null;
  if(O.user){try{const s=await db.doc('nguoi-dung/'+O.user.uid).get();O.ho=s.exists?s.data():null;
    if(O.ho&&O.ho.trangThai==='khoa'){O.why='Tài khoản đã bị khoá.';await firebase.auth().signOut();return}
    if(O.ho&&(O.ho.thuHoi||[]).includes(dev)){await db.doc('nguoi-dung/'+O.user.uid).update({thuHoi:FV.arrayRemove(dev)}).catch(()=>{});await firebase.auth().signOut();alert('Máy này đã bị thu hồi quyền đăng nhập.');return}
    if(O.ho)db.doc('nguoi-dung/'+O.user.uid).update({lanCuoi:FV.serverTimestamp(),['may.'+dev]:{ten:devName(),lan:new Date().toISOString()}}).catch(()=>{});
  }catch(e){console.warn('ho',e)}}
  await Promise.all([loadKpi(),loadPosts(),syncChung(),loadAi()]);
  if(O.user&&isAdmin()&&!O.ho){try{const me=(O.staff||[]).find(x=>x.name===O.user.displayName)||null;await db.doc('nguoi-dung/'+O.user.uid).set({email:O.user.email,hoTen:O.user.displayName||'',staffId:me?me.id:'',deXuatStaffId:'',ghiChu:'Quản trị',trangThai:'duyet',taoLuc:FV.serverTimestamp(),duyetBoi:O.user.email,may:{[dev]:{ten:devName(),lan:new Date().toISOString()}}});const s=await db.doc('nguoi-dung/'+O.user.uid).get();O.ho=s.exists?s.data():null;if(O.ho)await loadKpi()}catch(e){console.warn('admin ho',e)}}
}
const canRead=()=>!O.cfg.batBuoc||approved();
async function loadKpi(){if(O.ho&&O.ho.trangThai==='duyet'&&phamVi(O.ho)==='vps'&&!isAdmin()){O.staff=[];O.me=null;O.tasks=[];return}
  if(!canRead())return;
  try{const s=await db.doc('ubnd-tanchi/kpi-data').get();if(!s.exists)return;const d=s.data();
    O.staff=d.staff||[];const me=O.ho&&O.ho.staffId&&O.staff.find(x=>x.id===O.ho.staffId);O.me=me||null;
    if(me){const mine=(d.tasks||[]).filter(t=>t.status!=='done'&&[t.chuTri,t.thucHien].includes(me.name));const cur=mine.filter(t=>t.month===d.currentMonth);const dated=mine.filter(t=>t.month!==d.currentMonth&&TC.dueOfGiao&&TC.dueOfGiao(t));O.tasks=[...cur,...dated].slice(0,80)}
  }catch(e){console.warn('kpi',e)}
}
async function loadPosts(){if(!canRead())return;try{const q=await db.collection('bang-tin').orderBy('ts','desc').limit(5).get();O.posts=q.docs.map(d=>({id:d.id,...d.data()}))}catch(e){console.warn('posts',e)}}

/* ---------- Cẩm nang dùng chung ---------- */
let CH=null;
TC.camnangChung=async()=>{if(!CH)CH=await TC.store.list('camnang-chung').catch(()=>[]);return CH};
async function syncChung(){
  if(!canRead())return;
  try{const q=await db.collection('cam-nang').get();const L=q.docs.map(d=>{const x=d.data();return {id:d.id,dv:x.dv||'',khoi:x.khoi||'cq',lv:x.lv||'Khác',ten:x.ten||'',muc:x.muc||'',cc:x.cc||[],b:x.b||[],ck:x.ck||[],loi:x.loi||[],mau:x.mau||[],raSoat:x.raSoat||'',xoa:!!x.xoa,nguoiSua:x.nguoiSua||''}});
    const old=await TC.store.list('camnang-chung').catch(()=>[]);for(const o of old)if(!L.some(x=>x.id===o.id))await TC.store.del('camnang-chung',o.id);
    for(const x of L)await TC.store.put('camnang-chung',x);CH=null;if(TC.camnang)TC.camnang.reset();
  }catch(e){console.warn('cam-nang',e)}
}
O.publishPage=async p=>{
  if(!approved())throw new Error('Cần tài khoản đã được quản trị duyệt.');
  const o={id:p.id,dv:p.dv||'',khoi:p.khoi||'cq',lv:p.lv||'Khác',ten:p.ten,muc:p.muc||'',cc:p.cc||[],b:(p.b||[]).map(s=>({viec:s.viec||'',ai:s.ai||'',han:s.han||''})),ck:p.ck||[],loi:p.loi||[],mau:p.mau||[],raSoat:p.raSoat||TC.today(),xoa:false,nguoiSua:(O.me&&O.me.name)||O.ho.hoTen||O.user.email,uid:O.user.uid,ts:FV.serverTimestamp()};
  await db.doc('cam-nang/'+o.id).set(o);await syncChung();
};
O.unpublish=async id=>{await db.doc('cam-nang/'+id).delete();await syncChung()};

/* ---------- Đếm lượt truy cập và lượt dùng công cụ ---------- */
/* Ghi vào bộ đếm "thong-ke" (quy tắc hiện hành đã cho phép), tài liệu có tiền tố vps-;
   trường ngay bắt đầu bằng "0vps-" để không lẫn với thống kê theo ngày của app Theo dõi công việc. */
const V='thong-ke/vps-';
function countVisit(){
  try{if(sessionStorage.getItem('vps-dem'))return;sessionStorage.setItem('vps-dem','1')}catch(e){return}
  const inc=FV.increment(1),k=dayKey(),key=(TC.P().id||'khac').replace(/[^\w-]/g,'');
  const b=db.batch();
  b.set(db.doc(V+k),{ngay:'0vps-'+k,n:inc,theo:{[key]:inc}},{merge:true});
  b.set(db.doc(V+'tong'),{ngay:'0vps-tong',n:inc},{merge:true});
  b.commit().then(()=>db.doc(V+'tong').get()).then(s=>{O.tong=s.exists?s.data().n:null;emit()}).catch(e=>{console.warn('dem',e);O.demLoi=e.code||e.message});
}
const usedTools=new Set();
document.addEventListener('tc-route',e=>{const h=e.detail||'';if(!h.startsWith('t-')||O.st!=='ready')return;const id=h.slice(2).replace(/[^a-z0-9]/gi,'');if(!id||usedTools.has(id))return;usedTools.add(id);
  db.doc(V+'cong-cu').set({ngay:'0vps-cong-cu',n:FV.increment(1),theo:{[id]:FV.increment(1)}},{merge:true}).catch(()=>{})});

/* ---------- Đăng nhập ---------- */
O.signIn=async()=>{if(!await O.start())return alert(O.why||'Chưa kết nối được.');const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await firebase.auth().signInWithPopup(p)}catch(e){if(e&&e.code==='auth/popup-blocked')return firebase.auth().signInWithRedirect(p);if(e&&!/popup-closed|cancelled-popup/.test(e.code||''))alert('Không đăng nhập được: '+(e.code==='auth/unauthorized-domain'?'tên miền chưa được cho phép trong Firebase.':e.message||e))}};
O.signOut=async()=>{try{await firebase.auth().signOut()}catch(e){}};
O.register=async(hoTen,ghiChu,staffId,x={})=>{await db.doc('nguoi-dung/'+O.user.uid).set({email:O.user.email,hoTen,ghiChu,deXuatStaffId:staffId||'',staffId:'',khoi:x.khoi||'',donVi:x.donVi||'',chucVu:x.chucVu||'',trangThai:'cho',taoLuc:FV.serverTimestamp(),may:{[dev]:{ten:devName(),lan:new Date().toISOString()}}});await refresh();emit()};
O.workUrl=()=>String(TC.C.workUrl||'').replace(/#.*$/,'');

/* ---------- Giao diện: thẻ tài khoản ---------- */
function statusLine(){
  if(!can())return {t:'Chỉ dùng trên máy',d:O.why};
  if(O.st==='loading'||O.st==='off')return {t:'Đang kết nối…',d:''};
  if(O.st==='error')return {t:'Ngoại tuyến',d:O.why+' Các công cụ vẫn dùng bình thường.'};
  if(!O.user)return {t:'Khách',d:'Đăng nhập Google để xem bảng tin, việc được giao, dùng cẩm nang chung.'};
  if(!O.ho)return {t:'Chưa đăng ký',d:O.user.email};
  if(O.ho.trangThai==='cho')return {t:'Chờ quản trị duyệt',d:O.user.email};
  const vps=phamVi(O.ho)==='vps';return {t:(O.me&&O.me.name)||O.ho.hoTen||O.user.email,d:(O.me?O.me.chucVu+' · ':vps?((O.ho.chucVu||'')+(O.ho.donVi?' '+dvTen(O.ho.donVi):'')).trim()+' · Thành viên Tân Chi Số · ':'')+O.user.email+(isAdmin()?' · Quản trị':isDuyetVps()?' · Người duyệt':'')};
}
function accBox(){const s=statusLine();return `<div class="acc" title="${esc(s.t+(s.d?' — '+s.d:''))}"><span class="av" aria-hidden="true">${esc(O.me?O.me.name.trim().split(/\s+/).pop()[0]:O.user?O.user.email[0].toUpperCase():'K')}</span><span class="t"><b>${esc(s.t)}</b><small>${esc(s.d)}</small></span>${can()&&O.st==='ready'?(O.user?`<a class="btn alt sm" href="#t-taikhoan">Tài khoản</a>`:`<button class="btn sm" type="button" data-on="in">Đăng nhập</button>`):''}</div>`}
const css=document.createElement('style');css.textContent=`.acc{display:flex;gap:10px;align-items:center}.acc .t{flex:1;min-width:0}.acc .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.acc .t small{color:var(--mute);display:block;font-size:12.5px}
aside .acc{margin:0 6px 12px;padding:10px 12px;border-radius:12px;background:#ffffff14;color:#fff;flex-wrap:wrap;row-gap:8px}aside .acc .t b{white-space:normal;line-height:1.25;font-size:14.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}aside .acc small{color:#ffffffd9;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}aside .acc .av{background:#fff;color:var(--red);width:32px;height:32px;flex:none}aside .acc .btn{background:#fff;color:var(--red);width:100%;justify-content:center;min-height:36px}.acc .t small{overflow:hidden;text-overflow:ellipsis}body.mini aside .acc{display:none}
.onl{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.onl .panel h2{margin-top:0}.onl li small{color:var(--mute)}.newtag{background:var(--red);color:#fff;border-radius:99px;font-size:11px;padding:1px 7px;margin-left:6px}
.stat-b{display:flex;align-items:flex-end;gap:3px;height:120px;border-bottom:1px solid var(--line)}.stat-b i{flex:1;background:var(--red);border-radius:3px 3px 0 0;min-height:2px}`;document.head.append(css);
function sideAcc(){const a=$('aside');if(!a)return;let x=$('#acc-side');if(!x){x=el('<div id="acc-side"></div>');const br=$('aside .brand');br.after(x)}x.innerHTML=accBox();bind(x)}
function bind(root){$$('[data-on=in]',root).forEach(b=>b.onclick=()=>O.signIn())}

/* ---------- Trang chủ: khối trực tuyến ---------- */
const fmtD=s=>{if(!s)return '';if(/^\d{4}-\d\d-\d\d/.test(s))return s.slice(0,10).split('-').reverse().join('/');return s};
function homeBlock(){
  const v=$('#view');const hero=v&&$('.hero',v);if(!hero)return;let x=$('#onl-home');if(!x){x=el('<section class="sec onl" id="onl-home"></section>');hero.after(x)}
  if(!can()){x.remove();return}
  const p1=`<div class="panel">${accBox()}${O.tong?`<p class="note" style="margin:10px 0 0">👁️ ${Number(O.tong).toLocaleString('vi-VN')} lượt truy cập Tân Chi Số</p>`:''}</div>`;
  let p2='',p3='';
  if(O.st==='ready'&&canRead()){
    if(O.posts&&O.posts.length)p2=`<div class="panel"><div class="hd"><h2>Bảng tin nội bộ</h2><a href="${esc(O.workUrl())}" target="_blank" rel="noopener">Mở</a></div><ul class="list">${O.posts.map(p=>{const seen=O.me&&p.daXem&&p.daXem[O.me.id];return `<li><span class="n"><b>${esc(p.tieuDe)}</b>${O.me&&!seen?'<span class="newtag">Mới</span>':''}<br><small>${esc(p.tacGia||'')}${p.ngay?' · '+esc(fmtD(p.ngay).replace('T',' ')):''}</small></span></li>`}).join('')}</ul></div>`;
    if(O.me)p3=`<div class="panel"><div class="hd"><h2>Việc được giao cho tôi</h2><a href="${esc(O.workUrl())}" target="_blank" rel="noopener">Theo dõi công việc</a></div>${O.tasks&&O.tasks.length?`<ul class="list">${O.tasks.slice(0,6).map(t=>`<li><span class="n"><b></b><br><small>${esc(t.chuTri===O.me.name?'Chủ trì':'Thực hiện')} · hạn ${esc(t.hanHoanThanh?fmtD(t.hanHoanThanh):t.thoiHan||'—')}</small></span></li>`).join('')}</ul>`:'<p class="note">Không có việc đang mở.</p>'}</div>`;
  }else if(O.st==='ready'&&O.cfg.batBuoc&&O.user&&!approved())p2=`<div class="panel"><h2>Bảng tin, việc được giao</h2><p class="note">Hiện khi tài khoản được quản trị duyệt.</p></div>`;
  x.innerHTML=p1+p2+p3;bind(x);
  if(O.tasks)$$('li b',x).forEach((b,i)=>{const t=O.tasks[i];if(t&&!b.textContent)b.textContent=String(t.noiDung||'').slice(0,120)});
}
function paint(){sideAcc();homeBlock()}
document.addEventListener('tc-online',paint);
document.addEventListener('tc-route',e=>{if((e.detail||'home')==='home')homeBlock();sideAcc()});
document.addEventListener('tc-cfg',paint);

/* ---------- Công cụ: Tài khoản & đăng nhập ---------- */
TC.add({cat:'guide',id:'taikhoan',name:'Tài khoản & chế độ đăng nhập',desc:'Đăng nhập Google dùng chung với app Theo dõi công việc; đăng ký sử dụng; các máy đang đăng nhập',icon:'people',kw:'dang nhap tai khoan google',open(r){
  const draw=async()=>{
    const s=statusLine();
    const mode=`<div class="panel"><h3>Chế độ đăng nhập của Tân Chi Số</h3><ul><li><b>Khách</b> — dùng toàn bộ công cụ PDF, Word, Excel, scan, chuyển font, AI… ngay trên máy, không cần tài khoản, chạy cả khi mất mạng. File không gửi đi đâu.</li><li><b>Cán bộ</b> (tài khoản Google đã được quản trị duyệt) — thêm: bảng tin nội bộ, việc được giao từ app Theo dõi công việc, cẩm nang dùng chung của xã, đăng trang cẩm nang lên kho chung.</li><li><b>Quản trị</b> — duyệt tài khoản, bật/tắt bắt buộc đăng nhập, xem thống kê (trong app Theo dõi công việc, tab Quản trị).</li></ul><p class="note">Một tài khoản dùng chung cho cả Tân Chi Số và app Theo dõi công việc. Hiện hệ thống ${O.cfg.batBuoc?'<b>đang bắt buộc đăng nhập</b> để xem dữ liệu chung':'ở <b>chế độ chuyển tiếp</b>: dữ liệu chung chưa yêu cầu đăng nhập'}.</p></div>`;
    let main=`<div class="panel">${accBox()}</div>`;
    if(can()&&O.st==='ready'&&O.user){
      if(!O.ho){const opts=(O.staff||[]).map(x=>`<option value="${esc(x.id)}">${esc(x.name)} — ${esc(x.chucVu||'')}</option>`).join('');const pk=(TC.P()||{}).kind;
        main+=`<div class="panel"><h3>Đăng ký sử dụng</h3>${TC.field('Bạn thuộc khối nào?',`<select id="tk-k">${Object.entries(KHOI).map(([k,t])=>`<option value="${k}" ${k===(pk||'cq')?'selected':''}>${esc(t)}</option>`).join('')}</select>`)}${TC.field('Cơ quan, đơn vị',`<select id="tk-dv"></select>`)}
          <div id="tk-stw">${opts?TC.field('Tên của bạn trong app Theo dõi công việc (cán bộ UBND)',`<select id="tk-st"><option value="">— Chọn tên (nếu có) —</option>${opts}</select>`):''}</div>
          ${TC.field('Họ và tên',`<input type="text" id="tk-n" value="${esc(O.user.displayName||'')}">`)}${TC.field('Chức vụ',`<input type="text" id="tk-g" placeholder="VD: Chuyên viên Văn phòng Đảng ủy">`)}<p class="note" id="tk-pv"></p><button class="btn" id="tk-send" type="button">Gửi yêu cầu</button> <span class="note" id="tk-st2"></span></div>`}
      else{const may=Object.entries(O.ho.may||{});main+=`<div class="panel"><h3>Các máy đang đăng nhập</h3><ul class="list">${may.map(([id,m])=>`<li><span class="n"><b>${esc(m.ten)}</b>${id===dev?' <span class="newtag">máy này</span>':''}<br><small>${esc(fmtD(m.lan))}</small></span>${id!==dev?`<button class="btn alt sm" type="button" data-rv="${esc(id)}">Thu hồi</button>`:''}</li>`).join('')}</ul></div>`}
      main+=`<div class="row"><button class="btn alt" id="tk-out" type="button">Đăng xuất Google</button>${O.workUrl()?`<a class="btn alt" href="${esc(O.workUrl())}" target="_blank" rel="noopener">Mở app Theo dõi công việc</a>`:''}</div>`;
    }
    r.innerHTML=`<div class="two"><div>${main}</div>${mode}</div>`;bind(r);
    const o=$('#tk-out',r);if(o)o.onclick=async()=>{await O.signOut()};
    const sel=$('#tk-st',r);if(sel)sel.onchange=()=>{const x=(O.staff||[]).find(y=>y.id===sel.value);if(x){$('#tk-n',r).value=x.name;$('#tk-g',r).value=x.chucVu||''}};
    const kk=$('#tk-k',r);if(kk){const fdv=()=>{const k=kk.value;$('#tk-dv',r).innerHTML=DVL().filter(d=>d.khoi===k||(k==='khac'&&d.id==='khac')).map(d=>`<option value="${d.id}">${esc(d.ten)}</option>`).join('');const w=$('#tk-stw',r);if(w)w.hidden=k!=='cq';
      $('#tk-pv',r).innerHTML=k==='cq'?'Cán bộ UBND chọn tên của mình để dùng cả <b>Tân Chi Số</b> và <b>app Theo dõi công việc</b>.':'Tài khoản <b>thành viên Tân Chi Số</b>: dùng bảng tin, cẩm nang chung, Trợ lý AI dùng chung của xã… Quản trị hoặc người duyệt của khối sẽ duyệt.'};kk.onchange=fdv;fdv()}
    const sd=$('#tk-send',r);if(sd)sd.onclick=()=>TC.busy(sd,async()=>{const n=$('#tk-n',r).value.trim();if(!n){$('#tk-st2',r).textContent='Nhập họ tên.';return}const k=kk?kk.value:'cq',dv=$('#tk-dv',r)?$('#tk-dv',r).value:'',cv=$('#tk-g',r).value.trim();
      await O.register(n,[cv,dvTen(dv)].filter(Boolean).join(' — '),k==='cq'&&sel?sel.value:'',{khoi:k,donVi:dv,chucVu:cv});await draw();alert('Đã gửi yêu cầu. Quản trị duyệt xong là dùng được.')});
    $$('[data-rv]',r).forEach(b=>b.onclick=async()=>{if(!confirm('Thu hồi đăng nhập trên máy này?'))return;await db.doc('nguoi-dung/'+O.user.uid).update({thuHoi:FV.arrayUnion(b.dataset.rv),['may.'+b.dataset.rv]:FV.delete()});await refresh();draw()});
  };
  r.innerHTML='<p class="note">Đang kết nối…</p>';O.start().then(draw);
  const h=()=>{if(r.isConnected)draw();else document.removeEventListener('tc-online',h)};document.addEventListener('tc-online',h);
}});

/* ---------- Công cụ: Thống kê truy cập ---------- */
TC.add({cat:'guide',id:'thongke',name:'Thống kê truy cập Tân Chi Số',desc:'Lượt truy cập theo ngày, theo cơ quan, công cụ được dùng nhiều nhất',icon:'grid',kw:'thong ke luot truy cap dem',open(r){
  r.innerHTML='<p class="note">Đang tải…</p>';
  O.start().then(async okk=>{
    if(!okk){r.innerHTML=`<p class="note">${esc(O.why)}</p>`;return}
    try{
      const tong=await db.doc(V+'tong').get();const cc=await db.doc(V+'cong-cu').get();
      let days=[];try{const from=dayKey(new Date(Date.now()-29*864e5));const q=await db.collection('thong-ke').where('ngay','>=','0vps-'+from).where('ngay','<=','0vps-'+dayKey()).get();days=q.docs.map(d=>({...d.data(),ngay:d.data().ngay.slice(5)}))}catch(e){days=null}
      const D={};(days||[]).forEach(d=>D[d.ngay]=d);const arr=[];for(let i=29;i>=0;i--){const k=dayKey(new Date(Date.now()-i*864e5));arr.push([k,(D[k]||{}).n||0])}
      const max=Math.max(1,...arr.map(x=>x[1]));const theo={};(days||[]).forEach(d=>Object.entries(d.theo||{}).forEach(([k,v])=>theo[k]=(theo[k]||0)+v));
      const tools=Object.entries((cc.exists&&cc.data().theo)||{}).sort((a,b)=>b[1]-a[1]).slice(0,15);
      const nm=id=>{const t=TC.tools.find(x=>x.id===id);return t?t.name:id};const pf=id=>{const p=TC.profiles(true).find(x=>x.id===id);return p?p.name:id};
      r.innerHTML=`<div class="kpis"><div><b>${Number(tong.exists?tong.data().n:0).toLocaleString('vi-VN')}</b><small>Tổng lượt truy cập</small></div><div><b>${arr.slice(-1)[0][1]}</b><small>Hôm nay</small></div><div><b>${arr.reduce((s,x)=>s+x[1],0)}</b><small>30 ngày qua</small></div></div>
       ${days===null?'<p class="note">Biểu đồ theo ngày chỉ quản trị xem được khi hệ thống bắt buộc đăng nhập.</p>':`<div class="panel"><h3>30 ngày gần nhất</h3><div class="stat-b">${arr.map(([k,n])=>`<i style="height:${n/max*100}%" title="${k.slice(8)}/${k.slice(5,7)}: ${n}"></i>`).join('')}</div><p class="note">${arr[0][0].split('-').reverse().join('/')} → hôm nay</p></div>`}
       <div class="two"><div class="panel"><h3>Theo cơ quan (đang chọn khi mở app)</h3><ul class="list">${Object.entries(theo).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<li><span class="n">${esc(pf(k))}</span><b>${v}</b></li>`).join('')||'<li class="empty">Chưa có số liệu</li>'}</ul></div>
       <div class="panel"><h3>Công cụ được dùng nhiều nhất</h3><ul class="list">${tools.map(([k,v])=>`<li><span class="n"><a href="#t-${esc(k)}">${esc(nm(k))}</a></span><b>${v}</b></li>`).join('')||'<li class="empty">Chưa có số liệu</li>'}</ul></div></div>
       <p class="note">Chỉ đếm số lượt mở app và mở công cụ; không ghi nội dung, tên file hay danh tính người dùng.</p>`;
    }catch(e){r.innerHTML='<p class="note">Không tải được thống kê: '+esc(e.message||e)+'</p>'}
  });
}});

/* ---------- Công cụ: Quản trị (chỉ tài khoản quản trị) ---------- */
TC.add({cat:'guide',id:'quantri',name:'Quản trị người dùng & truy cập',desc:'Duyệt tài khoản cán bộ UBND và thành viên Tân Chi Số (khối Đảng, HĐND, Mặt trận, đoàn thể); khoá, thu hồi; người duyệt theo khối',icon:'gear',kw:'quan tri duyet tai khoan nguoi dung thanh vien dang uy mat tran',open(r){
  let tab='cho',loc='';
  const draw=async()=>{
    if(!can()){r.innerHTML=`<p class="note">${esc(O.why)}</p>`;return}
    if(!O.user){r.innerHTML=`<div class="panel">${accBox()}<p class="note">Đăng nhập bằng tài khoản quản trị hoặc người duyệt để dùng mục này.</p></div>`;bind(r);return}
    const AD=isAdmin(),DV=isDuyetVps();
    if(!AD&&!DV){r.innerHTML=`<div class="panel"><p>Tài khoản <b>${esc(O.user.email)}</b> không phải quản trị hay người duyệt.</p><p class="note">${O.cfgExists?'Nhờ quản trị cấp quyền trong mục này.':'Hệ thống chưa có quản trị. Người có tài khoản được ghi trong quy tắc Firebase đăng nhập lần đầu sẽ tự trở thành quản trị.'}</p></div>`;return}
    let users=[];try{users=(await db.collection('nguoi-dung').get()).docs.map(d=>({uid:d.id,...d.data()}))}catch(e){r.innerHTML='<div class="panel"><p>Không đọc được danh sách tài khoản: '+esc(e.code||e.message||e)+'</p>'+(DV&&!AD?'<p class="note">Quyền “người duyệt Tân Chi Số” cần quy tắc Firestore mới (firebase/firestore.rules). Nhờ quản trị cập nhật.</p>':'')+'</div>';return}
    const staff=O.staff||[];const qt=(O.cfg.quanTri||[]).map(lc),dvs=(O.cfg.duyetVps||[]).map(lc);
    const opt=sel=>`<option value="">— Chọn cán bộ UBND —</option>`+staff.map(x=>`<option value="${esc(x.id)}" ${x.id===sel?'selected':''}>${esc(x.name)} — ${esc(x.chucVu||'')}</option>`).join('');
    const khoiOf=u=>u.khoi||(u.staffId||u.deXuatStaffId?'cq':'');
    const tagK=u=>{const k=khoiOf(u);return k?`<span class="newtag" style="background:var(--tint);color:var(--ink)">${esc(KHOI[k]||k)}</span>`:''};
    const dvOpt=(k,sel)=>`<option value="">— Chọn đơn vị —</option>`+DVL().filter(d=>d.khoi===k||(k==='khac'&&d.id==='khac')).map(d=>`<option value="${d.id}" ${d.id===sel?'selected':''}>${esc(d.ten)}</option>`).join('');
    const pvTag=u=>phamVi(u)==='vps'?'<span class="newtag" style="background:#1f5fa8">Chỉ Tân Chi Số</span>':'<span class="newtag">Tân Chi Số + Theo dõi CV</span>';
    const mine=u=>AD||(phamVi(u)==='vps'||u.trangThai!=='duyet');/* người duyệt khối chỉ quản lý thành viên Tân Chi Số */
    const f=u=>(!loc||khoiOf(u)===loc)&&mine(u);
    const cho=users.filter(u=>u.trangThai==='cho'&&f(u)),ok=users.filter(u=>u.trangThai==='duyet'&&f(u)),khoa=users.filter(u=>u.trangThai==='khoa'&&f(u));
    const all=users.filter(u=>u.trangThai==='duyet');const linked=new Set(all.map(u=>u.staffId).filter(Boolean));const nVps=all.filter(u=>phamVi(u)==='vps').length;
    let tong=null;if(AD){try{const t=await db.doc(V+'tong').get();tong=t.exists?t.data().n:0}catch(e){}}
    const choRow=u=>{const k=khoiOf(u)||'cq';const def=k==='cq'&&(u.deXuatStaffId||staff.length)?'all':'vps';return `<li style="flex-wrap:wrap;gap:8px;align-items:flex-start"><span class="n" style="min-width:220px"><b>${esc(u.hoTen||'')}</b> ${tagK(u)}<br><small>${esc(u.email)}${u.donVi?' · '+esc(dvTen(u.donVi)):''}${u.chucVu?' · '+esc(u.chucVu):u.ghiChu?' · '+esc(u.ghiChu):''}</small></span>${AD?`<span style="display:flex;flex-direction:column;gap:4px"><select data-kh="${esc(u.uid)}" title="Khối">${Object.entries(KHOI).map(([k,t])=>`<option value="${k}" ${(khoiOf(u)||'cq')===k?'selected':''}>${esc(t)}</option>`).join('')}</select><select data-dvx="${esc(u.uid)}" style="max-width:240px" title="Đơn vị">${dvOpt(khoiOf(u)||'cq',u.donVi)}</select></span>`:''}
      <span style="display:flex;flex-direction:column;gap:4px;min-width:260px"><label class="note"><input type="radio" name="pv-${esc(u.uid)}" value="vps" ${def==='vps'?'checked':''}> Thành viên Tân Chi Số (khối Đảng, HĐND, Mặt trận, đoàn thể…)</label>${AD?`<label class="note"><input type="radio" name="pv-${esc(u.uid)}" value="all" ${def==='all'?'checked':''}> Cán bộ UBND — dùng cả app Theo dõi công việc</label><select data-st="${esc(u.uid)}" style="max-width:280px" ${def==='vps'?'hidden':''}>${opt(u.deXuatStaffId||'')}</select>`:''}</span>
      <span class="row"><button class="btn sm" type="button" data-ok="${esc(u.uid)}">Duyệt</button><button class="btn alt sm" type="button" data-no="${esc(u.uid)}">Từ chối</button></span></li>`};
    const okRow=u=>`<tr><td>${esc(u.hoTen||'')}<br><small>${esc(u.email)}</small>${qt.includes(lc(u.email))?' <span class="newtag">Quản trị</span>':''}${dvs.includes(lc(u.email))?' <span class="newtag" style="background:#b5651d">Người duyệt</span>':''}</td><td>${AD?`<select data-kh="${esc(u.uid)}" title="Khối">${Object.entries(KHOI).map(([k,t])=>`<option value="${k}" ${khoiOf(u)===k?'selected':''}>${esc(t)}</option>`).join('')}</select><br><select data-dvx="${esc(u.uid)}" style="margin-top:4px;max-width:220px" title="Đơn vị">${dvOpt(khoiOf(u),u.donVi)}</select>`:`${tagK(u)}<br><small>${esc(dvTen(u.donVi)||u.chucVu||'')}</small>`}</td>
      <td>${AD?`<select data-pv="${esc(u.uid)}"><option value="vps" ${phamVi(u)==='vps'?'selected':''}>Chỉ Tân Chi Số</option><option value="all" ${phamVi(u)==='all'?'selected':''}>Tân Chi Số + Theo dõi CV</option></select>${phamVi(u)==='all'?`<br><select data-ch="${esc(u.uid)}" style="margin-top:4px">${opt(u.staffId||'')}</select>`:''}`:pvTag(u)}</td>
      <td><small>${Object.values(u.may||{}).map(m=>esc(m.ten)).join('<br>')}</small></td>
      <td style="white-space:nowrap">${lc(u.email)!==lc(O.user.email)?`${AD?`<button class="btn alt sm" type="button" data-ad="${esc(u.uid)}">${qt.includes(lc(u.email))?'Bỏ quản trị':'Cho làm quản trị'}</button> <button class="btn alt sm" type="button" data-dv="${esc(u.uid)}">${dvs.includes(lc(u.email))?'Bỏ người duyệt':'Cho làm người duyệt'}</button> `:''}<button class="btn alt sm" type="button" data-no="${esc(u.uid)}">Khoá</button>`:''}</td></tr>`;
    r.innerHTML=`<div class="kpis"><div><b>${all.length}</b><small>Tài khoản đã duyệt</small></div><div><b>${users.filter(u=>u.trangThai==='cho').length}</b><small>Chờ duyệt</small></div><div><b>${nVps}</b><small>Thành viên chỉ Tân Chi Số</small></div>${AD?`<div><b>${linked.size}/${staff.length||'?'}</b><small>Cán bộ UBND đã có tài khoản</small></div>`:''}${AD?`<div><b>${tong==null?'—':Number(tong).toLocaleString('vi-VN')}</b><small>Lượt truy cập Tân Chi Số</small></div>`:''}</div>
     ${AD?'':`<div class="panel"><p class="note">Bạn là <b>người duyệt thành viên Tân Chi Số</b>: duyệt, khoá tài khoản cán bộ khối Đảng, HĐND, Mặt trận, đoàn thể. Tài khoản bạn duyệt chỉ dùng Tân Chi Số, không vào được dữ liệu app Theo dõi công việc.</p></div>`}
     ${AD?`<div class="panel"><h3>Chế độ đăng nhập: ${O.cfg.batBuoc?'BẮT BUỘC đăng nhập Google':'CHUYỂN TIẾP'}</h3><p class="note">${O.cfg.batBuoc?'Chỉ tài khoản đã duyệt mới xem được dữ liệu chung. Thành viên “Chỉ Tân Chi Số” xem bảng tin, cẩm nang chung, khoá AI chung — không xem dữ liệu app Theo dõi công việc.':'Dữ liệu chung chưa yêu cầu đăng nhập. Khi đủ cán bộ đăng ký, bật chế độ bắt buộc.'}</p><button class="btn ${O.cfg.batBuoc?'alt':''}" id="qt-mode" type="button">${O.cfg.batBuoc?'Trở về chế độ chuyển tiếp':'Bật bắt buộc đăng nhập Google'}</button> <a class="btn alt" href="#t-thongke">Xem thống kê truy cập</a></div>`:''}
     <div class="panel"><div class="row" style="justify-content:space-between;align-items:center"><div class="row"><button class="btn sm ${tab==='cho'?'':'alt'}" data-tab="cho" type="button">Chờ duyệt (${cho.length})</button><button class="btn sm ${tab==='ok'?'':'alt'}" data-tab="ok" type="button">Đã duyệt (${ok.length})</button><button class="btn sm ${tab==='khoa'?'':'alt'}" data-tab="khoa" type="button">Đã khoá (${khoa.length})</button></div>
      <select id="qt-loc"><option value="">Tất cả các khối</option>${Object.entries(KHOI).map(([k,t])=>`<option value="${k}" ${loc===k?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
      ${tab==='cho'?(cho.length?`<ul class="list">${cho.map(choRow).join('')}</ul>`:'<p class="note">Không có yêu cầu mới.</p>'):''}
      ${tab==='ok'?`<div style="overflow:auto"><table class="tk-tb" style="min-width:760px"><tr><th>Người dùng</th><th>Khối / đơn vị</th><th>Phạm vi sử dụng</th><th>Máy</th><th></th></tr>${ok.map(okRow).join('')}</table></div>`:''}
      ${tab==='khoa'?(khoa.length?`<ul class="list">${khoa.map(u=>`<li><span class="n"><b>${esc(u.hoTen||'')}</b> ${tagK(u)}<br><small>${esc(u.email)}</small></span><button class="btn alt sm" type="button" data-un="${esc(u.uid)}">Mở lại (về chờ duyệt)</button></li>`).join('')}</ul>`:'<p class="note">Không có.</p>'):''}</div>
     <div class="panel"><h3>Phạm vi sử dụng</h3><table class="tk-tb"><tr><th></th><th>Thành viên Tân Chi Số</th><th>Cán bộ UBND</th></tr><tr><td>Công cụ xử lý file, AI trên máy</td><td>✓</td><td>✓</td></tr><tr><td>Bảng tin nội bộ, cẩm nang dùng chung, khoá AI chung</td><td>✓</td><td>✓</td></tr><tr><td>Việc được giao, dữ liệu app Theo dõi công việc</td><td>—</td><td>✓ (gắn với tên cán bộ)</td></tr><tr><td>Ai duyệt</td><td>Quản trị hoặc người duyệt</td><td>Quản trị</td></tr></table>
      <p class="note">Người duyệt: quản trị giao cho một người của từng khối (ví dụ Chánh Văn phòng Đảng ủy, Văn phòng UBMTTQ) bằng nút “Cho làm người duyệt” trong danh sách Đã duyệt.</p></div>
     ${AD?`<div class="panel"><h3>Khoá AI dùng chung của xã</h3><p class="note">Đặt một khoá Gemini (và Groq dự phòng) miễn phí để mọi tài khoản <b>đã duyệt</b> dùng thử Trợ lý AI mà không phải tự lấy khoá. Khoá lưu trên Firebase, chỉ tài khoản đã duyệt đọc được. Gói miễn phí giới hạn số lượt chung cho cả xã — người dùng nhiều nên tự lấy khoá riêng.</p>
      <div class="g2"><label class="f">Khoá Gemini (AQ.… hoặc AIza…)<input type="password" id="qt-gk" placeholder="${O.aiChung&&O.aiChung.gemini?'Đã đặt ••••'+esc(O.aiChung.gemini.slice(-4)):'AQ.… hoặc AIza…'}"></label><label class="f">Khoá Groq (gsk_…)<input type="password" id="qt-qk" placeholder="${O.aiChung&&O.aiChung.groq?'Đã đặt ••••'+esc(O.aiChung.groq.slice(-4)):'gsk_...'}"></label><label class="f">Khoá Vivibe (giọng đọc phát thanh — trừ ký tự vào tài khoản chủ khoá)<input type="password" id="qt-vk" placeholder="${O.aiChung&&O.aiChung.vivibe?'Đã đặt ••••'+esc(O.aiChung.vivibe.slice(-4)):'Khoá API Vivibe (lucylab.io)'}"></label></div>
      <div class="row"><button class="btn" type="button" id="qt-aisv">Lưu khoá chung</button><button class="btn alt" type="button" id="qt-aidel">Gỡ khoá chung</button></div><p class="note" id="qt-aist"></p></div>`:''}
     <p class="note">Danh sách tài khoản dùng chung với app Theo dõi công việc (tab Quản trị bên đó cũng quản lý được).</p>`;
    const up=(uid,o)=>db.doc('nguoi-dung/'+uid).update(o);const fail=e=>alert('Không lưu được: '+(e.code==='permission-denied'?'chưa đủ quyền (cần cập nhật quy tắc Firestore cho người duyệt).':e.message||e));
    $$('[data-tab]',r).forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw()});$('#qt-loc',r).onchange=e=>{loc=e.target.value;draw()};
    $$('input[type=radio][name^="pv-"]',r).forEach(x=>x.onchange=()=>{const uid=x.name.slice(3);const sl=$(`[data-st="${uid}"]`,r);if(sl)sl.hidden=x.value!=='all'});
    $$('[data-ok]',r).forEach(b=>b.onclick=async()=>{const uid=b.dataset.ok;const pv=(($(`input[name="pv-${uid}"]:checked`,r)||{}).value)||'vps';const o={trangThai:'duyet',phamVi:pv,duyetBoi:O.user.email,duyetLuc:FV.serverTimestamp()};
      if(pv==='all'){const sid=$(`[data-st="${uid}"]`,r).value;if(!sid){alert('Chọn tên cán bộ UBND để gắn với tài khoản (hoặc chọn “Thành viên Tân Chi Số”).');return}o.staffId=sid}else o.staffId='';
      try{await up(uid,o);draw()}catch(e){fail(e)}});
    $$('[data-no]',r).forEach(b=>b.onclick=async()=>{if(!confirm('Khoá / từ chối tài khoản này?'))return;try{await up(b.dataset.no,{trangThai:'khoa',duyetBoi:O.user.email});draw()}catch(e){fail(e)}});
    $$('[data-un]',r).forEach(b=>b.onclick=async()=>{try{await up(b.dataset.un,{trangThai:'cho'});draw()}catch(e){fail(e)}});
    $$('[data-pv]',r).forEach(sl=>sl.onchange=async()=>{const o={phamVi:sl.value};if(sl.value==='vps')o.staffId='';try{await up(sl.dataset.pv,o);if(sl.dataset.pv===O.user.uid){await refresh();emit()}draw()}catch(e){fail(e)}});
    $$('[data-kh]',r).forEach(sl=>sl.onchange=async()=>{const uid=sl.dataset.kh,u=users.find(x=>x.uid===uid)||{},k=sl.value;const o={khoi:k,donVi:''};
      if(k!=='cq'&&u.trangThai==='duyet'&&phamVi(u)==='all'&&uid!==O.user.uid&&confirm('Chuyển '+(u.hoTen||u.email)+' sang '+KHOI[k]+'.\n\nĐồng thời đổi thành “Chỉ Tân Chi Số” và bỏ gắn với tên cán bộ UBND (không còn xem dữ liệu app Theo dõi công việc)?\n\nOK = đổi luôn · Huỷ = chỉ đổi khối')){o.phamVi='vps';o.staffId=''}
      try{await up(uid,o);if(uid===O.user.uid){await refresh();emit()}draw()}catch(e){fail(e)}});
    $$('[data-dvx]',r).forEach(sl=>sl.onchange=async()=>{try{await up(sl.dataset.dvx,{donVi:sl.value});if(sl.dataset.dvx===O.user.uid){await refresh();emit()}}catch(e){fail(e)}});
    $$('[data-ch]',r).forEach(sl=>sl.onchange=async()=>{await up(sl.dataset.ch,{staffId:sl.value});if(sl.dataset.ch===O.user.uid){await refresh();emit()}});
    $$('[data-ad]',r).forEach(b=>b.onclick=async()=>{const u=users.find(x=>x.uid===b.dataset.ad);const isA=qt.includes(lc(u.email));if(!confirm((isA?'Bỏ quyền quản trị của ':'Cho quyền quản trị cho ')+u.email+'?'))return;await db.doc('cau-hinh/chung').set({quanTri:isA?FV.arrayRemove(u.email):FV.arrayUnion(u.email)},{merge:true});const s2=await db.doc('cau-hinh/chung').get();O.cfg={...O.cfg,...s2.data()};draw()});
    $$('[data-dv]',r).forEach(b=>b.onclick=async()=>{const u=users.find(x=>x.uid===b.dataset.dv);const isD=dvs.includes(lc(u.email));if(!confirm((isD?'Bỏ quyền người duyệt của ':'Cho ')+u.email+(isD?'?':' làm người duyệt thành viên Tân Chi Số (duyệt, khoá tài khoản khối Đảng, HĐND, Mặt trận, đoàn thể)?')))return;await db.doc('cau-hinh/chung').set({duyetVps:isD?FV.arrayRemove(u.email):FV.arrayUnion(u.email)},{merge:true});const s2=await db.doc('cau-hinh/chung').get();O.cfg={...O.cfg,...s2.data()};draw()});
    if(AD){const all2=users.filter(u=>u.trangThai==='duyet');
    $('#qt-mode',r).onclick=async()=>{const on=!O.cfg.batBuoc;if(!confirm(on?`Bật BẮT BUỘC đăng nhập Google?\n${linked.size}/${staff.length} cán bộ UBND và ${nVps} thành viên Tân Chi Số đã có tài khoản được duyệt. Người chưa đăng ký sẽ không xem được dữ liệu chung cho tới khi được duyệt.`:'Trở về chế độ chuyển tiếp?'))return;await db.doc('cau-hinh/chung').set({batBuoc:on},{merge:true});O.cfg.batBuoc=on;draw()};
    $('#qt-aisv',r).onclick=async()=>{const g=$('#qt-gk',r).value.replace(/[\s​ "'`]+/g,''),q=$('#qt-qk',r).value.replace(/[\s​ "'`]+/g,'');if(g&&!/^(AIza|AQ\.)[\w.\-]{20,}$/.test(g)){$('#qt-aist',r).textContent='Khoá Gemini không đúng dạng.';return}if(q&&!/^gsk_\w{20,}$/.test(q)){$('#qt-aist',r).textContent='Khoá Groq không đúng dạng.';return}const vk=$('#qt-vk',r).value.replace(/[\s\u200b\u00a0"'`]+/g,'');if(vk&&vk.length<16){$('#qt-aist',r).textContent='Khoá Vivibe chưa đủ.';return}if(!g&&!q&&!vk){$('#qt-aist',r).textContent='Nhập ít nhất một khoá.';return}
      const o={capNhat:FV.serverTimestamp(),boi:O.user.email};if(g)o.gemini=g;if(q)o.groq=q;if(vk)o.vivibe=vk;try{await db.doc('cau-hinh/ai').set(o,{merge:true});await loadAi();$('#qt-aist',r).textContent='Đã lưu ✓ Mọi tài khoản đã duyệt dùng được Trợ lý AI sau khi tải lại app.';document.dispatchEvent(new Event('tc-online'))}catch(e){$('#qt-aist',r).textContent='Chưa lưu được ('+(e.code||e.message)+'). Cần cập nhật Quy tắc Firestore cho mục cau-hinh/ai — xem firebase/firestore.rules.'}};
    $('#qt-aidel',r).onclick=async()=>{if(!confirm('Gỡ khoá AI dùng chung? Mọi người sẽ phải dùng khoá riêng.'))return;try{await db.doc('cau-hinh/ai').delete();O.aiChung=null;$('#qt-aist',r).textContent='Đã gỡ.'}catch(e){$('#qt-aist',r).textContent='Không gỡ được: '+(e.code||e.message)}};}
  };
  r.innerHTML='<p class="note">Đang kết nối…</p>';O.start().then(()=>draw().catch(e=>{r.innerHTML='<p class="note">Lỗi: '+esc(e.message||e)+'</p>'}));
}});

/* khởi động sau khi trang đã hiện, không làm chậm lần mở đầu */
if(can())addEventListener('load',()=>setTimeout(()=>{if(navigator.onLine!==false)O.start()},1200));
else setTimeout(paint,300);
})();
