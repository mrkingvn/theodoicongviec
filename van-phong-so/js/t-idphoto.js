/* ID Photo Studio 2 — ảnh thẻ chuyên nghiệp, xử lý hoàn toàn trên máy.
   AI: MediaPipe Face Detection + Selfie Segmentation (Apache-2.0), tải lười từ lib/mp. */
(function(){
'use strict';
const {$,$$,esc,el}=TC;
const F=TC.field;

/* ---------- Chuẩn cỡ ảnh: w,h (mm); head [min,max] = đỉnh đầu→cằm (mm); top = lề trên tới đỉnh đầu (mm); eye = mắt cách mép dưới [min,max] ---------- */
const SPECS=[
 {id:'3x4',g:'Việt Nam',name:'3×4 cm — hồ sơ, lý lịch, CCCD',w:30,h:40,head:[22,27],top:4,bg:'#ffffff'},
 {id:'4x6',g:'Việt Nam',name:'4×6 cm — hộ chiếu, bằng cấp, thẻ',w:40,h:60,head:[33,40],top:6,bg:'#ffffff'},
 {id:'2x3',g:'Việt Nam',name:'2×3 cm — thẻ nhỏ',w:20,h:30,head:[16,20],top:3,bg:'#ffffff'},
 {id:'2x2.5',g:'Việt Nam',name:'2×2,5 cm — thẻ đeo, sổ',w:20,h:25,head:[14,17],top:2.5,bg:'#ffffff'},
 {id:'3.5x4.5',g:'Visa / hộ chiếu nước ngoài',name:'3,5×4,5 cm — Schengen, Anh, Nhật, Hàn, Úc…',w:35,h:45,head:[32,36],top:4,bg:'#f2f2f2'},
 {id:'us',g:'Visa / hộ chiếu nước ngoài',name:'5×5 cm (2×2 inch) — Mỹ, Ấn Độ',w:51,h:51,head:[25,35],top:4.5,eye:[28,35],bg:'#ffffff'},
 {id:'cn',g:'Visa / hộ chiếu nước ngoài',name:'3,3×4,8 cm — Trung Quốc',w:33,h:48,head:[28,33],top:4,bg:'#ffffff'},
 {id:'ca',g:'Visa / hộ chiếu nước ngoài',name:'5×7 cm — Canada',w:50,h:70,head:[31,36],top:12,bg:'#ffffff'},
 {id:'custom',g:'Khác',name:'Tự nhập kích thước…',w:30,h:40,head:[0,0],top:0,bg:'#ffffff'}];
const BGS=[['#ffffff','Trắng'],['#f2f2f2','Xám rất nhạt'],['#dfe9f5','Xanh nhạt'],['#4a86c8','Xanh dương'],['#1f4e96','Xanh đậm'],['#d9363e','Đỏ'],['','Giữ nền gốc'],['tp','Trong suốt (PNG)']];
const PAPERS=[['10x15','Giấy ảnh 10×15 cm',100,150],['13x18','Giấy ảnh 13×18 cm',130,180],['A5','A5',148,210],['A4','A4',210,297]];
const DPI=300,PXMM=DPI/25.4;

/* ---------- Tải AI lười ---------- */
let AI=null;
const loadScript=src=>new Promise((ok,no)=>{if(document.querySelector(`script[data-mp="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.dataset.mp=src;s.onload=ok;s.onerror=()=>no(new Error('Không tải được '+src));document.head.append(s)});
async function ai(){
  if(AI)return AI;
  AI=(async()=>{
    if(!window.WebAssembly)throw new Error('Trình duyệt không hỗ trợ WebAssembly');
    const loc=f=>'lib/mp/'+f;
    await loadScript('lib/mp/face_detection.js');
    const fd=new window.FaceDetection({locateFile:loc});fd.setOptions({model:'short',minDetectionConfidence:.45});
    let fr=null;fd.onResults(r=>{fr=r});await fd.initialize();
    await loadScript('lib/mp/selfie_segmentation.js');
    const ss=new window.SelfieSegmentation({locateFile:loc});ss.setOptions({modelSelection:0});
    let sr=null;ss.onResults(r=>{sr=r});await ss.initialize();
    return {
      async face(c){fr=null;await fd.send({image:c});return (fr&&fr.detections)||[]},
      async seg(c){sr=null;await ss.send({image:c});const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d',{willReadFrequently:true});x.drawImage(sr.segmentationMask,0,0,o.width,o.height);const d=x.getImageData(0,0,o.width,o.height).data;const m=new Float32Array(o.width*o.height);for(let i=0;i<m.length;i++)m[i]=d[i*4]/255;return m}};
  })();
  try{return await AI}catch(e){AI=null;throw e}
}

/* ---------- Xử lý ảnh cơ bản ---------- */
function boxF(src,w,h,r){ // trung bình hộp, tách hai chiều, O(N)
  const tmp=new Float32Array(w*h),out=new Float32Array(w*h);const n=2*r+1;
  for(let y=0;y<h;y++){const o=y*w;let s=0;for(let x=-r;x<=r;x++)s+=src[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){tmp[o+x]=s/n;s+=src[o+Math.min(w-1,x+r+1)]-src[o+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){out[y*w+x]=s/n;s+=tmp[Math.min(h-1,y+r+1)*w+x]-tmp[Math.max(0,y-r)*w+x]}}
  return out}
function guided(I,p,w,h,r,eps){
  const N=w*h,II=new Float32Array(N),IP=new Float32Array(N);for(let i=0;i<N;i++){II[i]=I[i]*I[i];IP[i]=I[i]*p[i]}
  const mI=boxF(I,w,h,r),mP=boxF(p,w,h,r),cI=boxF(II,w,h,r),cIP=boxF(IP,w,h,r);const a=new Float32Array(N),b=new Float32Array(N);
  for(let i=0;i<N;i++){const v=cI[i]-mI[i]*mI[i];a[i]=(cIP[i]-mI[i]*mP[i])/(v+eps);b[i]=mP[i]-a[i]*mI[i]}
  const mA=boxF(a,w,h,r),mB=boxF(b,w,h,r);const q=new Float32Array(N);for(let i=0;i<N;i++)q[i]=mA[i]*I[i]+mB[i];return q}
function blurRGB(d,w,h,r){ // 3 lượt hộp ~ Gauss, trả về Float32 x3
  const ch=[0,1,2].map(j=>{let a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[i*4+j];for(let k=0;k<3;k++)a=boxF(a,w,h,r);return a});return ch}
/* Tinh chỉnh viền: vùng chưa chắc chắn tính lại alpha theo màu tiền cảnh / nền cục bộ */
function matte(d,m,w,h,r){
  const N=w*h,fw=new Float32Array(N),bw=new Float32Array(N);for(let i=0;i<N;i++){fw[i]=m[i]>.92?1:0;bw[i]=m[i]<.08?1:0}
  const band=boxF(m,w,h,Math.round(r*.6));const ch=j=>{const a=new Float32Array(N),b=new Float32Array(N);for(let i=0;i<N;i++){a[i]=d[i*4+j]*fw[i];b[i]=d[i*4+j]*bw[i]}return [boxF(a,w,h,r),boxF(b,w,h,r)]};
  const C=[ch(0),ch(1),ch(2)],sf=boxF(fw,w,h,r),sb=boxF(bw,w,h,r);const out=new Float32Array(m);
  for(let i=0;i<N;i++){const u=band[i];if(u<.03||u>.97)continue;if(sf[i]<.02||sb[i]<.02)continue;
    let num=0,den=0;for(let j=0;j<3;j++){const F=C[j][0][i]/sf[i],B=C[j][1][i]/sb[i],I=d[i*4+j];num+=(I-B)*(F-B);den+=(F-B)*(F-B)}
    const a=Math.max(0,Math.min(1,num/(den+1)));const conf=Math.min(1,Math.sqrt(den)/70);out[i]=a*conf+Math.max(0,Math.min(1,m[i]))*(1-conf)}
  return out}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rot=(p,c,a)=>{const s=Math.sin(a),k=Math.cos(a),x=p[0]-c[0],y=p[1]-c[1];return [c[0]+x*k-y*s,c[1]+x*s+y*k]};
/* Ghi 300 dpi vào phần đầu JFIF của JPG */
async function jpgDpi(blob,dpi=DPI){const b=new Uint8Array(await blob.arrayBuffer());if(b[2]===0xFF&&b[3]===0xE0&&b[6]===0x4A&&b[7]===0x46&&b[8]===0x49&&b[9]===0x46){b[13]=1;b[14]=dpi>>8;b[15]=dpi&255;b[16]=dpi>>8;b[17]=dpi&255}return new Blob([b],{type:'image/jpeg'})}

const css=document.createElement('style');css.textContent=`
.ip2{display:grid;grid-template-columns:minmax(300px,420px) 1fr;gap:16px;align-items:start}@media(max-width:860px){.ip2{grid-template-columns:1fr}.ip2-stage{position:static!important}}.ip2 [hidden]{display:none!important}
.ip2-stage{position:sticky;top:10px}.ip2-cv{display:flex;justify-content:center;align-items:center;background:repeating-conic-gradient(#e9e4da 0 25%,#f6f2ea 0 50%) 0 0/16px 16px;border-radius:12px;padding:14px;min-height:300px;position:relative}
.ip2-cv canvas{max-width:100%;max-height:62vh;height:auto;box-shadow:0 4px 18px #0003;touch-action:none;cursor:grab;background:#fff}.ip2-cv canvas.brush{cursor:crosshair}
.ip2-st{position:absolute;inset:auto 10px 10px 10px;background:#000b;color:#fff;font-size:13px;border-radius:8px;padding:6px 10px;text-align:center}
.ip2-tb{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.ip2-tb .btn{padding:7px 11px;font-size:13.5px}.ip2-tb .btn.on{background:var(--red);color:#fff;border-color:var(--red)}
.ip2-sw{display:flex;flex-wrap:wrap;gap:8px}.ip2-sw button{width:38px;height:38px;border-radius:50%;border:2px solid var(--line);cursor:pointer;position:relative}.ip2-sw button.on{outline:3px solid var(--red);outline-offset:2px}
.ip2-sw button[data-c=""]{background:linear-gradient(135deg,#bbb 0 50%,#777 50%)}.ip2-sw button[data-c="tp"]{background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/10px 10px}
.ip2-ck{list-style:none;padding:0;margin:6px 0 0}.ip2-ck li{padding:5px 0 5px 26px;position:relative;font-size:14px;border-bottom:1px solid var(--line)}.ip2-ck li:before{position:absolute;left:2px;top:4px;font-weight:700}
.ip2-ck li.ok:before{content:"✓";color:#1a8a46}.ip2-ck li.warn:before{content:"!";color:#c77700;left:8px}.ip2-ck li.bad:before{content:"✕";color:var(--red)}
.ip2-sh{display:flex;gap:6px;align-items:center;margin:4px 0}.ip2-sh select{flex:1;min-width:0}.ip2-sh input{width:64px}
.ip2-prev{max-width:100%;border:1px solid var(--line);border-radius:6px;background:#fff;margin-top:8px}
.ip2-cam{position:fixed;inset:0;background:#000e;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.ip2-cam .w{position:relative;max-width:96vw;max-height:76vh}
.ip2-cam video{max-width:96vw;max-height:76vh;transform:scaleX(-1);border-radius:10px;display:block}.ip2-cam svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.ip2-cam .cd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:90px;color:#fff;font-weight:700;text-shadow:0 2px 10px #000}
.ip2 h3{margin:4px 0 8px}.ip2 .rng{display:grid;grid-template-columns:110px 1fr 38px;gap:8px;align-items:center;font-size:14px;margin:4px 0}.ip2 .rng output{text-align:right;color:var(--mute);font-size:13px}`;
document.head.append(css);

TC.add({cat:'util',id:'idphoto',name:'ID Photo Studio',desc:'Ảnh thẻ chuyên nghiệp: AI căn mặt và tách nền trên máy, đủ cỡ Việt Nam và visa, kiểm tra chuẩn, chỉnh da, ghép tờ in nhiều cỡ',icon:'photo',hot:1,kw:'anh the id photo ho chieu visa tach nen chup anh 3x4 4x6',open(r){
  r.innerHTML=`<div class="ip2">
  <div class="ip2-stage"><div class="panel">
   <div class="row"><button class="btn" type="button" id="p-cam">📷 Chụp bằng camera</button><label class="btn alt" for="p-f">Chọn ảnh</label><input id="p-f" type="file" accept="image/*,.heic,.heif" hidden></div>
   <div class="ip2-cv" id="p-cv"><canvas id="p-v" width="420" height="560"></canvas><div class="ip2-st" id="p-st">Chọn hoặc chụp ảnh chân dung (có thể dán bằng Ctrl+V)</div></div>
   <div class="ip2-tb"><button class="btn alt on" type="button" data-m="move" title="Kéo để di chuyển, cuộn/chụm để phóng">✥ Di chuyển</button><button class="btn alt" type="button" data-m="erase">Tẩy nền</button><button class="btn alt" type="button" data-m="keep">Giữ lại</button><button class="btn alt" type="button" id="p-undo" title="Hoàn tác">↶</button><button class="btn alt" type="button" id="p-auto">✦ Tự căn mặt</button><button class="btn alt" type="button" id="p-org" title="Giữ để xem ảnh gốc">Ảnh gốc</button><button class="btn alt" type="button" id="p-gd">Đường căn</button></div>
   <div class="rng" id="p-bsw" hidden><span>Cỡ cọ</span><input type="range" id="p-bs" min="1" max="12" step=".5" value="3"><output>3 mm</output></div>
   <div class="rng"><span>Phóng to</span><input type="range" id="p-z" min="0.4" max="2.5" step="0.005" value="1"><output></output></div>
   <div class="rng"><span>Xoay</span><input type="range" id="p-r" min="-15" max="15" step="0.1" value="0"><output></output></div>
  </div></div>
  <div>
   <div class="panel"><h3>1. Cỡ ảnh</h3>${F('Loại ảnh',`<select id="p-s">${[...new Set(SPECS.map(s=>s.g))].map(g=>`<optgroup label="${esc(g)}">${SPECS.filter(s=>s.g===g).map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</optgroup>`).join('')}</select>`)}
    <div class="g2" id="p-cus" hidden>${F('Rộng (mm)','<input type="number" id="p-cw" value="30" min="10" max="120">')}${F('Cao (mm)','<input type="number" id="p-ch" value="40" min="10" max="150">')}</div>
    <div class="rng"><span>Cỡ đầu</span><input type="range" id="p-hd" min="-12" max="12" step="1" value="0"><output></output></div>
    <ul class="ip2-ck" id="p-ck"><li class="warn">Chưa có ảnh.</li></ul></div>
   <div class="panel"><h3>2. Nền</h3><div class="ip2-sw" id="p-bg">${BGS.map(([c,n])=>`<button type="button" data-c="${c}" title="${n}" style="${c&&c!=='tp'?'background:'+c:''}"></button>`).join('')}<input type="color" id="p-bgc" value="#ffffff" title="Màu khác" style="width:38px;height:38px;border:0;padding:0;background:none"></div>
    <div class="rng"><span>Độ cứng viền</span><input type="range" id="p-hard" min="0" max="100" value="55"><output></output></div>
    <div class="rng"><span>Co / giãn viền</span><input type="range" id="p-sh" min="-40" max="60" value="15"><output></output></div>
    <div class="rng"><span>Khử màu viền</span><input type="range" id="p-dc" min="0" max="100" value="70"><output></output></div>
    <label class="ck"><input type="checkbox" id="p-ai" checked> Tách nền bằng AI (lần đầu tải bộ AI khoảng 12 MB, sau đó dùng offline)</label>
    <div class="rng" id="p-tolw" hidden><span>Độ nhạy nền</span><input type="range" id="p-tol" min="8" max="80" value="34"><output></output></div>
    <p class="note">Tóc rối, nền nhiều chi tiết: dùng cọ <b>Tẩy nền</b> / <b>Giữ lại</b> để sửa. Kiểm tra chỗ viền tóc, tai, vai trước khi in.</p></div>
   <div class="panel"><h3>3. Chỉnh ảnh</h3>
    ${[['bri','Độ sáng',-50,50,0],['con','Tương phản',-40,40,0],['sat','Độ bão hòa',-60,40,0],['warm','Ấm / lạnh',-30,30,0],['smooth','Làm mịn da',0,100,0],['sharp','Làm nét',0,100,20]].map(([k,n,a,b,v])=>`<div class="rng"><span>${n}</span><input type="range" data-a="${k}" min="${a}" max="${b}" value="${v}"><output></output></div>`).join('')}
    <div class="row"><button class="btn alt sm" type="button" id="p-ae">Tự cân sáng</button><button class="btn alt sm" type="button" id="p-ar">Đặt lại</button></div></div>
   <div class="panel"><h3>4. Lưu & in</h3>
    <div class="row"><button class="btn" type="button" id="p-j">Ảnh lẻ JPG 300 dpi</button><button class="btn alt" type="button" id="p-png">PNG</button></div>
    <details style="margin:8px 0"><summary>Nộp trực tuyến (giới hạn dung lượng, kích thước điểm ảnh)</summary><div class="g2" style="margin-top:8px">${F('Tối đa (KB)','<input type="number" id="p-kb" value="200" min="20" max="5000">')}${F('Rộng × cao (px, để trống = tự động)','<input id="p-px" placeholder="vd 600x800">')}</div><button class="btn alt sm" type="button" id="p-on">Xuất JPG nộp trực tuyến</button></details>
    <h3 style="margin-top:12px">Tờ in</h3>
    <div class="g2">${F('Khổ giấy',`<select id="p-pp">${PAPERS.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('')}</select>`)}${F('Ghi chú dưới tờ',`<input id="p-cap" placeholder="Họ tên — để trống nếu không cần">`)}</div>
    <div id="p-items"></div><button class="btn alt sm" type="button" id="p-add">+ Thêm cỡ khác vào cùng tờ</button>
    <label class="ck"><input type="checkbox" id="p-cut" checked> Vạch cắt</label>
    <p class="note" id="p-fit"></p><canvas class="ip2-prev" id="p-sp" width="300" height="450"></canvas>
    <div class="row"><button class="btn" type="button" id="p-pdf">Tờ in PDF</button><button class="btn alt" type="button" id="p-sj">Tờ in JPG</button></div>
    <div class="outw"></div></div>
  </div></div>`;
  const q=s=>$(s,r);const V=q('#p-v'),ST=q('#p-st');const res=TC.out(q('.outw'));res.tool='ID Photo Studio';
  const A={bri:0,con:0,sat:0,warm:0,smooth:0,sharp:20};
  let src=null,orig=null,M=null,W=0,H=0,face=null,spec=SPECS[0],T=null,mode='move',bg='#ffffff',guides=true,showOrg=false,undo=[],bgCol=[230,230,230],aiOK=false,busy=false;
  let layer=null,layerKey='',roi=null;
  const items=[{id:'3x4',n:6}];
  const status=(t)=>{ST.textContent=t||'';ST.style.display=t?'':'none'};
  const curSpec=()=>{const s=SPECS.find(x=>x.id===q('#p-s').value)||SPECS[0];if(s.id!=='custom')return s;const w=Math.max(10,+q('#p-cw').value||30),h=Math.max(10,+q('#p-ch').value||40);return {...s,w,h,head:[h*.55,h*.68],top:h*.09}};
  const headT=s=>{const hd=+q('#p-hd').value;return (s.head[0]+s.head[1])/2*(1+hd/100)};

  /* ----- vùng ảnh cần dựng lớp (chỉ quanh khung ảnh để nhanh) ----- */
  const need=(t,s)=>{const c=[t.cx,t.cy];const hw=s.w/2*t.spp,hh=s.h/2*t.spp;const a=t.rot*Math.PI/180;const P=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([x,y])=>rot([c[0]+x,c[1]+y],c,a));
    const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);const m=Math.max(hw,hh)*.08;return [Math.max(0,Math.floor(Math.min(...xs)-m)),Math.max(0,Math.floor(Math.min(...ys)-m)),Math.min(W,Math.ceil(Math.max(...xs)+m)),Math.min(H,Math.ceil(Math.max(...ys)+m))]};
  const inside=(a,b)=>b&&a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];

  /* ----- dựng lớp chân dung: chỉnh màu + làm mịn + làm nét + alpha ----- */
  function buildLayer(R,ls){
    const [x0,y0,x1,y1]=R;const w=Math.round((x1-x0)*ls),h=Math.round((y1-y0)*ls);if(w<2||h<2)return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(src,x0,y0,x1-x0,y1-y0,0,0,w,h);
    const id=x.getImageData(0,0,w,h),p=id.data,N=w*h;
    const bl=(A.smooth||A.sharp)?blurRGB(p,w,h,Math.max(1,Math.round(Math.min(w,h)/260))):null;
    const bl2=A.smooth?blurRGB(p,w,h,Math.max(2,Math.round(Math.min(w,h)/90))):null;
    const cf=(259*(A.con*2+255))/(255*(259-A.con*2)),sat=1+A.sat/100,sm=A.smooth/100,sh=A.sharp/100*1.2,wr=A.warm;
    const hard=+q('#p-hard').value/100,dc=+q('#p-dc').value/100,useMask=bg!==''&&M;const cc=.5+(+q('#p-sh').value)/100*.45,hw=Math.min(cc,1-cc)*(1-hard)*.95+.01;const lo=cc-hw,hi=cc+hw;
    for(let i=0;i<N;i++){const j=i*4;let R0=p[j],G0=p[j+1],B0=p[j+2];
      if(bl){ if(sh){R0+=(R0-bl[0][i])*sh;G0+=(G0-bl[1][i])*sh;B0+=(B0-bl[2][i])*sh}
        if(sm){const d=Math.abs(p[j]-bl2[0][i])+Math.abs(p[j+1]-bl2[1][i])+Math.abs(p[j+2]-bl2[2][i]);const skin=p[j]>p[j+2]&&p[j]>p[j+1]*.9;const k=skin?sm*Math.max(0,1-d/70):0;R0+=(bl2[0][i]-R0)*k;G0+=(bl2[1][i]-G0)*k;B0+=(bl2[2][i]-B0)*k}}
      let a=1;
      if(useMask){const gx=Math.min(W-1,x0+(i%w)/ls|0),gy=Math.min(H-1,y0+(i/w|0)/ls|0);const m=M[gy*W+gx]/255;a=m<=lo?0:m>=hi?1:(m-lo)/(hi-lo);a=a*a*(3-2*a);
        if(a>0&&a<1&&dc){const ia=1/Math.max(a,.15);const fr=(R0-(1-a)*bgCol[0])*ia,fg=(G0-(1-a)*bgCol[1])*ia,fb=(B0-(1-a)*bgCol[2])*ia;R0+=(fr-R0)*dc;G0+=(fg-G0)*dc;B0+=(fb-B0)*dc}}
      R0=cf*(R0-128)+128+A.bri;G0=cf*(G0-128)+128+A.bri;B0=cf*(B0-128)+128+A.bri;
      if(sat!==1){const l=.299*R0+.587*G0+.114*B0;R0=l+(R0-l)*sat;G0=l+(G0-l)*sat;B0=l+(B0-l)*sat}
      if(wr){R0+=wr*.8;B0-=wr*.8}
      p[j]=R0;p[j+1]=G0;p[j+2]=B0;p[j+3]=a*255}
    x.putImageData(id,0,0);return c}
  function getLayer(t,s){const nd=need(t,s);const ls=Math.min(1,Math.round(PXMM*1.3/t.spp*20)/20||1);const key=[ls,bg===''?0:1,A.bri,A.con,A.sat,A.warm,A.smooth,A.sharp,q('#p-hard').value,q('#p-dc').value,q('#p-sh').value,M?M.ver:0].join();
    if(!layer||key!==layerKey||!inside(nd,roi)){const cw=nd[2]-nd[0],ch=nd[3]-nd[1];roi=[Math.max(0,nd[0]-cw*.15|0),Math.max(0,nd[1]-ch*.15|0),Math.min(W,nd[2]+cw*.15|0),Math.min(H,nd[3]+ch*.15|0)];layer=buildLayer(roi,ls);layerKey=key}
    return layer}
  /* ----- ghép ảnh thẻ ra canvas ----- */
  function compose(s,t,pxmm,o={}){
    const cw=Math.round(s.w*pxmm),ch=Math.round(s.h*pxmm);const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');
    const org=o.org;const L=org?null:getLayer(t,s,false);
    if(!o.transparent||org){x.fillStyle=(bg&&bg!=='tp'&&!org)?bg:'#ffffff';x.fillRect(0,0,cw,ch)}
    x.save();x.translate(cw/2,ch/2);x.rotate(-t.rot*Math.PI/180);const k=pxmm/t.spp;x.scale(k,k);x.translate(-t.cx,-t.cy);x.imageSmoothingQuality='high';
    if(bg===''||org||!M)x.drawImage(src,0,0); // giữ nền gốc: vẽ cả ảnh làm nền
    if(L&&!org)x.drawImage(L,roi[0],roi[1],roi[2]-roi[0],roi[3]-roi[1]);
    x.restore();return c}

  /* ----- căn tự động theo khuôn mặt ----- */
  function autoT(s){
    if(!face)return {cx:W/2,cy:H/2,spp:Math.min(W/s.w,H/s.h),rot:0};
    const a=face.ang;const piv=face.em;const R=p=>rot(p,piv,-a);
    const cr=R(face.crown),chn=R(face.chin),em=R(face.em);
    const hs=chn[1]-cr[1];const spp=hs/headT(s);
    let cyR;if(s.eye){const eyeFromTop=s.h-(s.eye[0]+s.eye[1])/2;cyR=em[1]+(s.h/2-eyeFromTop)*spp}else cyR=cr[1]+(s.h/2-s.top)*spp;
    const c=rot([em[0],cyR],piv,a);return {cx:c[0],cy:c[1],spp,rot:a*180/Math.PI}}
  const syncCtl=()=>{if(!T)return;const base=autoT(spec).spp;q('#p-z').value=(base/T.spp).toFixed(3);q('#p-r').value=T.rot.toFixed(1);outs()};

  /* ----- vẽ khung xem trước + đường căn ----- */
  let raf=0;const draw=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(drawNow)};
  function drawNow(){
    spec=curSpec();const s=spec;const pxmm=Math.min(560/s.h,420/s.w);V.width=Math.round(s.w*pxmm);V.height=Math.round(s.h*pxmm);const x=V.getContext('2d');
    if(!src){x.fillStyle='#ece6da';x.fillRect(0,0,V.width,V.height);x.fillStyle='#8b8170';x.font='600 17px system-ui';x.textAlign='center';x.fillText(s.w+' × '+s.h+' mm',V.width/2,V.height/2);return}
    const c=compose(s,T,pxmm,{org:showOrg,transparent:bg==='tp'});x.clearRect(0,0,V.width,V.height);x.drawImage(c,0,0);
    if(guides&&!showOrg&&s.head[1]){const top=s.top*pxmm,ht=headT(s)*pxmm;x.save();x.strokeStyle='rgba(179,18,28,.85)';x.lineWidth=1.5;x.setLineDash([7,5]);
      x.beginPath();x.moveTo(0,top);x.lineTo(V.width,top);x.moveTo(0,top+ht);x.lineTo(V.width,top+ht);x.moveTo(V.width/2,0);x.lineTo(V.width/2,V.height);x.stroke();
      x.fillStyle='rgba(179,18,28,.08)';x.fillRect(0,top+s.head[0]*pxmm,V.width,(s.head[1]-s.head[0])*pxmm);
      if(s.eye){x.strokeStyle='rgba(30,110,200,.9)';x.beginPath();x.moveTo(0,V.height-s.eye[1]*pxmm);x.lineTo(V.width,V.height-s.eye[1]*pxmm);x.moveTo(0,V.height-s.eye[0]*pxmm);x.lineTo(V.width,V.height-s.eye[0]*pxmm);x.stroke()}
      x.setLineDash([]);x.strokeStyle='rgba(179,18,28,.5)';x.beginPath();x.ellipse(V.width/2,top+ht/2,ht*.36,ht/2,0,0,Math.PI*2);x.stroke();
      x.fillStyle='rgba(179,18,28,.95)';x.font='600 11px system-ui';x.fillText('đỉnh đầu',4,top-3);x.fillText('cằm',4,top+ht-3);x.restore()}
    clearTimeout(drawNow.t);drawNow.t=setTimeout(()=>{check();sheetPrev()},250)}

  /* ----- kiểm tra chuẩn ----- */
  function check(){const L=[];const s=spec;
    if(!src){q('#p-ck').innerHTML='<li class="warn">Chưa có ảnh.</li>';return}
    if(!face)L.push(['warn','Không nhận diện được khuôn mặt — hãy căn tay theo đường đỏ (đỉnh đầu, cằm).']);
    else{const a=face.ang;const piv=face.em;const toMM=p=>{const d=rot(p,[T.cx,T.cy],-T.rot*Math.PI/180);return [(d[0]-T.cx)/T.spp+s.w/2,(d[1]-T.cy)/T.spp+s.h/2]};
      const cr=toMM(face.crown),ch=toMM(face.chin),em=toMM(face.em);const head=ch[1]-cr[1];
      if(s.head[1])L.push([head>=s.head[0]-.3&&head<=s.head[1]+.3?'ok':'bad',`Chiều cao đầu ${head.toFixed(1)} mm (chuẩn ${s.head[0]}–${s.head[1]} mm)`]);
      L.push([cr[1]>=.8?'ok':'bad',cr[1]>=.8?`Đỉnh đầu cách mép trên ${cr[1].toFixed(1)} mm`:'Đỉnh đầu sát hoặc bị cắt mép trên']);
      if(s.eye){const e=s.h-em[1];L.push([e>=s.eye[0]&&e<=s.eye[1]?'ok':'bad',`Mắt cách mép dưới ${e.toFixed(1)} mm (chuẩn ${s.eye[0]}–${s.eye[1]})`])}
      const off=em[0]-s.w/2;L.push([Math.abs(off)<=1.2?'ok':'warn',Math.abs(off)<=1.2?'Mặt nằm giữa khung':`Mặt lệch ${off>0?'phải':'trái'} ${Math.abs(off).toFixed(1)} mm`]);
      const tilt=a*180/Math.PI-T.rot;L.push([Math.abs(tilt)<=2?'ok':'warn',Math.abs(tilt)<=2?'Đầu thẳng':`Đầu nghiêng ${Math.abs(tilt).toFixed(1)}° — bấm Tự căn mặt`]);
      const lum=face.lum+A.bri;L.push([lum>=85&&lum<=215?'ok':'warn',lum<85?'Mặt hơi tối — tăng độ sáng':lum>215?'Mặt quá sáng':'Độ sáng mặt phù hợp'])}
    const dpm=T.spp;L.push([dpm>=PXMM*.85?'ok':dpm>=PXMM*.55?'warn':'bad',dpm>=PXMM*.85?'Độ phân giải đủ in 300 dpi':`Ảnh gốc hơi nhỏ (≈${Math.round(dpm*25.4)} dpi) — in có thể mờ, nên chụp gần hơn`]);
    const nd=need(T,s),b0=[nd[0],nd[1],nd[2],nd[3]];const cov=(()=>{const c=[T.cx,T.cy],a=T.rot*Math.PI/180,hw=s.w/2*T.spp,hh=s.h/2*T.spp;return [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].every(([x,y])=>{const p=rot([c[0]+x,c[1]+y],c,a);return p[0]>=-1&&p[1]>=-1&&p[0]<=W+1&&p[1]<=H+1})})();
    if(!cov)L.push(['warn','Khung ảnh vượt ra ngoài ảnh gốc (phần trống được tô màu nền) — nên chụp lùi xa hơn để đủ đầu và vai']);
    if(bg==='')L.push(['warn','Đang giữ nền gốc — đa số hồ sơ yêu cầu nền trắng hoặc xanh trơn']);
    else if(!aiOK&&M)L.push(['warn','Đang tách nền theo màu (không có AI) — kiểm tra kỹ viền']);
    q('#p-ck').innerHTML=L.map(([c,t])=>`<li class="${c}">${esc(t)}</li>`).join('')}

  /* ----- phân tích ảnh: khuôn mặt + mặt nạ ----- */
  async function analyze(){
    face=null;M=null;aiOK=false;let ok=false;
    try{status('Đang tải bộ AI và nhận diện khuôn mặt…');const X=await ai();
      const sc=Math.min(1,1024/Math.max(W,H));const sm=document.createElement('canvas');sm.width=Math.round(W*sc);sm.height=Math.round(H*sc);sm.getContext('2d').drawImage(src,0,0,sm.width,sm.height);
      const ds=await X.face(sm);if(ds.length){const d=ds.sort((a,b)=>b.boundingBox.width*b.boundingBox.height-a.boundingBox.width*a.boundingBox.height)[0];const P=k=>[d.landmarks[k].x*W,d.landmarks[k].y*H];
        const eR=P(0),eL=P(1),mo=P(3);const em=[(eR[0]+eL[0])/2,(eR[1]+eL[1])/2];const ang=Math.atan2(eL[1]-eR[1],eL[0]-eR[0]);const b=d.boundingBox;
        const dd=Math.hypot(mo[0]-em[0],mo[1]-em[1]);const Hh=dd/.3;face={em,ang,dd,box:[(b.xCenter-b.width/2)*W,(b.yCenter-b.height/2)*H,b.width*W,b.height*H]};
        const up=[Math.sin(ang),-Math.cos(ang)];face.chin=[mo[0]-up[0]*dd*.62,mo[1]-up[1]*dd*.62];face.crown=[em[0]+up[0]*Hh*.5,em[1]+up[1]*Hh*.5]}
      if(q('#p-ai').checked){status('Đang tách nền…');
      const Hh=face?face.dd/.3:0;const side=face?Math.min(Math.max(W,H),Math.round(Hh*3)):Math.max(W,H);const cx=face?face.em[0]:W/2,cy=face?face.em[1]+Hh*.9:H/2;
      const x0=Math.max(0,Math.round(cx-side/2)),y0=Math.max(0,Math.round(cy-side/2)),x1=Math.min(W,x0+side),y1=Math.min(H,y0+side);const cw=x1-x0,ch=y1-y0;
      const sc2=Math.min(1,1200/Math.max(cw,ch));const gw=Math.round(cw*sc2),gh=Math.round(ch*sc2);const cc=document.createElement('canvas');cc.width=gw;cc.height=gh;const cx2=cc.getContext('2d',{willReadFrequently:true});cx2.drawImage(src,x0,y0,cw,ch,0,0,gw,gh);
      let m=await X.seg(cc);const gd=cx2.getImageData(0,0,gw,gh).data;const I=new Float32Array(gw*gh);for(let i=0;i<I.length;i++)I[i]=(gd[i*4]*.299+gd[i*4+1]*.587+gd[i*4+2]*.114)/255;
      m=guided(I,m,gw,gh,Math.max(3,Math.round(gw/150)),2e-4);
      m=matte(gd,m,gw,gh,Math.max(4,Math.round(gw/90)));
      const mc=document.createElement('canvas');mc.width=gw;mc.height=gh;const mi=mc.getContext('2d').createImageData(gw,gh);for(let i=0;i<m.length;i++){const v=Math.max(0,Math.min(1,(m[i]-.5)*1.35+.5))*255;mi.data[i*4]=v;mi.data[i*4+3]=255}mc.getContext('2d').putImageData(mi,0,0);
      const full=document.createElement('canvas');full.width=W;full.height=H;const fx=full.getContext('2d',{willReadFrequently:true});fx.fillStyle='#000';fx.fillRect(0,0,W,H);fx.imageSmoothingQuality='high';fx.drawImage(mc,x0,y0,cw,ch);
      const fdat=fx.getImageData(0,0,W,H).data;M=new Uint8Array(W*H);for(let i=0;i<M.length;i++)M[i]=fdat[i*4];
      /* nền thường kéo dài xuống dưới khung cắt: giữ phần thân dưới vùng cắt nếu vùng cắt chạm đáy người */
      if(y1<H){for(let xx=x0;xx<x1;xx++){if(M[(y1-1)*W+xx]>128)for(let yy=y1;yy<H;yy++)M[yy*W+xx]=255}}
      aiOK=true;ok=true;
      if(face){ /* đỉnh đầu theo mặt nạ (tính cả tóc) */
        const up=[Math.sin(face.ang),-Math.cos(face.ang)];let best=0;for(let t=face.dd*.8;t<face.dd*3;t+=1){const p=[face.em[0]+up[0]*t,face.em[1]+up[1]*t];const xi=p[0]|0,yi=p[1]|0;if(xi<0||yi<0||xi>=W||yi>=H)break;let hit=0;for(const dx of[-face.dd*.25,0,face.dd*.25]){const xx=Math.round(xi-up[1]*dx),yy=Math.round(yi+up[0]*dx);if(xx>=0&&yy>=0&&xx<W&&yy<H&&M[yy*W+xx]>110)hit=1}if(hit)best=t;else if(t>face.dd*1.1)break}
        if(best>face.dd*1.1&&best<face.dd*2.6)face.crown=[face.em[0]+up[0]*best,face.em[1]+up[1]*best]}}
    }catch(e){console.warn(e);status('Không chạy được AI trên máy này — chuyển sang tách nền theo màu.');q('#p-ai').checked=false;q('#p-tolw').hidden=false}
    if(!ok)floodMask();
    if(face){/* độ sáng vùng mặt */const b=face.box;const c=document.createElement('canvas');c.width=40;c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,b[0]+b[2]*.25,b[1]+b[3]*.3,b[2]*.5,b[3]*.5,0,0,40,40);const d=x.getImageData(0,0,40,40).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.299+d[i+1]*.587+d[i+2]*.114;face.lum=s/1600}
    estBg();M&&(M.ver=Date.now());status('')}
  function floodMask(){ // tách nền theo màu: loang từ mép trên và hai bên
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);const p=x.getImageData(0,0,W,H).data;
    const tol=+q('#p-tol').value;let sr=0,sg=0,sb=0,n=0;const seeds=[];for(let xx=0;xx<W;xx+=2)seeds.push(xx);for(let y=0;y<H*.6;y+=2){seeds.push(y*W);seeds.push(y*W+W-1)}
    seeds.forEach(i=>{sr+=p[i*4];sg+=p[i*4+1];sb+=p[i*4+2];n++});sr/=n;sg/=n;sb/=n;const near=i=>Math.abs(p[i*4]-sr)+Math.abs(p[i*4+1]-sg)+Math.abs(p[i*4+2]-sb)<tol*2.4;
    const bgm=new Uint8Array(W*H);const st=seeds.filter(near);st.forEach(i=>bgm[i]=1);
    while(st.length){const i=st.pop();const xx=i%W;for(const k of[xx>0?i-1:-1,xx<W-1?i+1:-1,i-W,i+W])if(k>=0&&k<W*H&&!bgm[k]&&near(k)){bgm[k]=1;st.push(k)}}
    let f=new Float32Array(W*H);for(let i=0;i<f.length;i++)f[i]=bgm[i]?0:1;f=boxF(f,W,H,2);M=new Uint8Array(W*H);for(let i=0;i<M.length;i++)M[i]=f[i]*255}
  function estBg(){if(!M)return;const c=document.createElement('canvas');const sc=Math.min(1,300/Math.max(W,H));c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;
    let s=[0,0,0],n=0;for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){const m=M[Math.min(H-1,Math.round(y/sc))*W+Math.min(W-1,Math.round(xx/sc))];if(m<15){const i=(y*c.width+xx)*4;s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++}}if(n)bgCol=s.map(v=>v/n)}

  /* ----- nạp ảnh ----- */
  async function loadImg(f){if(!f||busy)return;busy=true;try{status('Đang đọc ảnh…');
    const c=await TC.imgCanvas({file:f,name:f.name||'anh.jpg'},2000);src=c;W=c.width;H=c.height;layer=null;undo=[];
    await analyze();spec=curSpec();T=autoT(spec);syncCtl();draw();res.clear()}
    catch(e){status('');res.clear();res.err(e.message||String(e))}finally{busy=false}}
  q('#p-f').onchange=e=>{loadImg(e.target.files[0]);e.target.value=''};
  const onPaste=e=>{if(!r.isConnected)return document.removeEventListener('paste',onPaste);const it=[...(e.clipboardData||{}).items||[]].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();loadImg(it.getAsFile())}};document.addEventListener('paste',onPaste);

  /* ----- camera ----- */
  q('#p-cam').onclick=async()=>{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){const i=el('<input type="file" accept="image/*" capture="user" hidden>');i.onchange=()=>loadImg(i.files[0]);r.append(i);i.click();return}
    let facing='user',stream=null;const m=el(`<div class="ip2-cam"><div class="w"><video playsinline autoplay muted></video><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet"><ellipse cx="150" cy="170" rx="72" ry="96" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/><line x1="0" y1="62" x2="300" y2="62" stroke="#F6CD52" stroke-dasharray="6 6"/></svg><div class="cd"></div></div><p style="color:#fff;margin:0;text-align:center;font-size:14px">Đứng cách tường trơn ~1 m, nhìn thẳng, mặt vào khung oval</p><div class="row"><button class="btn gold" type="button" data-k="shot">Chụp (đếm 3 giây)</button><button class="btn alt" type="button" data-k="flip">Đổi camera</button><button class="btn alt" type="button" data-k="x">Đóng</button></div></div>`);
    document.body.append(m);const v=$('video',m);
    const start=async()=>{stream&&stream.getTracks().forEach(t=>t.stop());try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:1920},height:{ideal:1440}},audio:false});v.srcObject=stream;v.style.transform=facing==='user'?'scaleX(-1)':'none'}catch(e){close();res.clear();res.err('Không mở được camera: '+(e.message||e.name)+'. Hãy cho phép camera hoặc dùng nút Chọn ảnh.')}};
    const close=()=>{stream&&stream.getTracks().forEach(t=>t.stop());m.remove()};
    m.onclick=async e=>{const k=e.target.dataset&&e.target.dataset.k;if(k==='x')close();if(k==='flip'){facing=facing==='user'?'environment':'user';start()}
      if(k==='shot'){const cd=$('.cd',m);for(const n of[3,2,1]){cd.textContent=n;await new Promise(z=>setTimeout(z,800))}cd.textContent='';
        const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);const b=await TC.canvasBlob(c,'image/jpeg',.95);close();loadImg(new File([b],'chup.jpg',{type:'image/jpeg'}))}};
    start()};

  /* ----- tương tác: kéo, phóng, cọ ----- */
  const toSrc=(ev)=>{const b=V.getBoundingClientRect();const pxmm=V.width/spec.w;const mx=(ev.clientX-b.left)*V.width/b.width/pxmm-spec.w/2,my=(ev.clientY-b.top)*V.height/b.height/pxmm-spec.h/2;return rot([T.cx+mx*T.spp,T.cy+my*T.spp],[T.cx,T.cy],T.rot*Math.PI/180)};
  const paint=(p,val)=>{const rr=+q('#p-bs').value*T.spp;const x0=Math.max(0,p[0]-rr|0),x1=Math.min(W-1,p[0]+rr|0),y0=Math.max(0,p[1]-rr|0),y1=Math.min(H-1,p[1]+rr|0);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x-p[0],y-p[1])/rr;if(d>1)continue;const k=d<.6?1:(1-d)/.4;const i=y*W+x;M[i]=M[i]+(val-M[i])*k}M.ver=Date.now()};
  let drag=null;const pts=new Map();
  V.addEventListener('pointerdown',e=>{if(!src)return;V.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(mode!=='move'&&M&&pts.size===1){undo.push(M.slice());if(undo.length>6)undo.shift();drag={brush:1,last:toSrc(e)};paint(drag.last,mode==='erase'?0:255);draw();return}
    drag={x:e.clientX,y:e.clientY,t:{...T},d0:pts.size===2?dist():0}});
  const dist=()=>{const a=[...pts.values()];return a.length<2?0:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])};
  V.addEventListener('pointermove',e=>{if(!drag||!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(drag.brush){const p=toSrc(e);const st=Math.max(1,Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1]));const n=Math.ceil(st/(+q('#p-bs').value*T.spp*.4));for(let i=1;i<=n;i++)paint([drag.last[0]+(p[0]-drag.last[0])*i/n,drag.last[1]+(p[1]-drag.last[1])*i/n],mode==='erase'?0:255);drag.last=p;draw();return}
    if(pts.size===2){if(!drag.d0){drag.d0=dist();drag.t={...T}}const k=dist()/drag.d0;T.spp=drag.t.spp/k;syncCtl();draw();return}
    const b=V.getBoundingClientRect();const kk=V.width/b.width/(V.width/spec.w)*T.spp;const dx=(e.clientX-drag.x)*kk,dy=(e.clientY-drag.y)*kk;const a=T.rot*Math.PI/180;
    T.cx=drag.t.cx-(dx*Math.cos(a)-dy*Math.sin(a));T.cy=drag.t.cy-(dx*Math.sin(a)+dy*Math.cos(a));draw()});
  const up=e=>{pts.delete(e.pointerId);if(!pts.size){drag=null;check()}else if(drag){drag.d0=0}};V.addEventListener('pointerup',up);V.addEventListener('pointercancel',up);
  V.addEventListener('wheel',e=>{if(!src)return;e.preventDefault();T.spp*=e.deltaY<0?.96:1.04;syncCtl();draw()},{passive:false});
  $$('[data-m]',r).forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('[data-m]',r).forEach(x=>x.classList.toggle('on',x===b));V.classList.toggle('brush',mode!=='move');q('#p-bsw').hidden=mode==='move';if(mode!=='move'&&bg===''){setBg('#ffffff')}});
  q('#p-undo').onclick=()=>{const u=undo.pop();if(u){M=u;M.ver=Date.now();draw()}};
  q('#p-auto').onclick=()=>{if(!src)return;T=autoT(spec);syncCtl();draw()};
  const org=v=>{showOrg=v;draw()};q('#p-org').addEventListener('pointerdown',()=>org(true));['pointerup','pointerleave','pointercancel'].forEach(k=>q('#p-org').addEventListener(k,()=>showOrg&&org(false)));
  q('#p-gd').onclick=()=>{guides=!guides;q('#p-gd').classList.toggle('on',guides);draw()};q('#p-gd').classList.add('on');
  q('#p-z').oninput=()=>{if(!T)return;const base=autoT(spec).spp;T.spp=base/+q('#p-z').value;outs();draw()};
  q('#p-r').oninput=()=>{if(!T)return;T.rot=+q('#p-r').value;outs();draw()};
  q('#p-s').onchange=()=>{q('#p-cus').hidden=q('#p-s').value!=='custom';spec=curSpec();if(src){T=autoT(spec);syncCtl()}if(items[0])items[0].id=q('#p-s').value;drawItems();draw()};
  $$('#p-cw,#p-ch',r).forEach(i=>i.oninput=()=>{spec=curSpec();if(src){T=autoT(spec);syncCtl()}draw()});
  q('#p-hd').oninput=()=>{outs();if(src){T=autoT(spec);syncCtl()}draw()};
  const setBg=c=>{bg=c;$$('#p-bg button',r).forEach(b=>b.classList.toggle('on',b.dataset.c===c));if(c&&c!=='tp'&&c[0]==='#')q('#p-bgc').value=c;draw()};
  $$('#p-bg button',r).forEach(b=>b.onclick=()=>setBg(b.dataset.c));q('#p-bgc').oninput=e=>setBg(e.target.value);setBg('#ffffff');
  $$('#p-hard,#p-dc,#p-sh',r).forEach(i=>i.oninput=()=>{outs();draw()});
  q('#p-ai').onchange=async()=>{q('#p-tolw').hidden=q('#p-ai').checked;if(src&&!busy){busy=true;try{await analyze();T=autoT(spec);syncCtl();draw()}finally{busy=false}}};
  let tt;q('#p-tol').oninput=()=>{outs();clearTimeout(tt);tt=setTimeout(()=>{if(src&&!q('#p-ai').checked){floodMask();estBg();M.ver=Date.now();draw()}},250)};
  $$('[data-a]',r).forEach(i=>i.oninput=()=>{A[i.dataset.a]=+i.value;outs();draw()});
  q('#p-ar').onclick=()=>{Object.assign(A,{bri:0,con:0,sat:0,warm:0,smooth:0,sharp:20});$$('[data-a]',r).forEach(i=>i.value=A[i.dataset.a]);outs();draw()};
  q('#p-ae').onclick=()=>{if(!face)return;A.bri=Math.round(Math.max(-50,Math.min(50,165-face.lum)));A.con=Math.max(A.con,6);$$('[data-a]',r).forEach(i=>i.value=A[i.dataset.a]);outs();draw()};
  function outs(){$$('.rng',r).forEach(d=>{const i=$('input',d),o=$('output',d);if(!i||!o)return;const v=+i.value;o.textContent=i.id==='p-z'?Math.round(v*100)+'%':i.id==='p-r'?v.toFixed(1)+'°':i.id==='p-bs'?v+' mm':i.id==='p-hd'?(v>0?'+':'')+v+'%':v})}outs();

  /* ----- xuất ảnh ----- */
  const need1=()=>{if(!src)throw new Error('Hãy chọn hoặc chụp ảnh trước.')};
  const one=(s,t,o)=>compose(s,t||T,PXMM,o);
  const name=s=>'anh-the-'+(s.id==='custom'?s.w+'x'+s.h:s.id);
  q('#p-j').onclick=()=>TC.busy(q('#p-j'),async()=>{need1();res.clear();const c=one(spec);res.file(name(spec)+'.jpg',await jpgDpi(await TC.canvasBlob(c,'image/jpeg',.95)),`${spec.w}×${spec.h} mm · ${c.width}×${c.height} px`)},res);
  q('#p-png').onclick=()=>TC.busy(q('#p-png'),async()=>{need1();res.clear();const c=one(spec,null,{transparent:bg==='tp'});res.file(name(spec)+'.png',await TC.canvasBlob(c,'image/png'),bg==='tp'?'nền trong suốt':'')},res);
  q('#p-on').onclick=()=>TC.busy(q('#p-on'),async()=>{need1();res.clear();let c=one(spec);const m=/^\s*(\d+)\s*[x×*]\s*(\d+)\s*$/.exec(q('#p-px').value);
    if(m){const d=document.createElement('canvas');d.width=+m[1];d.height=+m[2];const x=d.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,d.width,d.height);const k=Math.max(d.width/c.width,d.height/c.height);x.imageSmoothingQuality='high';x.drawImage(c,(d.width-c.width*k)/2,(d.height-c.height*k)/2,c.width*k,c.height*k);c=d}
    const lim=(+q('#p-kb').value||200)*1024;let b=null;for(let pass=0;pass<6;pass++){let lo=.3,hi=.95;let best=null;for(let i=0;i<7;i++){const qq=(lo+hi)/2;const t=await TC.canvasBlob(c,'image/jpeg',qq);if(t.size<=lim){best=t;lo=qq}else hi=qq}
      if(best){b=best;break}const d=document.createElement('canvas');d.width=Math.round(c.width*.85);d.height=Math.round(c.height*.85);d.getContext('2d').drawImage(c,0,0,d.width,d.height);c=d}
    if(!b)throw new Error('Không nén được xuống mức này.');res.file(name(spec)+'-online.jpg',b,`${c.width}×${c.height} px`)},res);

  /* ----- tờ in nhiều cỡ ----- */
  function drawItems(){q('#p-items').innerHTML=items.map((it,i)=>`<div class="ip2-sh"><select data-i="${i}">${SPECS.filter(s=>s.id!=='custom'||i===0).map(s=>`<option value="${s.id}" ${s.id===it.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select><input type="number" min="0" max="60" value="${it.n}" data-n="${i}" title="Số ảnh"><span>ảnh</span>${i?`<button class="btn alt sm" type="button" data-x="${i}">✕</button>`:''}</div>`).join('');
    $$('#p-items select',r).forEach(s=>s.onchange=()=>{items[+s.dataset.i].id=s.value;sheetPrev()});$$('#p-items [data-n]',r).forEach(s=>s.oninput=()=>{items[+s.dataset.n].n=Math.max(0,+s.value||0);sheetPrev()});
    $$('#p-items [data-x]',r).forEach(b=>b.onclick=()=>{items.splice(+b.dataset.x,1);drawItems();sheetPrev()});
    $$('#p-items select',r)[0].disabled=true}
  q('#p-add').onclick=()=>{items.push({id:items[0].id==='4x6'?'3x4':'4x6',n:2});drawItems();sheetPrev()};
  q('#p-pp').onchange=()=>sheetPrev();q('#p-cap').oninput=()=>{clearTimeout(tt);tt=setTimeout(sheetPrev,300)};q('#p-cut').onchange=()=>sheetPrev();
  function layout(){const pp=PAPERS.find(p=>p[0]===q('#p-pp').value);const PW=pp[2],PH=pp[3],m=4,g=2.5,capH=q('#p-cap').value.trim()?6:0;
    const list=[];items.forEach((it,i)=>{const s=i===0?spec:SPECS.find(x=>x.id===it.id);for(let k=0;k<it.n;k++)list.push({s,i})});
    list.sort((a,b)=>b.s.h-a.s.h);const pos=[];let x=m,y=m,rowH=0;let over=0;
    for(const o of list){if(x+o.s.w>PW-m+.01){x=m;y+=rowH+g;rowH=0}if(y+o.s.h>PH-m-capH+.01){over++;continue}pos.push({...o,x,y});x+=o.s.w+g;rowH=Math.max(rowH,o.s.h)}
    /* căn giữa theo chiều ngang từng hàng */
    const rows={};pos.forEach(p=>(rows[p.y]=rows[p.y]||[]).push(p));Object.values(rows).forEach(R=>{const w=R[R.length-1].x+R[R.length-1].s.w-m;const dx=(PW-2*m-w)/2;R.forEach(p=>p.x+=dx)});
    return {PW,PH,pos,over,capH}}
  function renderSheet(pxmm){const L=layout();const S=document.createElement('canvas');S.width=Math.round(L.PW*pxmm);S.height=Math.round(L.PH*pxmm);const x=S.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S.width,S.height);
    const cache={};for(const p of L.pos){const key=p.i===0?'cur':p.s.id;if(!cache[key])cache[key]=src?compose(p.s,p.i===0?T:autoT(p.s),pxmm):null;const c=cache[key];const X=p.x*pxmm,Y=p.y*pxmm,w=p.s.w*pxmm,h=p.s.h*pxmm;
      if(c)x.drawImage(c,X,Y,w,h);else{x.fillStyle='#eee';x.fillRect(X,Y,w,h)}
      if(q('#p-cut').checked){x.strokeStyle='#9a9a9a';x.lineWidth=Math.max(1,pxmm*.08);const t=1.8*pxmm;x.beginPath();for(const [cx,cy,sx,sy] of[[X,Y,-1,-1],[X+w,Y,1,-1],[X,Y+h,-1,1],[X+w,Y+h,1,1]]){x.moveTo(cx+sx*.4*pxmm,cy);x.lineTo(cx+sx*t,cy);x.moveTo(cx,cy+sy*.4*pxmm);x.lineTo(cx,cy+sy*t)}x.stroke()}}
    const cap=q('#p-cap').value.trim();if(cap){x.fillStyle='#333';x.font=`${Math.round(3.2*pxmm)}px "Be Vietnam Pro",system-ui,sans-serif`;x.textAlign='center';x.fillText(cap,S.width/2,S.height-2.2*pxmm)}
    return {S,...L}}
  function sheetPrev(){if(!q('#p-sp').isConnected)return;const L=layout();const P=q('#p-sp');const k=Math.min(300/L.PW,360/L.PH);const {S}=renderSheet(k);P.width=S.width;P.height=S.height;P.getContext('2d').drawImage(S,0,0);
    const n=L.pos.length;q('#p-fit').textContent=`Tờ ${q('#p-pp').selectedOptions[0].text}: xếp được ${n} ảnh`+(L.over?` — còn ${L.over} ảnh không đủ chỗ, giảm số lượng hoặc chọn giấy lớn hơn`:'')+'. Khi in chọn "Kích thước thực / 100%", không chọn "Vừa trang".'}
  q('#p-pdf').onclick=()=>TC.busy(q('#p-pdf'),async()=>{need1();res.clear();const {S,PW,PH,pos}=renderSheet(PXMM);const d=await PDFLib.PDFDocument.create();d.setTitle('Tờ in ảnh thẻ');d.setCreator('Tân Chi Số');const im=await TC.embedCanvas(d,S,false,.95);d.addPage([TC.mm(PW),TC.mm(PH)]).drawImage(im,{x:0,y:0,width:TC.mm(PW),height:TC.mm(PH)});
    res.file(`to-in-anh-the-${q('#p-pp').value}.pdf`,new Blob([await d.save()],{type:'application/pdf'}),pos.length+' ảnh')},res);
  q('#p-sj').onclick=()=>TC.busy(q('#p-sj'),async()=>{need1();res.clear();const {S,pos}=renderSheet(PXMM);res.file(`to-in-anh-the-${q('#p-pp').value}.jpg`,await jpgDpi(await TC.canvasBlob(S,'image/jpeg',.95)),pos.length+' ảnh · 300 dpi')},res);
  drawItems();draw();
  TC._ip={get T(){return T},get face(){return face},get aiOK(){return aiOK},get M(){return M},load:loadImg,get busy(){return busy}};
}});
})();
