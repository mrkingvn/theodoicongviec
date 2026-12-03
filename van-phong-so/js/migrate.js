/* Chuyển Tân Chi Số sang địa chỉ mới https://tanchiso.github.io/ và mang theo dữ liệu lưu trên máy.
   Dữ liệu chỉ đi giữa hai cửa sổ của chính người dùng (postMessage, kiểm tra nguồn gốc), không qua máy chủ. */
(function(){
'use strict';
const NEW_ORIGIN='https://tanchiso.github.io',NEW_URL=NEW_ORIGIN+'/';
const OLD_ORIGIN='https://mrkingvn.github.io';
const KEEP=k=>/^(tanchi-|vps-|tcx_)/.test(k)&&k!=='vps-da-chuyen';
const here=location.origin;
const isOld=here===OLD_ORIGIN&&/\/van-phong-so\//.test(location.pathname);
const isNew=here===NEW_ORIGIN;
if(/Electron/.test(navigator.userAgent)||(!isOld&&!isNew))return;

function dump(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(KEEP(k))o[k]=localStorage.getItem(k)}return o}
const hasData=d=>Object.keys(d).some(k=>!/^(tanchi-cfg|vps-tour|vps-nhac-last|tanchi-recent)$/.test(k));

/* ----- địa chỉ cũ: mời chuyển sang địa chỉ mới ----- */
if(isOld){
  const d=dump();
  let done=false;try{done=localStorage.getItem('vps-da-chuyen')==='1'}catch(e){}
  if(!hasData(d)&&!/[?&]o=1/.test(location.search)){location.replace(NEW_URL+location.hash);return}
  const show=()=>{
    const b=document.createElement('div');b.id='mig-bar';
    b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:9999;background:#B3121C;color:#fff;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font:14px/1.4 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 2px 10px #0004';
    b.innerHTML=`<span style="flex:1;min-width:220px"><b>Tân Chi Số đã chuyển sang địa chỉ mới: tanchiso.github.io</b><br>${done?'Dữ liệu trên máy này đã được chuyển. Hãy dùng địa chỉ mới.':'Bấm nút bên phải để mở địa chỉ mới và mang theo dữ liệu đang lưu trên máy này (việc cần làm, sổ tay, danh bạ, cài đặt…).'}</span>
      <button type="button" id="mig-go" style="background:#F6CD52;color:#5a0a10;border:0;border-radius:8px;padding:9px 14px;font:inherit;font-weight:700;cursor:pointer">${done?'Mở địa chỉ mới':'Chuyển sang, mang theo dữ liệu'}</button>`;
    document.body.append(b);document.body.style.paddingTop=b.offsetHeight+'px';
    const st=t=>{b.querySelector('span').innerHTML='<b>'+t+'</b>'};
    b.querySelector('#mig-go').onclick=()=>{
      if(done){location.href=NEW_URL;return}
      const w=window.open(NEW_URL+'?nhan=1','tanchi');
      if(!w){st('Trình duyệt chặn cửa sổ mới — hãy cho phép cửa sổ bật lên rồi bấm lại.');return}
      st('Đang chuyển dữ liệu…');
      const on=e=>{if(e.origin!==NEW_ORIGIN||e.source!==w)return;
        if(e.data&&e.data.t==='vps-ready')w.postMessage({t:'vps-data',v:1,data:dump()},NEW_ORIGIN);
        if(e.data&&e.data.t==='vps-ok'){removeEventListener('message',on);try{localStorage.setItem('vps-da-chuyen','1')}catch(x){}
          done=true;b.querySelector('#mig-go').textContent='Mở địa chỉ mới';st('Đã chuyển '+e.data.n+' mục dữ liệu. Từ nay hãy dùng địa chỉ tanchiso.github.io (cài lại app ra màn hình chính nếu cần).')}};
      addEventListener('message',on)};
  };
  if(document.body)show();else addEventListener('DOMContentLoaded',show);
}

/* ----- địa chỉ mới: nhận dữ liệu từ cửa sổ địa chỉ cũ ----- */
if(isNew&&/[?&]nhan=1/.test(location.search)&&window.opener){
  const on=e=>{if(e.origin!==OLD_ORIGIN||e.source!==window.opener||!e.data||e.data.t!=='vps-data')return;removeEventListener('message',on);
    let n=0;const src=e.data.data||{};
    for(const [k,v] of Object.entries(src)){if(!KEEP(k)||typeof v!=='string')continue;
      const cur=localStorage.getItem(k);
      if(cur===null){localStorage.setItem(k,v);n++;continue}
      /* danh sách: gộp theo id, không ghi đè dữ liệu đã có ở địa chỉ mới */
      try{const a=JSON.parse(cur),b=JSON.parse(v);
        if(Array.isArray(a)&&Array.isArray(b)){const ids=new Set(a.map(x=>x&&x.id).filter(Boolean));const add=b.filter(x=>!(x&&x.id&&ids.has(x.id)));if(add.length){localStorage.setItem(k,JSON.stringify([...a,...add]));n+=add.length}}
        else if(a&&b&&typeof a==='object'&&typeof b==='object'){localStorage.setItem(k,JSON.stringify({...a,...b}));n++}
        else{localStorage.setItem(k,v);n++}
      }catch(x){localStorage.setItem(k,v);n++}}
    window.opener.postMessage({t:'vps-ok',n},OLD_ORIGIN);
    history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>location.reload(),300)};
  addEventListener('message',on);
  window.opener.postMessage({t:'vps-ready'},OLD_ORIGIN);
}
})();
