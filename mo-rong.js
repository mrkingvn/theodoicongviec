/* ==========================================================================
   MỞ RỘNG — Đăng nhập Google & phân quyền, thống kê truy cập, Bảng tin,
   Báo cáo về một mối, nhận việc liên thông từ "Văn phòng số".
   File này nạp SAU đoạn mã chính; chỉ bọc thêm (không xoá) các hàm sẵn có.
   Quản trị viên đầu tiên: tài khoản Google có UID ghi trong Quy tắc Firestore
   (mục cau-hinh/chung) — tự khởi tạo khi người đó đăng nhập lần đầu.
   ========================================================================== */
(function(){
'use strict';
const PHUT_KHOA_MAC_DINH = 30;

const TCX = window.TCX = {
  cfg: {batBuoc:false, quanTri:[], phutKhoa:PHUT_KHOA_MAC_DINH},
  user: null, ho: null, tong: null,
  posts: [], reports: [], pending: [], users: [], visits: [], days: [],
  prefill: null, locked: false, ready: null
};
const FS = ()=>firebase.firestore;
const ok = typeof firebase!=='undefined' && !CONFIG_CHUA_SET && !!firebase.auth;
const dev = (()=>{try{let d=localStorage.getItem('tcx_dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('tcx_dev',d)}return d}catch(e){return 'x'}})();
const devName = ()=>{const u=navigator.userAgent;const os=/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone/iPad':/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':'Máy khác';const br=/Edg\//.test(u)?'Edge':/Zalo/i.test(u)?'Zalo':/Chrome\//.test(u)?'Chrome':/Firefox/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'Trình duyệt';return os+' · '+br};
const esc = s=>escapeHtml(s==null?'':String(s));
const todayKey = (d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tsStr = v=>{try{const d=v&&v.toDate?v.toDate():v?new Date(v):null;return d&&!isNaN(d)?d.toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}):''}catch(e){return ''}};
const lc = s=>String(s||'').toLowerCase();
const isAdmin = ()=>!!(TCX.user && TCX.user.email && (TCX.cfg.quanTri||[]).map(lc).includes(lc(TCX.user.email)));
TCX.isAdmin = isAdmin;
const googleOk = ()=>!!(TCX.user && TCX.ho && TCX.ho.trangThai==='duyet' && TCX.ho.phamVi!=='vps');
const isLeader = ()=>{const u=getCurrentUser();return !!(u&&(FULL_ACCESS_TITLES.includes(u.chucVu)||u.dept==='ubnd'))};
const isUnitLeader = ()=>{const u=getCurrentUser();return !!(u&&u.chucVu&&u.chucVu!=='Chuyên viên')};

/* ---------------- CSS ---------------- */
const css=document.createElement('style');css.textContent=`
.tcx-banner{background:var(--gold-soft);border:1px solid #e3d3a8;color:#5b4512;border-radius:10px;padding:10px 14px;margin:12px 0;font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.tcx-banner.red{background:var(--red-soft);border-color:#e7c3c8;color:var(--red-dark)}
.tcx-banner.blue{background:var(--blue-soft);border-color:#c5d5e6;color:#1f4266}
.tcx-banner .spacer{flex:1}
.tcx-card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:14px;box-shadow:var(--shadow)}
.tcx-card h3{font-size:15px;margin:0 0 6px}
.tcx-meta{font-size:12px;color:var(--ink-faint)}
.tcx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:14px}
.tcx-kpi{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px}
.tcx-kpi b{display:block;font-size:24px;font-family:'JetBrains Mono',monospace}
.tcx-kpi span{font-size:12px;color:var(--ink-soft)}
.tcx-pill{display:inline-block;font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;background:var(--surface-2);border:1px solid var(--line);color:var(--ink)}
.tcx-pill.tb{background:var(--blue-soft);color:var(--blue)} .tcx-pill.lh{background:var(--gold-soft);color:var(--gold)} .tcx-pill.vb{background:var(--green-soft);color:var(--green)} .tcx-pill.kc{background:var(--red-soft);color:var(--red)}
.tcx-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tcx-g{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#1f1f1f;border:1px solid #dadce0;border-radius:8px;padding:9px 14px;font-weight:600;cursor:pointer;font-family:inherit;font-size:14px}
.tcx-g:hover{background:#f6f8fa}
.tcx-lock{position:fixed;inset:0;z-index:9999;background:rgba(20,27,44,.92);display:flex;align-items:center;justify-content:center;padding:20px}
.tcx-lock .box{background:#fff;border-radius:14px;padding:24px;max-width:360px;width:100%;text-align:center}
.tcx-lock input{font-size:22px;letter-spacing:8px;text-align:center;width:160px;padding:8px;border:1px solid var(--line-strong);border-radius:8px;margin:12px 0}
.tcx-bar{height:8px;border-radius:5px;background:var(--surface-2);overflow:hidden}.tcx-bar i{display:block;height:100%;background:var(--green)}
.tcx-bar.warn i{background:var(--amber)}.tcx-bar.bad i{background:var(--danger)}
.tcx-bc textarea{width:100%;min-height:70px;font-family:inherit}
`;document.head.appendChild(css);

const GICON='<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

/* ---------------- ĐĂNG NHẬP GOOGLE ---------------- */
async function signIn(){
  const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  try{await firebase.auth().signInWithPopup(p)}
  catch(e){
    if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'))return firebase.auth().signInWithRedirect(p);
    if(e&&e.code==='auth/unauthorized-domain'){alert('Tên miền này chưa được cho phép đăng nhập Google. Quản trị cần thêm tên miền trong Firebase > Authentication > Settings > Authorized domains.');return}
    if(e&&e.code==='auth/operation-not-allowed'){alert('Đăng nhập Google chưa được bật trong Firebase (Authentication > Sign-in method > Google).');return}
    if(e&&e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')alert('Không đăng nhập được: '+(e.message||e));
  }
}
async function signOut(msg){
  try{if(TCX.unsubHo)TCX.unsubHo()}catch(e){}
  TCX.ho=null;
  try{await firebase.auth().signOut()}catch(e){}
  _clearCU();
  if(msg)alert(msg);
  if(TCX.cfg.batBuoc||!(state&&firestoreReady))location.reload();   // xoá dữ liệu khỏi bộ nhớ
  else render();
}
TCX.signIn=signIn;TCX.signOut=signOut;

async function loadCfg(){
  try{const s=await db.doc('cau-hinh/chung').get();TCX.cfgExists=s.exists;if(s.exists)TCX.cfg={...TCX.cfg,...s.data()}}catch(e){console.warn('cfg',e)}
}
/* Người đăng nhập đầu tiên có UID khớp Quy tắc sẽ tạo được cấu hình và trở thành quản trị.
   Người khác thử tạo sẽ bị Quy tắc từ chối (bỏ qua lỗi). */
async function bootstrapCfg(){
  if(TCX.cfgExists||!TCX.user||!TCX.user.email)return;
  try{
    await db.doc('cau-hinh/chung').set({batBuoc:false,quanTri:[TCX.user.email],phutKhoa:PHUT_KHOA_MAC_DINH,taoLuc:FS().FieldValue.serverTimestamp()});
    await loadCfg();
  }catch(e){/* không phải quản trị khởi tạo */}
}
async function ensureAdminProfile(){
  if(!isAdmin()||!TCX.user)return;
  const ref=db.doc('nguoi-dung/'+TCX.user.uid);const s=await ref.get().catch(()=>null);
  if(!s||s.exists)return;
  const st=state&&state.staff.find(x=>x.name===SUPER_AUDITOR_NAME);
  await ref.set({email:TCX.user.email,hoTen:TCX.user.displayName||'',staffId:st?st.id:'',deXuatStaffId:'',ghiChu:'Quản trị',trangThai:'duyet',taoLuc:FS().FieldValue.serverTimestamp(),duyetBoi:TCX.user.email,may:{[dev]:{ten:devName(),lan:new Date().toISOString()}}}).catch(e=>console.warn(e));
}
function watchHo(u){
  if(TCX.unsubHo)TCX.unsubHo();
  const ref=db.doc('nguoi-dung/'+u.uid);
  let first=true;
  TCX.unsubHo=ref.onSnapshot(s=>{
    const prev=TCX.ho&&TCX.ho.trangThai;
    TCX.ho=s.exists?s.data():null;
    if(TCX.ho){
      if(TCX.ho.trangThai==='khoa'){signOut('Tài khoản '+u.email+' đã bị khoá hoặc bị từ chối. Liên hệ quản trị.');return}
      if((TCX.ho.thuHoi||[]).includes(dev)){ref.update({thuHoi:FS().FieldValue.arrayRemove(dev)}).catch(()=>{});signOut('Máy này đã bị thu hồi quyền đăng nhập.');return}
      if(first){first=false;ref.update({lanCuoi:FS().FieldValue.serverTimestamp(),['may.'+dev]:{ten:devName(),lan:new Date().toISOString()}}).catch(()=>{})}
      if(TCX.ho.trangThai==='duyet'){
        const s2=state&&state.staff.find(x=>x.id===TCX.ho.staffId);
        if(s2)localStorage.setItem('ubnd_myname',s2.name);
        if(prev&&prev!=='duyet'&&!firestoreReady){location.reload();return}
      }
    }
    if(state&&firestoreReady)softRender(true);
    else if(TCX._lastErr)TCX.onLoadError(TCX._lastErr);
  },e=>console.warn('ho',e));
}

TCX.ready=()=>new Promise(res=>{
  if(!ok){res();return}
  let done=false;
  firebase.auth().getRedirectResult().catch(()=>{});
  firebase.auth().onAuthStateChanged(async u=>{
    TCX.user=u;
    await loadCfg();
    if(u){await bootstrapCfg();watchHo(u)}else{TCX.ho=null;if(TCX.unsubHo)TCX.unsubHo()}
    if(!done){done=true;res();return}
    if(state&&firestoreReady){if(!u&&TCX.cfg.batBuoc){location.reload();return}if(u)setTimeout(ensureAdminProfile,300);startLive(true);render()}
    else if(TCX._lastErr){if(u&&TCX.cfg&&!TCX.cfg.batBuoc)location.reload();else TCX.onLoadError(TCX._lastErr)}
  });
});

/* Lỗi tải dữ liệu khi đang bật bắt buộc đăng nhập → màn hình đăng nhập */
TCX.onLoadError=function(e){
  if(!ok||!(e&&(e.code==='permission-denied'||/permission/i.test(e.message||''))))return false;
  TCX._lastErr=e;
  const u=TCX.user;let body;
  if(!u) body=`<p>Hệ thống đã bật <b>bắt buộc đăng nhập</b> để bảo vệ dữ liệu. Vui lòng đăng nhập bằng tài khoản Google đã được quản trị duyệt (lần đầu: đăng nhập rồi gửi yêu cầu).</p><button class="tcx-g" id="tcx-gin">${GICON} Đăng nhập bằng Google</button>`;
  else if(!TCX.ho) body=`<p>Tài khoản <b>${esc(u.email)}</b> chưa đăng ký sử dụng.</p>${regForm(false)}`;
  else if(TCX.ho.trangThai==='duyet'&&TCX.ho.phamVi==='vps') body=`<p>Tài khoản <b>${esc(u.email)}</b> được duyệt là <b>thành viên Tân Chi Số</b> (khối Đảng, HĐND, Mặt trận, đoàn thể), chưa được cấp quyền xem dữ liệu app Theo dõi công việc. Nếu cần, đề nghị quản trị chuyển phạm vi sang “Tân Chi Số + Theo dõi công việc”.</p><a class="btn" href="https://tanchiso.github.io/">Mở Tân Chi Số</a> <button class="btn" id="tcx-gout">Dùng tài khoản khác</button>`;
  else if(TCX.ho.trangThai==='cho') body=`<p>Tài khoản <b>${esc(u.email)}</b> đã gửi yêu cầu, <b>đang chờ quản trị duyệt</b>. Trang sẽ tự mở khi được duyệt.</p><button class="btn" id="tcx-gout">Dùng tài khoản khác</button>`;
  else body=`<p>Tài khoản <b>${esc(u.email)}</b> chưa xem được dữ liệu. Thử tải lại trang.</p><button class="btn" id="tcx-gout">Dùng tài khoản khác</button> <button class="btn" onclick="location.reload()">Tải lại</button>`;
  document.getElementById('app').innerHTML=`<div class="tcx-card" style="max-width:520px;margin:60px auto;text-align:center"><img src="logo-tanchi.svg" width="72" height="72" alt="Logo xã Tân Chi" style="display:block;margin:0 auto 10px"><h2 style="margin-bottom:8px">Theo dõi &amp; đôn đốc công việc</h2>${body}</div>`;
  bindReg();
  const gi=document.getElementById('tcx-gin');if(gi)gi.onclick=signIn;
  const go=document.getElementById('tcx-gout');if(go)go.onclick=()=>signOut();
  if(u&&TCX.ho&&TCX.ho.trangThai==='duyet'&&TCX.ho.phamVi!=='vps'&&!TCX._rl){TCX._rl=1;setTimeout(()=>location.reload(),800)}
  return true;
};

function regForm(withStaff){
  const opts=withStaff&&state?groupStaffByUnit(state.staff).map(g=>`<optgroup label="${esc(g.unit.name)}">${g.members.map(s=>`<option value="${s.id}">${esc(s.name)} — ${esc(s.chucVu)}</option>`).join('')}</optgroup>`).join(''):'';
  return `<div style="text-align:left;display:grid;gap:8px;margin-top:8px">
   ${withStaff&&opts?`<div class="field"><label>Bạn là cán bộ nào trong danh sách?</label><select id="tcx-reg-staff"><option value="">— Chọn tên của bạn —</option>${opts}</select></div>`:''}
   <div class="field"><label>Họ và tên</label><input id="tcx-reg-name" value="${esc(TCX.user&&TCX.user.displayName||'')}"></div>
   <div class="field"><label>Chức vụ, đơn vị (để quản trị đối chiếu)</label><input id="tcx-reg-note" placeholder="VD: Chuyên viên Phòng Kinh tế"></div>
   <div class="tcx-row"><button class="btn gold" id="tcx-reg-send" type="button">Gửi yêu cầu sử dụng</button><button class="btn" id="tcx-gout2" type="button">Dùng tài khoản khác</button></div></div>`;
}
function bindReg(){
  const b=document.getElementById('tcx-reg-send');if(!b||b._b)return;b._b=1;
  const go=document.getElementById('tcx-gout2');if(go)go.onclick=()=>signOut();
  const sel=document.getElementById('tcx-reg-staff');
  if(sel)sel.onchange=()=>{const s=state.staff.find(x=>x.id===sel.value);if(s){document.getElementById('tcx-reg-name').value=s.name;document.getElementById('tcx-reg-note').value=s.chucVu+' · '+unitShort(s.dept)}};
  b.onclick=async()=>{
    const hoTen=document.getElementById('tcx-reg-name').value.trim();
    if(!hoTen){alert('Vui lòng nhập họ tên.');return}
    const staffId=sel?sel.value:'';
    if(staffId){const s=state.staff.find(x=>x.id===staffId);if(s&&s.pinHash){const p=prompt('Nhập mã PIN hiện tại của '+s.name+' để xác nhận đúng người:','');if(p===null)return;if(simpleHash(p.trim())!==s.pinHash){alert('Sai mã PIN.');return}}}
    try{
      await db.doc('nguoi-dung/'+TCX.user.uid).set({email:TCX.user.email,hoTen,ghiChu:document.getElementById('tcx-reg-note').value.trim(),deXuatStaffId:staffId,staffId:'',trangThai:'cho',taoLuc:FS().FieldValue.serverTimestamp(),may:{[dev]:{ten:devName(),lan:new Date().toISOString()}}});
      modalMode=null;alert('Đã gửi yêu cầu. Quản trị sẽ duyệt và gắn tài khoản với tên cán bộ của bạn.');
      if(state&&firestoreReady)render();
    }catch(e){alert('Không gửi được yêu cầu: '+(e.message||e))}
  };
}

/* ---------------- NGƯỜI DÙNG HIỆN TẠI (bọc hàm gốc) ---------------- */
const _getCU=getCurrentUser, _clearCU=clearCurrentUser;
getCurrentUser=function(){
  if(googleOk()&&state){
    const s=state.staff.find(x=>x.id===TCX.ho.staffId);
    if(s)return {id:s.id,name:s.name,dept:s.dept,chucVu:s.chucVu,google:TCX.user.email};
  }
  if(TCX.cfg.batBuoc)return null;   // bắt buộc Google: không dùng đăng nhập PIN kiểu cũ
  return _getCU();
};

/* ---------------- THANH TRÊN & HỘP ĐĂNG NHẬP ---------------- */
const _topbar=renderTopbar;
renderTopbar=function(){
  let h=_topbar();
  if(!ok)return h;
  const u=getCurrentUser();
  if(TCX.user){
    const st=TCX.ho?TCX.ho.trangThai:'';
    const badge=`<button data-action="tcx-account" title="${esc(TCX.user.email)}">${GICON.replace(/width="18" height="18"/,'width="14" height="14"')} ${st==='duyet'?'Tài khoản':st==='cho'?'Chờ duyệt':'Đăng ký'}</button>`;
    h=h.replace('<div class="topbar-controls">','<div class="topbar-controls">'+badge);
    if(u&&u.google)h=h.replace('<button data-action="logout">🔁 Đổi người dùng</button>','');
  }
  return h;
};
const _login=renderLoginModal;
renderLoginModal=function(){
  if(!ok)return _login();
  if(TCX.user&&!TCX.ho){
    return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Đăng ký sử dụng</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body"><p style="font-size:13px;margin:0">Tài khoản Google: <b>${esc(TCX.user.email)}</b></p>${regForm(true)}</div></div></div>`;
  }
  const gbox=`<div class="tcx-banner blue" style="margin-top:0"><div><b>Đăng nhập bằng Google (khuyên dùng)</b><br><span style="font-size:12px">An toàn hơn mã PIN. Lần đầu sẽ gửi yêu cầu để quản trị duyệt.</span></div><span class="spacer"></span><button class="tcx-g" data-action="tcx-google">${GICON} Đăng nhập</button></div>`;
  if(TCX.cfg.batBuoc){
    return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Đăng nhập</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body">${gbox}<p style="font-size:12.5px;color:var(--ink-soft)">Hệ thống đã chuyển hẳn sang đăng nhập Google; mã PIN chỉ còn dùng để mở khoá nhanh trên máy đã đăng nhập.</p></div></div></div>`;
  }
  return _login().replace('<div class="modal-body">','<div class="modal-body">'+(loginTargetId?'':gbox+'<div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--ink-faint);margin-top:6px">Hoặc chọn tên + mã PIN (cách cũ, sẽ bỏ dần)</div>'));
};
function accountModal(){
  const h=TCX.ho||{};const u=getCurrentUser();
  const may=Object.entries(h.may||{}).sort((a,b)=>String(b[1].lan).localeCompare(String(a[1].lan)));
  return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Tài khoản của tôi</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body">
   <p style="margin:0"><b>${esc(TCX.user.email)}</b> · ${h.trangThai==='duyet'?'<span class="tcx-pill vb">Đã duyệt</span>':h.trangThai==='cho'?'<span class="tcx-pill lh">Chờ duyệt</span>':'<span class="tcx-pill kc">Chưa đăng ký</span>'} ${isAdmin()?'<span class="tcx-pill tb">Quản trị</span>':''}</p>
   ${u?`<p style="margin:0">Cán bộ: <b>${esc(u.name)}</b> — ${esc(u.chucVu)} · ${esc(unitShort(u.dept))}</p>`:h.trangThai==='duyet'?'<p class="tcx-meta">Chưa gắn với tên cán bộ — quản trị sẽ gắn.</p>':''}
   ${!TCX.ho?regForm(true):''}
   ${TCX.ho?`<div class="section-title"><h2 style="font-size:14px">Các máy đang đăng nhập</h2></div>
   ${may.map(([id,m])=>`<div class="tcx-row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${esc(m.ten)} ${id===dev?'<span class="tcx-pill vb">máy này</span>':''}<br><span class="tcx-meta">lần cuối ${esc(tsStr(m.lan))}</span></span>${id!==dev?`<button class="btn small" data-action="tcx-revoke" data-uid="${TCX.user.uid}" data-dev="${id}">Thu hồi</button>`:''}</div>`).join('')||'<p class="tcx-meta">—</p>'}
   <p class="tcx-meta">Mất điện thoại hoặc quên đăng xuất ở máy cơ quan: bấm "Thu hồi", máy đó sẽ tự đăng xuất ngay khi mở trang.</p>`:''}
  </div><div class="modal-foot"><button class="btn danger-outline" data-action="tcx-signout">Đăng xuất Google</button><div class="spacer"></div><button class="btn" data-action="close-modal">Đóng</button></div></div></div>`;
}
const _modal=renderModal;
renderModal=function(){
  if(modalMode==='tcx-account')return accountModal();
  if(modalMode==='tcx-post')return postModal();
  if(modalMode==='tcx-ky')return kyModal();
  if(modalMode==='tcx-approve')return approveModal();
  return _modal();
};

/* ---------------- TAB MỚI ---------------- */
const _tabs=renderTabs;
renderTabs=function(){
  const h=_tabs();if(!ok)return h;
  const u=getCurrentUser();
  const unseen=u?TCX.posts.filter(p=>!(p.daXem||{})[u.id]).length:0;
  const extra=[{id:'bangtin',label:'📢 Bảng tin'+(unseen?` <span class="tcx-pill kc">${unseen}</span>`:'')},{id:'baocao1',label:'🧾 Báo cáo về một mối'}];
  if(isAdmin()||isSuperAuditor())extra.push({id:'thongke',label:'📈 Thống kê'});
  if(isAdmin())extra.push({id:'quantri',label:'🛡️ Quản trị'+(TCX.pending.length?` <span class="tcx-pill kc">${TCX.pending.length}</span>`:'')});
  return h.replace('</nav>',extra.map(t=>`<button class="tab-btn ${uiTab===t.id?'active':''}" data-action="set-tab" data-tab="${t.id}">${t.label}</button>`).join('')+'</nav>');
};
const _content=renderTabContent;
renderTabContent=function(){
  if(!ok)return _content();
  const pre=banners();
  if(uiTab==='bangtin')return pre+renderBangTin();
  if(uiTab==='baocao1')return pre+renderBaoCao();
  if(uiTab==='thongke')return pre+((isAdmin()||isSuperAuditor())?renderThongKe():'');
  if(uiTab==='quantri')return pre+(isAdmin()?renderQuanTri():'');
  return pre+_content();
};
function banners(){
  let h='';
  if(TCX.user&&TCX.ho&&TCX.ho.trangThai==='cho')h+=`<div class="tcx-banner">⏳ Tài khoản Google <b>${esc(TCX.user.email)}</b> đang chờ quản trị duyệt.</div>`;
  if(TCX.user&&!TCX.ho)h+=`<div class="tcx-banner">Bạn đã đăng nhập Google nhưng chưa đăng ký sử dụng. <span class="spacer"></span><button class="btn small gold" data-action="tcx-account">Đăng ký</button></div>`;
  if(!TCX.user&&!TCX.cfg.batBuoc&&_getCU())h+=`<div class="tcx-banner blue">🔐 Sắp chuyển sang đăng nhập bằng Google để bảo vệ dữ liệu. Bạn hãy đăng ký trước (khoảng 1 phút). <span class="spacer"></span><button class="tcx-g" data-action="tcx-google">${GICON} Đăng ký bằng Google</button></div>`;
  const u=getCurrentUser();
  if(u&&state&&uiTab==='overview'){
    const soon=state.tasks.filter(t=>t.month===state.currentMonth&&t.status!=='done'&&[t.chuTri,t.thucHien].includes(u.name)).filter(t=>{const d=daysUntil(t);return d!==null&&d<=3});
    if(soon.length)h+=`<div class="tcx-banner red">⏰ ${esc(u.name)} có <b>${soon.length}</b> việc đến hạn trong 3 ngày hoặc đã quá hạn: ${soon.slice(0,3).map(t=>esc(String(t.noiDung).slice(0,60))).join('; ')}${soon.length>3?'…':''}</div>`;
  }
  return h;
}

/* ---------------- DỮ LIỆU THỜI GIAN THỰC ---------------- */
function startLive(force){
  if(!ok||!firestoreReady)return;
  if(force){['_lp','_lr','_lu'].forEach(k=>{if(TCX[k]){try{TCX[k]()}catch(e){}TCX[k]=null}})}
  if(!TCX._lp)TCX._lp=db.collection('bang-tin').orderBy('ts','desc').limit(60).onSnapshot(q=>{TCX.posts=q.docs.map(d=>({id:d.id,...d.data()}));softRender()},e=>{console.warn('bang-tin',e);TCX._lp=null});
  if(!TCX._lr)TCX._lr=db.collection('bao-cao').orderBy('ts','desc').limit(30).onSnapshot(q=>{TCX.reports=q.docs.map(d=>({id:d.id,...d.data()}));if(uiTab==='baocao1')softRender()},e=>{console.warn('bao-cao',e);TCX._lr=null});
  if(isAdmin()&&!TCX._lu)TCX._lu=db.collection('nguoi-dung').onSnapshot(q=>{TCX.users=q.docs.map(d=>({uid:d.id,...d.data()}));TCX.pending=TCX.users.filter(x=>x.trangThai==='cho');softRender()},e=>{console.warn('nguoi-dung',e);TCX._lu=null});
  if(!TCX._lt)TCX._lt=db.doc('thong-ke/tong').onSnapshot(s=>{TCX.tong=s.exists?s.data().n:null;footCount()},()=>{TCX._lt=null});
}
TCX.startLive=startLive;
function footCount(){if(TCX.tong==null)return;const f=document.querySelector('.foot-note');if(f)f.innerHTML=f.innerHTML.replace(/👁️ [\d.,]+ lượt truy cập/,'👁️ '+Number(TCX.tong).toLocaleString('vi-VN')+' lượt truy cập')}
let rt=0;function softRender(force){
  if(!state||!firestoreReady)return;
  if(!force&&modalMode&&modalMode!=='tcx-account')return; // không làm mất dữ liệu đang nhập
  const a=document.activeElement;if(!force&&a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.closest('#content'))return;
  clearTimeout(rt);rt=setTimeout(()=>{if(state)render()},120);
}
const _after=afterRender;
afterRender=function(){
  _after();
  footCount();
  if(uiTab==='bangtin')markSeen();
  if(uiTab==='thongke')drawStats();
  if(TCX.prefill&&modalMode==='task'){const p=TCX.prefill;TCX.prefill=null;const set=(id,v)=>{const e=document.getElementById(id);if(e&&v)e.value=v};set('f-noidung',p.noiDung);set('f-yeucau',p.yeuCau);set('f-thoihan',p.thoiHan);set('f-linhvuc',p.linhVuc);set('f-ghichu',p.nguon?('Nguồn: '+p.nguon):p.ghiChu);if(/^\d{4}-\d\d-\d\d$/.test(p.han||''))set('f-handoan',p.han)}
  bindReg();
};

/* ---------------- ĐẾM LƯỢT TRUY CẬP (kho riêng, không làm phình dữ liệu chính) ---------------- */
recordVisit=async function(){
  if(CONFIG_CHUA_SET||!db)return;
  try{
    const u=getCurrentUser();
    const who=u?u.name:'Khách (chưa đăng nhập)';const key=u?(u.dept||'khac'):'khach';
    const inc=FS().FieldValue.increment(1);const day=todayKey();
    const tong=await db.doc('thong-ke/tong').get();
    const b=db.batch();
    b.set(db.collection('truy-cap').doc(),{who,dept:u?u.dept:'',khach:!u,ts:FS().FieldValue.serverTimestamp(),tsStr:nowStr(),may:devName(),uid:TCX.user?TCX.user.uid:''});
    b.set(db.doc('thong-ke/'+day),{ngay:day,n:inc,theo:{[key]:inc}},{merge:true});
    if(tong.exists)b.set(db.doc('thong-ke/tong'),{n:inc},{merge:true});
    else b.set(db.doc('thong-ke/tong'),{n:(state.visitCount||0)+1,ngay:'tong'});
    await b.commit();
  }catch(e){console.warn('Lỗi ghi lượt truy cập:',e)}
};
async function loadVisits(){
  TCX._vl=Date.now();
  try{
    const q=await db.collection('truy-cap').orderBy('ts','desc').limit(500).get();
    TCX.visits=q.docs.map(d=>d.data());
    const from=todayKey(new Date(Date.now()-29*864e5));
    const q2=await db.collection('thong-ke').where('ngay','>=',from).get();
    TCX.days=q2.docs.map(d=>d.data()).filter(x=>x.ngay&&/^\d{4}-/.test(x.ngay)&&x.ngay>=from).sort((a,b)=>a.ngay.localeCompare(b.ngay));
    try{const t=await db.doc('thong-ke/vps-tong').get();const c=await db.doc('thong-ke/vps-cong-cu').get();const q3=await db.collection('thong-ke').where('ngay','>=','0vps-'+from).where('ngay','<=','0vps-'+todayKey()).get();TCX.vps={tong:t.exists?t.data().n:0,cc:(c.exists&&c.data().theo)||{},d30:q3.docs.reduce((s,d)=>s+(d.data().n||0),0)}}catch(e){console.warn('vps',e)}
    if(uiTab==='thongke')softRender(true);
  }catch(e){console.warn('visits',e)}
}
renderAccessHistory=function(){return renderThongKe()};

/* ---------------- THỐNG KÊ ---------------- */
function renderThongKe(){
  if(!TCX._vl||Date.now()-TCX._vl>60000)setTimeout(loadVisits,10);
  const legacy=(state.visitLog||[]).map(v=>({who:v.who,tsStr:v.ts,cu:1}));
  const all=[...TCX.visits,...legacy];
  const by=new Map();all.forEach(v=>by.set(v.who,(by.get(v.who)||0)+1));
  const top=[...by.entries()].sort((a,b)=>b[1]-a[1]);
  const d30=TCX.days.reduce((s,d)=>s+(d.n||0),0);const today=(TCX.days.find(d=>d.ngay===todayKey())||{}).n||0;
  const k7=todayKey(new Date(Date.now()-6*864e5));const d7=TCX.days.filter(d=>d.ngay>=k7).reduce((s,d)=>s+(d.n||0),0);
  const theo={};TCX.days.forEach(d=>Object.entries(d.theo||{}).forEach(([k,v])=>theo[k]=(theo[k]||0)+v));
  const unitName=k=>k==='khach'?'Khách (chưa đăng nhập)':(UNITS.find(x=>x.id===k)||DEPARTMENTS.find(x=>x.id===k)||{name:k}).name;
  const mt=state.tasks.filter(t=>t.month===state.currentMonth);
  const perDept=DEPARTMENTS.map(d=>{const l=mt.filter(t=>t.dept===d.id);const done=l.filter(t=>t.status==='done').length;const late=l.filter(t=>isOverdue(t)).length;return {d,n:l.length,done,late,pct:l.length?Math.round(done/l.length*100):0}});
  const size=new Blob([JSON.stringify(state)]).size;const pct=Math.round(size/1048576*100);
  return `<div class="section-title" style="margin-top:0"><h2>📈 Thống kê truy cập &amp; tiến độ</h2><span class="hint">30 ngày gần nhất</span></div>
  <div class="tcx-grid">
   <div class="tcx-kpi"><b>${Number(TCX.tong??state.visitCount??0).toLocaleString('vi-VN')}</b><span>Tổng lượt truy cập</span></div>
   <div class="tcx-kpi"><b>${today}</b><span>Hôm nay</span></div>
   <div class="tcx-kpi"><b>${d7}</b><span>7 ngày qua</span></div>
   <div class="tcx-kpi"><b>${d30}</b><span>30 ngày qua</span></div>
   <div class="tcx-kpi"><b>${by.size}</b><span>Người truy cập khác nhau</span></div>
  </div>
  <div class="tcx-card"><h3>Lượt truy cập theo ngày</h3><canvas id="tcx-ch" height="90"></canvas>${TCX.days.length?'':'<p class="tcx-meta">Số liệu theo ngày bắt đầu được ghi từ phiên bản này.</p>'}</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px">
   <div class="tcx-card"><h3>Theo đơn vị (30 ngày)</h3><table style="width:100%"><tbody>${Object.entries(theo).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(unitName(k))}</td><td class="mono" style="text-align:right">${v}</td></tr>`).join('')||'<tr><td class="tcx-meta">Chưa có số liệu</td></tr>'}</tbody></table></div>
   <div class="tcx-card"><h3>Người dùng thường xuyên</h3><table style="width:100%"><tbody>${top.slice(0,15).map(([w,n])=>`<tr><td>${esc(w)}</td><td class="mono" style="text-align:right">${n}</td></tr>`).join('')}</tbody></table></div>
  </div>
  <div class="tcx-card"><h3>Tiến độ ${esc(monthLabel(state.currentMonth))} theo phòng, ban</h3><div class="table-wrap">
   <table style="width:100%;min-width:520px"><thead><tr><th style="text-align:left">Đơn vị</th><th>Số việc</th><th>Hoàn thành</th><th>Quá hạn</th><th style="width:30%">Tỷ lệ hoàn thành</th></tr></thead><tbody>
   ${perDept.map(r=>`<tr><td>${esc(r.d.name)}</td><td class="mono" style="text-align:center">${r.n}</td><td class="mono" style="text-align:center">${r.done}</td><td class="mono" style="text-align:center;color:${r.late?'var(--danger)':'inherit'}">${r.late}</td><td><div class="tcx-bar ${r.pct<50?'bad':r.pct<80?'warn':''}"><i style="width:${r.pct}%"></i></div><span class="tcx-meta">${r.pct}%</span></td></tr>`).join('')}
   </tbody></table></div></div>
  ${TCX.vps?`<div class="tcx-card"><h3>Tân Chi Số (Văn phòng số)</h3><div class="tcx-grid" style="margin-bottom:6px"><div class="tcx-kpi"><b>${Number(TCX.vps.tong).toLocaleString('vi-VN')}</b><span>Tổng lượt truy cập</span></div><div class="tcx-kpi"><b>${TCX.vps.d30}</b><span>30 ngày qua</span></div></div><p class="tcx-meta">Công cụ dùng nhiều: ${Object.entries(TCX.vps.cc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>esc(k)+' ('+v+')').join(', ')||'—'}</p></div>`:''}
  <div class="tcx-card"><h3>Dung lượng dữ liệu chính</h3><div class="tcx-bar ${pct>80?'bad':pct>60?'warn':''}"><i style="width:${Math.min(pct,100)}%"></i></div><p class="tcx-meta">${(size/1024).toFixed(0)} KB / 1.024 KB (giới hạn của Firebase cho 1 tài liệu) — ${pct}%. ${pct>60?'<b>Sắp đầy:</b> cần lưu trữ bớt các tháng cũ.':'Còn thoải mái.'}</p></div>
  <div class="tcx-card"><h3>Lượt mở trang gần nhất</h3><div class="table-wrap"><table style="min-width:480px"><thead><tr><th style="width:160px">Thời gian</th><th>Người truy cập</th><th>Thiết bị</th></tr></thead><tbody>${all.slice(0,200).map(v=>`<tr><td class="mono" style="font-size:12px">${esc(v.tsStr||tsStr(v.ts))}</td><td>${esc(v.who)}</td><td class="tcx-meta">${esc(v.may||(v.cu?'(số liệu cũ)':''))}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function drawStats(){
  const c=document.getElementById('tcx-ch');if(!c||typeof Chart==='undefined')return;
  if(TCX._chart)TCX._chart.destroy();
  const labels=[],data=[];for(let i=29;i>=0;i--){const k=todayKey(new Date(Date.now()-i*864e5));labels.push(k.slice(8)+'/'+k.slice(5,7));data.push((TCX.days.find(d=>d.ngay===k)||{}).n||0)}
  TCX._chart=new Chart(c,{type:'bar',data:{labels,datasets:[{data,backgroundColor:'#2E5C8A',borderRadius:3}]},options:{animation:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}});
}

/* ---------------- BẢNG TIN NỘI BỘ ---------------- */
const LOAI={tb:'Thông báo',lh:'Lịch họp',vb:'Văn bản cần đọc',kc:'Khẩn'};
function canPost(){return isLeader()||isUnitLeader()||isAdmin()}
function renderBangTin(){
  const u=getCurrentUser();const nStaff=state.staff.length;
  return `<div class="section-title" style="margin-top:0"><h2>📢 Bảng tin nội bộ</h2>${canPost()?'<button class="btn gold" data-action="tcx-newpost">➕ Đăng tin</button>':'<span class="hint">Lãnh đạo UBND và lãnh đạo các đơn vị được đăng tin</span>'}</div>
  ${TCX.posts.length?TCX.posts.map(p=>{const seen=Object.keys(p.daXem||{});const mine=u&&(p.daXem||{})[u.id];
   return `<div class="tcx-card" style="${p.loai==='kc'?'border-color:var(--red)':''}"><div class="tcx-row" style="justify-content:space-between"><span><span class="tcx-pill ${esc(p.loai)}">${LOAI[p.loai]||'Tin'}</span> ${!mine&&u?'<span class="tcx-pill kc">Mới</span>':''}</span><span class="tcx-meta">${esc(p.tacGia)} · ${esc(tsStr(p.ts))}</span></div>
    <h3 style="margin-top:8px">${esc(p.tieuDe)}</h3>${p.ngay?`<p style="margin:4px 0">🗓️ <b>${esc(tsStr(p.ngay))}</b>${p.diaDiem?' · 📍 '+esc(p.diaDiem):''}</p>`:''}
    <div style="white-space:pre-wrap;font-size:13.5px">${esc(p.noiDung)}</div>${p.lienKet&&/^https?:\/\//i.test(p.lienKet)?`<p><a href="${esc(p.lienKet)}" target="_blank" rel="noopener noreferrer">📎 Mở văn bản / liên kết</a></p>`:''}
    <div class="tcx-row" style="justify-content:space-between;margin-top:8px"><span class="tcx-meta" title="${esc(seen.map(id=>(state.staff.find(s=>s.id===id)||{}).name).filter(Boolean).join(', '))}">👁️ Đã xem: ${seen.length}/${nStaff} cán bộ</span>
    ${(isAdmin()||(u&&p.tacGiaId===u.id))?`<button class="btn small danger-outline" data-action="tcx-delpost" data-id="${p.id}">Xoá</button>`:''}</div></div>`}).join(''):'<div class="empty-state"><div class="big">Chưa có tin nào</div>Thông báo, lịch họp chung, văn bản cần đọc sẽ hiện ở đây cho toàn bộ cán bộ.</div>'}`;
}
let seenBusy=false;function markSeen(){
  const u=getCurrentUser();if(!u||seenBusy)return;
  const l=TCX.posts.filter(p=>!(p.daXem||{})[u.id]);if(!l.length)return;seenBusy=true;
  Promise.all(l.map(p=>db.doc('bang-tin/'+p.id).update({['daXem.'+u.id]:new Date().toISOString()}).catch(e=>console.warn(e)))).finally(()=>seenBusy=false);
}
function postModal(){
  return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Đăng tin lên bảng tin</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body">
  <div class="field"><label>Loại tin</label><select id="p-loai">${Object.entries(LOAI).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
  <div class="field"><label>Tiêu đề</label><input id="p-td" placeholder="VD: Họp giao ban tháng 12"></div>
  <div class="field-row"><div class="field"><label>Thời gian (nếu là lịch họp)</label><input type="datetime-local" id="p-ngay"></div><div class="field"><label>Địa điểm</label><input id="p-dd" placeholder="Hội trường UBND xã"></div></div>
  <div class="field"><label>Nội dung</label><textarea id="p-nd" style="min-height:120px"></textarea></div>
  <div class="field"><label>Liên kết văn bản (Google Drive, cổng thông tin…)</label><input id="p-lk" placeholder="https://..."></div>
  </div><div class="modal-foot"><div class="spacer"></div><button class="btn" data-action="close-modal">Huỷ</button><button class="btn gold" data-action="tcx-savepost">Đăng</button></div></div></div>`;
}

/* ---------------- BÁO CÁO VỀ MỘT MỐI ---------------- */
function canCreateKy(){return isLeader()||isAdmin()}
function renderBaoCao(){
  const u=getCurrentUser();
  return `<div class="section-title" style="margin-top:0"><h2>🧾 Báo cáo về một mối</h2>${canCreateKy()?'<button class="btn gold" data-action="tcx-newky">➕ Tạo kỳ báo cáo</button>':''}</div>
  <p style="font-size:12.5px;color:var(--ink-soft);margin:-4px 0 12px">Lãnh đạo tạo kỳ báo cáo với các mục cần báo cáo; từng phòng, ban điền vào; hệ thống tự tổng hợp thành bảng chung toàn xã.</p>
  ${TCX.reports.length?TCX.reports.map(r=>{
    const depts=DEPARTMENTS.filter(d=>(r.donVi||[]).includes(d.id));const tl=r.traLoi||{};
    const doneN=depts.filter(d=>tl[d.id]).length;const late=r.han&&new Date(r.han+'T23:59')<new Date();
    const open=TCX.openKy===r.id;
    return `<div class="tcx-card"><div class="tcx-row" style="justify-content:space-between"><div><h3>${esc(r.tieuDe)}</h3><span class="tcx-meta">Hạn: <b style="color:${late&&doneN<depts.length?'var(--danger)':'inherit'}">${esc(r.han?formatVNDate(r.han):'—')}</b> · ${doneN}/${depts.length} đơn vị đã gửi · tạo bởi ${esc(r.tao)}</span></div>
    <div class="tcx-row"><button class="btn small" data-action="tcx-openky" data-id="${r.id}">${open?'Thu gọn':'Mở'}</button>${open?`<button class="btn small" data-action="tcx-kyxls" data-id="${r.id}">⬇️ Excel tổng hợp</button><button class="btn small" data-action="tcx-kycopy" data-id="${r.id}">📋 Sao chép</button>`:''}${(isAdmin()||(u&&r.taoId===u.id))?`<button class="btn small danger-outline" data-action="tcx-delky" data-id="${r.id}">Xoá</button>`:''}</div></div>
    <div class="tcx-bar" style="margin-top:8px"><i style="width:${depts.length?doneN/depts.length*100:0}%"></i></div>
    ${open?`<div class="table-wrap" style="margin-top:10px"><table style="min-width:700px"><thead><tr><th style="width:150px">Đơn vị</th>${(r.muc||[]).map(m=>`<th>${esc(m)}</th>`).join('')}<th style="width:130px">Người gửi</th></tr></thead><tbody>
    ${depts.map(d=>{const a=tl[d.id];const mine=canEditDept(d.id);
      return a&&!(mine&&TCX.editKy===r.id+d.id)?`<tr><td><b>${esc(d.short)}</b></td>${(r.muc||[]).map((m,i)=>`<td style="white-space:pre-wrap;font-size:13px">${esc((a.v||[])[i])}</td>`).join('')}<td class="tcx-meta">${esc(a.nguoi)}<br>${esc(a.luc)}${mine?`<br><button class="btn small" data-action="tcx-editky" data-k="${r.id+d.id}">Sửa</button>`:''}</td></tr>`
      :mine?`<tr class="tcx-bc"><td><b>${esc(d.short)}</b></td>${(r.muc||[]).map((m,i)=>`<td><textarea id="bc-${r.id}-${d.id}-${i}">${esc(a?(a.v||[])[i]:'')}</textarea></td>`).join('')}<td><button class="btn small gold" data-action="tcx-sendbc" data-id="${r.id}" data-dept="${d.id}">Gửi</button></td></tr>`
      :`<tr><td><b>${esc(d.short)}</b></td><td colspan="${(r.muc||[]).length+1}" class="tcx-meta">Chưa gửi</td></tr>`}).join('')}
    </tbody></table></div>`:''}</div>`}).join(''):'<div class="empty-state"><div class="big">Chưa có kỳ báo cáo nào</div>Ví dụ: "Báo cáo kết quả tháng 12" với các mục "Kết quả nổi bật", "Tồn tại, vướng mắc", "Nhiệm vụ tháng tới".</div>'}`;
}
function kyModal(){
  return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Tạo kỳ báo cáo</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body">
  <div class="field"><label>Tên báo cáo</label><input id="k-td" placeholder="VD: Báo cáo kết quả công tác tháng 12/2026"></div>
  <div class="field"><label>Hạn gửi</label><input type="date" id="k-han"></div>
  <div class="field"><label>Các mục cần báo cáo (mỗi dòng 1 mục)</label><textarea id="k-muc" style="min-height:100px">Kết quả nổi bật
Tồn tại, khó khăn, vướng mắc
Kiến nghị, đề xuất
Nhiệm vụ trọng tâm kỳ tới</textarea></div>
  <div class="field"><label>Đơn vị phải báo cáo</label><div>${DEPARTMENTS.map(d=>`<label style="display:inline-flex;gap:6px;margin:0 12px 6px 0;font-weight:500"><input type="checkbox" class="k-dv" value="${d.id}" checked> ${esc(d.short)}</label>`).join('')}</div></div>
  <div class="field"><label style="font-weight:500"><input type="checkbox" id="k-tin" checked> Đăng thông báo lên Bảng tin</label></div>
  </div><div class="modal-foot"><div class="spacer"></div><button class="btn" data-action="close-modal">Huỷ</button><button class="btn gold" data-action="tcx-saveky">Tạo</button></div></div></div>`;
}
function kyAOA(r){
  const depts=DEPARTMENTS.filter(d=>(r.donVi||[]).includes(d.id));const tl=r.traLoi||{};
  return [[r.tieuDe],[],['Đơn vị',...(r.muc||[]),'Người gửi','Thời gian'],...depts.map(d=>{const a=tl[d.id];return [d.name,...(r.muc||[]).map((m,i)=>a?(a.v||[])[i]||'':''),a?a.nguoi:'Chưa gửi',a?a.luc:'']})];
}

/* ---------------- QUẢN TRỊ ---------------- */
function renderQuanTri(){
  const cfg=TCX.cfg;const users=TCX.users;
  const ok_=users.filter(x=>x.trangThai==='duyet');const vpsN=ok_.filter(x=>x.phamVi==='vps').length;const linked=new Set(ok_.map(x=>x.staffId).filter(Boolean));
  const notReg=state.staff.filter(s=>!linked.has(s.id));
  const qt=(cfg.quanTri||[]).map(lc);
  return `<div class="section-title" style="margin-top:0"><h2>🛡️ Quản trị tài khoản &amp; bảo mật</h2></div>
  <div class="tcx-card" style="border-color:${cfg.batBuoc?'var(--green)':'var(--gold)'}"><h3>Chế độ đăng nhập: ${cfg.batBuoc?'<span class="tcx-pill vb">BẮT BUỘC đăng nhập Google</span>':'<span class="tcx-pill lh">CHUYỂN TIẾP — vẫn cho mã PIN cũ</span>'}</h3>
   <p style="font-size:13px">${cfg.batBuoc?'Chỉ tài khoản Google đã duyệt mới xem và sửa được dữ liệu. Người ngoài có địa chỉ trang cũng không đọc được.':'Ai có địa chỉ trang vẫn xem được dữ liệu như trước. Hãy để mọi cán bộ đăng ký Google; khi đủ thì bật chế độ bắt buộc.'}</p>
   <p class="tcx-meta">Đã duyệt ${ok_.length} tài khoản (${vpsN} thành viên chỉ dùng Tân Chi Số), gắn được ${linked.size}/${state.staff.length} cán bộ.${notReg.length?' Chưa đăng ký: '+notReg.slice(0,15).map(s=>esc(s.name)).join(', ')+(notReg.length>15?'…':''):''}</p>
   <div class="tcx-row"><button class="btn ${cfg.batBuoc?'':'gold'}" data-action="tcx-mode">${cfg.batBuoc?'Tạm trở về chế độ chuyển tiếp':'🔒 Bật bắt buộc đăng nhập Google'}</button>
   <span class="tcx-meta">Tự khoá màn hình sau <input type="number" id="q-phut" min="5" max="480" value="${cfg.phutKhoa||PHUT_KHOA_MAC_DINH}" style="width:64px"> phút không thao tác</span> <button class="btn small" data-action="tcx-savephut">Lưu</button></div></div>
  <div class="tcx-card"><h3>Yêu cầu chờ duyệt (${TCX.pending.length})</h3>
   ${TCX.pending.map(x=>`<div class="tcx-row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><span><b>${esc(x.hoTen)}</b> · ${esc(x.email)}<br><span class="tcx-meta">${esc(x.ghiChu)} · ${esc(tsStr(x.taoLuc))}${x.deXuatStaffId?' · tự chọn: '+esc((state.staff.find(s=>s.id===x.deXuatStaffId)||{}).name||''):''}</span></span>
    <span class="tcx-row"><button class="btn small gold" data-action="tcx-approve" data-uid="${x.uid}">Duyệt</button><button class="btn small danger-outline" data-action="tcx-lock" data-uid="${x.uid}">Từ chối</button></span></div>`).join('')||'<p class="tcx-meta">Không có yêu cầu mới.</p>'}</div>
  <div class="tcx-card"><h3>Tài khoản đã duyệt (${ok_.length})</h3><div class="table-wrap"><table style="min-width:760px"><thead><tr><th>Email</th><th>Cán bộ</th><th>Lần cuối</th><th>Thiết bị</th><th></th></tr></thead><tbody>
   ${ok_.map(x=>{const s=state.staff.find(y=>y.id===x.staffId);const isA=qt.includes(lc(x.email));return `<tr><td>${esc(x.email)} ${isA?'<span class="tcx-pill tb">Quản trị</span>':''}</td><td>${x.phamVi==='vps'?'<span class="tcx-pill tb">Thành viên Tân Chi Số</span><br><span class="tcx-meta">'+esc(x.hoTen||'')+(x.chucVu?' · '+esc(x.chucVu):'')+' — không xem dữ liệu app này. Bấm “Sửa” để gắn cán bộ UBND.</span>':s?esc(s.name)+'<br><span class="tcx-meta">'+esc(s.chucVu)+' · '+esc(unitShort(s.dept))+'</span>':'<span class="tcx-pill kc">Chưa gắn</span>'}</td><td class="tcx-meta">${esc(tsStr(x.lanCuoi))}</td>
   <td class="tcx-meta">${Object.entries(x.may||{}).map(([id,m])=>`${esc(m.ten)} <a href="#" data-action="tcx-revoke" data-uid="${x.uid}" data-dev="${esc(id)}">thu hồi</a>`).join('<br>')}</td>
   <td style="white-space:nowrap"><button class="btn small" data-action="tcx-approve" data-uid="${x.uid}">Sửa</button> ${lc(x.email)!==lc(TCX.user.email)?`<button class="btn small" data-action="tcx-admin" data-uid="${x.uid}">${isA?'Bỏ quản trị':'Cho làm quản trị'}</button> <button class="btn small danger-outline" data-action="tcx-lock" data-uid="${x.uid}">Khoá</button>`:''}</td></tr>`}).join('')}
   </tbody></table></div>
   ${users.filter(x=>x.trangThai==='khoa').length?`<p class="tcx-meta">Đã khoá/từ chối: ${users.filter(x=>x.trangThai==='khoa').map(x=>`${esc(x.email)} <a href="#" data-action="tcx-unlock" data-uid="${x.uid}">mở lại</a>`).join(' · ')}</p>`:''}</div>
  <div class="tcx-card"><h3>Hướng dẫn chuyển đổi</h3><ol style="font-size:13px;margin:0;padding-left:18px"><li>Đăng tin lên Bảng tin: mọi cán bộ mở trang → bấm <b>Đăng ký bằng Google</b> → chọn đúng tên mình (nhập mã PIN nếu đã có).</li><li>Quản trị vào mục này bấm <b>Duyệt</b>, kiểm tra đã gắn đúng cán bộ.</li><li>Khi đã đủ người, bấm <b>Bật bắt buộc đăng nhập Google</b>. Ai chưa đăng ký vẫn đăng ký được, chỉ là phải chờ duyệt mới xem dữ liệu.</li><li>Nếu có trục trặc, bấm "Tạm trở về chế độ chuyển tiếp" — dữ liệu không bị ảnh hưởng.</li></ol></div>`;
}
function approveModal(){
  const x=TCX.users.find(y=>y.uid===TCX.apUid);if(!x)return '';
  const sel=x.staffId||x.deXuatStaffId||'';
  const opts=groupStaffByUnit(state.staff).map(g=>`<optgroup label="${esc(g.unit.name)}">${g.members.map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${esc(s.name)} — ${esc(s.chucVu)}</option>`).join('')}</optgroup>`).join('');
  return `<div class="modal-overlay" data-action="close-modal-overlay"><div class="modal"><div class="modal-head"><h3>Duyệt tài khoản</h3><button class="modal-close" data-action="close-modal">×</button></div><div class="modal-body">
   <p style="margin:0"><b>${esc(x.hoTen)}</b> · ${esc(x.email)}<br><span class="tcx-meta">${esc(x.ghiChu)}</span></p>
   <div class="field"><label>Gắn với cán bộ (quyết định quyền sửa theo chức danh, đơn vị)</label><select id="ap-staff"><option value="">— Chọn cán bộ —</option>${opts}</select></div>
  </div><div class="modal-foot"><div class="spacer"></div><button class="btn" data-action="close-modal">Huỷ</button><button class="btn gold" data-action="tcx-doapprove" data-uid="${x.uid}">Duyệt</button></div></div></div>`;
}

/* ---------------- KHOÁ MÀN HÌNH KHI KHÔNG THAO TÁC ---------------- */
let last=Date.now();['click','keydown','touchstart','scroll','mousemove'].forEach(ev=>addEventListener(ev,()=>{if(!TCX.locked)last=Date.now()},{passive:true}));
TCX._idle=()=>{
  const u=getCurrentUser();if(!u||TCX.locked)return;
  const lim=(TCX.cfg.phutKhoa||PHUT_KHOA_MAC_DINH)*60000;
  if(Date.now()-last<lim)return;
  const s=state&&state.staff.find(x=>x.id===u.id);
  if(s&&s.pinHash)showLock(s);
  else if(u.google)last=Date.now();       // chưa đặt PIN: giữ đăng nhập Google
  else{_clearCU();render()}               // cách cũ: tự thoát về chế độ khách
};
setInterval(TCX._idle,20000);
TCX._setLast=v=>{last=v};
function showLock(s){
  TCX.locked=true;const d=document.createElement('div');d.className='tcx-lock';
  d.innerHTML=`<div class="box"><div style="font-size:30px">🔒</div><h3>Màn hình đã khoá</h3><p class="tcx-meta">Không thao tác quá ${TCX.cfg.phutKhoa||PHUT_KHOA_MAC_DINH} phút. Nhập mã PIN của <b>${esc(s.name)}</b> để tiếp tục.</p><input type="password" inputmode="numeric" maxlength="4" id="tcx-pin"><div class="tcx-row" style="justify-content:center"><button class="btn gold" id="tcx-unl">Mở khoá</button><button class="btn" id="tcx-out">Đăng xuất</button></div><p class="tcx-meta" id="tcx-perr"></p></div>`;
  document.body.appendChild(d);const i=d.querySelector('#tcx-pin');i.focus();
  let tries=0;
  const done=()=>{d.remove();TCX.locked=false;last=Date.now()};
  const go=()=>{if(simpleHash(i.value.trim())===s.pinHash)done();else{tries++;i.value='';d.querySelector('#tcx-perr').textContent='Sai mã PIN ('+tries+'/5).';if(tries>=5){done();if(TCX.user)signOut('Nhập sai quá 5 lần — đã đăng xuất.');else{_clearCU();render()}}}};
  d.querySelector('#tcx-unl').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};
  d.querySelector('#tcx-out').onclick=()=>{done();if(TCX.user)signOut();else{_clearCU();render()}};
}

/* ---------------- NHẬN VIỆC LIÊN THÔNG (#giao=...) ---------------- */
function readGiao(){
  const m=location.hash.match(/[#&]giao=([^&]+)/);if(!m)return null;
  try{const b=m[1].replace(/-/g,'+').replace(/_/g,'/');const bin=atob(b);const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));const j=JSON.parse(new TextDecoder().decode(bytes));history.replaceState(null,'',location.pathname+location.search);return j}catch(e){console.warn('giao',e);return null}
}
TCX.giao=readGiao();
addEventListener('hashchange',()=>{const g=readGiao();if(!g)return;if(firestoreReady){TCX.giaoQueue=(Array.isArray(g.viec)?g.viec:[g]).filter(x=>x&&x.noiDung).slice(0,30);showGiao()}else TCX.giao=g});
TCX.afterInit=function(){
  startLive();setTimeout(ensureAdminProfile,500);
  const g=TCX.giao;if(!g)return;TCX.giao=null;
  TCX.giaoQueue=(Array.isArray(g.viec)?g.viec:[g]).filter(x=>x&&x.noiDung).slice(0,30);showGiao();
};
function showGiao(){
  const q=TCX.giaoQueue;if(!q||!q.length)return;
  if(!getCurrentUser()){
    const b=document.createElement('div');b.className='tcx-banner';b.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:900;box-shadow:var(--shadow)';
    b.innerHTML=`📥 Có ${q.length} công việc gửi sang từ Văn phòng số. Hãy <b>đăng nhập</b> để thêm vào danh sách theo dõi. <span class="spacer"></span><button class="btn small gold">Đăng nhập</button>`;
    b.querySelector('button').onclick=()=>{b.remove();modalMode='login';render();const w=setInterval(()=>{if(getCurrentUser()){clearInterval(w);showGiao()}},800)};
    document.body.appendChild(b);return;
  }
  const allowed=DEPARTMENTS.filter(d=>canEditDept(d.id));
  if(!allowed.length){alert('Tài khoản của bạn không có quyền thêm công việc.');TCX.giaoQueue=[];return}
  const g=q.shift();const dept=DEPARTMENTS.find(d=>d.id===g.dept);
  editingTaskId=null;modalMinhChung=[];modalDeptDefault=dept&&canEditDept(dept.id)?dept.id:allowed[0].id;
  TCX.prefill=g;modalMode='task';render();
  if(q.length){const w=setInterval(()=>{if(modalMode!=='task'){clearInterval(w);if(confirm('Còn '+q.length+' công việc nữa gửi từ Văn phòng số. Thêm tiếp?'))showGiao();else TCX.giaoQueue=[]}},600)}
}

/* ---------------- XỬ LÝ NÚT BẤM ---------------- */
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action;if(!a.startsWith('tcx-'))return;
  e.preventDefault();e.stopPropagation();
  const FV=FS().FieldValue;
  try{
  if(a==='tcx-google'){modalMode=null;if(state&&firestoreReady)render();await signIn();return}
  if(a==='tcx-account'){if(!TCX.user){await signIn();return}modalMode='tcx-account';render();return}
  if(a==='tcx-signout'){modalMode=null;await signOut();return}
  if(a==='tcx-revoke'){if(!confirm('Thu hồi đăng nhập trên máy này?'))return;await db.doc('nguoi-dung/'+el.dataset.uid).update({thuHoi:FV.arrayUnion(el.dataset.dev),['may.'+el.dataset.dev]:FV.delete()});return}
  if(a==='tcx-newpost'){modalMode='tcx-post';render();return}
  if(a==='tcx-savepost'){
    const u=getCurrentUser();const td=document.getElementById('p-td').value.trim();const nd=document.getElementById('p-nd').value.trim();
    if(!td){alert('Nhập tiêu đề.');return}
    const lk=document.getElementById('p-lk').value.trim();if(lk&&!/^https?:\/\//i.test(lk)){alert('Liên kết phải bắt đầu bằng http:// hoặc https://');return}
    await db.collection('bang-tin').add({loai:document.getElementById('p-loai').value,tieuDe:td,noiDung:nd,ngay:document.getElementById('p-ngay').value,diaDiem:document.getElementById('p-dd').value.trim(),lienKet:lk,tacGia:u?u.name:getMyName(),tacGiaId:u?u.id:'',uid:TCX.user?TCX.user.uid:'',ts:FV.serverTimestamp(),daXem:u?{[u.id]:new Date().toISOString()}:{}});
    modalMode=null;uiTab='bangtin';render();return}
  if(a==='tcx-delpost'){if(confirm('Xoá tin này?'))await db.doc('bang-tin/'+el.dataset.id).delete();return}
  if(a==='tcx-newky'){modalMode='tcx-ky';render();return}
  if(a==='tcx-saveky'){
    const u=getCurrentUser();const td=document.getElementById('k-td').value.trim();const muc=document.getElementById('k-muc').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,12);
    const dv=[...document.querySelectorAll('.k-dv:checked')].map(x=>x.value);const han=document.getElementById('k-han').value;
    if(!td||!muc.length||!dv.length){alert('Nhập tên báo cáo, ít nhất 1 mục và chọn đơn vị.');return}
    const r=await db.collection('bao-cao').add({tieuDe:td,han,muc,donVi:dv,traLoi:{},tao:u?u.name:getMyName(),taoId:u?u.id:'',uid:TCX.user?TCX.user.uid:'',ts:FV.serverTimestamp()});
    if(document.getElementById('k-tin').checked)await db.collection('bang-tin').add({loai:'vb',tieuDe:'Yêu cầu báo cáo: '+td,noiDung:'Hạn gửi: '+(han?formatVNDate(han):'—')+'\nCác mục: '+muc.join('; ')+'\nCác phòng, ban điền tại tab "Báo cáo về một mối".',ngay:'',diaDiem:'',lienKet:'',tacGia:u?u.name:getMyName(),tacGiaId:u?u.id:'',uid:TCX.user?TCX.user.uid:'',ts:FV.serverTimestamp(),daXem:{}});
    TCX.openKy=r.id;modalMode=null;uiTab='baocao1';render();return}
  if(a==='tcx-openky'){TCX.openKy=TCX.openKy===el.dataset.id?null:el.dataset.id;render();return}
  if(a==='tcx-editky'){TCX.editKy=el.dataset.k;render();return}
  if(a==='tcx-sendbc'){
    const r=TCX.reports.find(x=>x.id===el.dataset.id);const d=el.dataset.dept;if(!r||!canEditDept(d)){alert('Bạn không có quyền gửi báo cáo cho đơn vị này.');return}
    const v=(r.muc||[]).map((m,i)=>document.getElementById(`bc-${r.id}-${d}-${i}`).value.trim());
    await db.doc('bao-cao/'+r.id).update({['traLoi.'+d]:{v,nguoi:getMyName(),luc:nowStr()}});
    TCX.editKy=null;render();return}
  if(a==='tcx-delky'){if(confirm('Xoá kỳ báo cáo này cùng toàn bộ nội dung các đơn vị đã gửi?'))await db.doc('bao-cao/'+el.dataset.id).delete();return}
  if(a==='tcx-kyxls'||a==='tcx-kycopy'){
    const r=TCX.reports.find(x=>x.id===el.dataset.id);if(!r)return;const aoa=kyAOA(r);
    if(a==='tcx-kycopy'){await navigator.clipboard.writeText(aoa.map(row=>row.map(c=>String(c).replace(/\s*\n\s*/g,' ')).join('\t')).join('\n'));el.textContent='✓ Đã chép';return}
    if(typeof XLSX==='undefined'){alert('Chưa tải được thư viện Excel.');return}
    const wb=XLSX.utils.book_new();const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:30},...(r.muc||[]).map(()=>({wch:40})),{wch:20},{wch:16}];XLSX.utils.book_append_sheet(wb,ws,'Tổng hợp');XLSX.writeFile(wb,(r.tieuDe||'bao-cao').replace(/[\\/:*?"<>|]/g,'')+'.xlsx');return}
  if(a==='tcx-mode'){
    const on=!TCX.cfg.batBuoc;
    const linked=new Set(TCX.users.filter(x=>x.trangThai==='duyet').map(x=>x.staffId).filter(Boolean));
    if(on&&!confirm(`Bật BẮT BUỘC đăng nhập Google?\n\n• ${linked.size}/${state.staff.length} cán bộ đã có tài khoản được duyệt.\n• Người chưa đăng ký sẽ không xem được dữ liệu cho tới khi được duyệt.\n• Có thể tắt lại bất cứ lúc nào.`))return;
    if(!on&&!confirm('Trở về chế độ chuyển tiếp? Ai có địa chỉ trang sẽ xem được dữ liệu như trước.'))return;
    await db.doc('cau-hinh/chung').set({batBuoc:on},{merge:true});TCX.cfg.batBuoc=on;logActivity(on?'Bật bắt buộc đăng nhập Google':'Tắt bắt buộc đăng nhập Google','');await persist();render();return}
  if(a==='tcx-savephut'){const n=Math.max(5,Math.min(480,parseInt(document.getElementById('q-phut').value,10)||30));await db.doc('cau-hinh/chung').set({phutKhoa:n},{merge:true});TCX.cfg.phutKhoa=n;el.textContent='✓ Đã lưu';return}
  if(a==='tcx-approve'){TCX.apUid=el.dataset.uid;modalMode='tcx-approve';render();return}
  if(a==='tcx-doapprove'){
    const sid=document.getElementById('ap-staff').value;if(!sid){alert('Chọn cán bộ để gắn.');return}
    const dup=TCX.users.find(y=>y.uid!==el.dataset.uid&&y.trangThai==='duyet'&&y.staffId===sid);
    if(dup&&!confirm('Cán bộ này đã gắn với '+dup.email+'. Vẫn gắn thêm tài khoản này?'))return;
    await db.doc('nguoi-dung/'+el.dataset.uid).update({trangThai:'duyet',phamVi:'all',staffId:sid,duyetBoi:TCX.user.email,duyetLuc:FV.serverTimestamp()});
    const s=state.staff.find(y=>y.id===sid);logActivity('Duyệt tài khoản Google',s?s.name:'');persist();
    modalMode=null;render();return}
  if(a==='tcx-lock'){if(!confirm('Khoá / từ chối tài khoản này? Người dùng sẽ bị đăng xuất.'))return;await db.doc('nguoi-dung/'+el.dataset.uid).update({trangThai:'khoa'});return}
  if(a==='tcx-unlock'){await db.doc('nguoi-dung/'+el.dataset.uid).update({trangThai:'cho'});return}
  if(a==='tcx-admin'){const x=TCX.users.find(y=>y.uid===el.dataset.uid);if(!x)return;const em=x.email;const isA=(TCX.cfg.quanTri||[]).map(lc).includes(lc(em));if(!confirm((isA?'Bỏ quyền quản trị của ':'Cho quyền quản trị cho ')+em+'?'))return;await db.doc('cau-hinh/chung').set({quanTri:isA?FV.arrayRemove(em):FV.arrayUnion(em)},{merge:true});await loadCfg();render();return}
  }catch(err){console.error(err);alert('Không thực hiện được: '+(err&&err.code==='permission-denied'?'không có quyền (kiểm tra đăng nhập / quy tắc bảo mật).':(err&&err.message||err)))}
},true);

})();
