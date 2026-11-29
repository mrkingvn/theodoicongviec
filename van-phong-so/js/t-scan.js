/* Scan & số hoá */
(function(){
'use strict';
const {$,$$,esc,el,field:F}=TC;
const add=o=>TC.add({cat:'scan',...o});
const IMG='image/*,.heic,.heif';
const pdfBlob=async d=>new Blob([await d.save()],{type:'application/pdf'});

/* ---- nắn phối cảnh ---- */
function homography(src,dst){const A=[],b=[];for(let i=0;i<4;i++){const[x,y]=src[i],[u,v]=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
  for(let i=0;i<8;i++){let mx=i;for(let k=i+1;k<8;k++)if(Math.abs(A[k][i])>Math.abs(A[mx][i]))mx=k;[A[i],A[mx]]=[A[mx],A[i]];[b[i],b[mx]]=[b[mx],b[i]];for(let k=i+1;k<8;k++){const f=A[k][i]/A[i][i];for(let j=i;j<8;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}
  const h=Array(8);for(let i=7;i>=0;i--){let s=b[i];for(let j=i+1;j<8;j++)s-=A[i][j]*h[j];h[i]=s/A[i][i]}return[...h,1]}
TC.warp=(src,q,maxW=2000)=>{const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let W=Math.round(Math.max(d(q[0],q[1]),d(q[3],q[2]))),H=Math.round(Math.max(d(q[0],q[3]),d(q[1],q[2])));const s=Math.min(1,maxW/Math.max(W,H));W=Math.round(W*s);H=Math.round(H*s);
  const h=homography([[0,0],[W,0],[W,H],[0,H]],q);const sx=src.getContext('2d').getImageData(0,0,src.width,src.height).data,SW=src.width,SH=src.height;
  const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d'),od=ox.createImageData(W,H),D=od.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=h[6]*x+h[7]*y+1;const u=(h[0]*x+h[1]*y+h[2])/z,v=(h[3]*x+h[4]*y+h[5])/z;const x0=Math.floor(u),y0=Math.floor(v);if(x0<0||y0<0||x0>=SW-1||y0>=SH-1)continue;const fx=u-x0,fy=v-y0;const k=(y*W+x)*4;
    for(let c=0;c<3;c++){const p=(yy,xx)=>sx[(yy*SW+xx)*4+c];D[k+c]=p(y0,x0)*(1-fx)*(1-fy)+p(y0,x0+1)*fx*(1-fy)+p(y0+1,x0)*(1-fx)*fy+p(y0+1,x0+1)*fx*fy}D[k+3]=255}
  ox.putImageData(od,0,0);return o};
TC.autoQuad=c=>{const S=320/Math.max(c.width,c.height);const w=Math.round(c.width*S),h=Math.round(c.height*S);const t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.drawImage(c,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
  const g=new Uint8Array(w*h);const hist=Array(256).fill(0);for(let i=0;i<w*h;i++){g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];hist[g[i]]++}
  let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];let sB=0,wB=0,best=0,thr=128;for(let i=0;i<256;i++){wB+=hist[i];if(!wB)continue;const wF=w*h-wB;if(!wF)break;sB+=i*hist[i];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)**2;if(v>best){best=v;thr=i}}
  let tl=[0,0,1e9],tr=[0,0,-1e9],br=[0,0,-1e9],bl=[0,0,1e9],cnt=0;
  for(let y=2;y<h-2;y++)for(let xx=2;xx<w-2;xx++){if(g[y*w+xx]<=thr)continue;let ok=0;for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]])if(g[(y+dy)*w+xx+dx]>thr)ok++;if(ok<4)continue;cnt++;
    if(xx+y<tl[2])tl=[xx,y,xx+y];if(xx+y>br[2])br=[xx,y,xx+y];if(xx-y>tr[2])tr=[xx,y,xx-y];if(xx-y<bl[2])bl=[xx,y,xx-y]}
  const frac=cnt/(w*h);if(frac<.15||frac>.97){const m=.03;return[[c.width*m,c.height*m],[c.width*(1-m),c.height*m],[c.width*(1-m),c.height*(1-m)],[c.width*m,c.height*(1-m)]]}
  return[tl,tr,br,bl].map(p=>[p[0]/S,p[1]/S])};
/* trình chỉnh 4 góc */
TC.quadEditor=(host,canvas,quad)=>{const wrap=el('<div class="qd"><div class="qd-in"></div></div>');host.append(wrap);const inn=$('.qd-in',wrap);const view=document.createElement('canvas');inn.append(view);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');inn.append(svg);
  let q=quad.map(p=>[...p]);const W=()=>view.clientWidth||1;
  const draw=()=>{const s=Math.min(1,900/canvas.width);view.width=canvas.width*s;view.height=canvas.height*s;view.getContext('2d').drawImage(canvas,0,0,view.width,view.height);paint()};
  const paint=()=>{const k=W()/canvas.width;svg.setAttribute('viewBox',`0 0 ${W()} ${view.clientHeight||1}`);svg.innerHTML=`<polygon points="${q.map(p=>p[0]*k+','+p[1]*k).join(' ')}" fill="rgba(232,178,44,.18)" stroke="#e8b22c" stroke-width="2"/>`+q.map((p,i)=>`<circle data-i="${i}" cx="${p[0]*k}" cy="${p[1]*k}" r="13" fill="#b3121c" stroke="#fff" stroke-width="3"/>`).join('')};
  let dg=-1;svg.addEventListener('pointerdown',e=>{const c=e.target.closest('circle');if(c){dg=+c.dataset.i;svg.setPointerCapture(e.pointerId);e.preventDefault()}});
  svg.addEventListener('pointermove',e=>{if(dg<0)return;const r=view.getBoundingClientRect();const k=canvas.width/r.width;q[dg]=[Math.max(0,Math.min(canvas.width,(e.clientX-r.left)*k)),Math.max(0,Math.min(canvas.height,(e.clientY-r.top)*k))];paint()});
  svg.addEventListener('pointerup',()=>dg=-1);new ResizeObserver(paint).observe(view);draw();
  return{get quad(){return q},set(nq){q=nq.map(p=>[...p]);paint()},el:wrap}};

/* ---- Scan tài liệu ---- */
add({id:'scan',name:'Scan tài liệu',desc:'Chụp giấy tờ bằng điện thoại: nắn thẳng 4 góc, làm rõ chữ, xuất PDF',icon:'scan',hot:1,open(r){r.innerHTML='';
  const box=el(`<div><div class="panel"><div class="row"><label class="btn" for="sc-cam">📷 Chụp ảnh</label><input id="sc-cam" type="file" accept="image/*" capture="environment" hidden><label class="btn alt" for="sc-f">Chọn ảnh có sẵn</label><input id="sc-f" type="file" accept="${IMG}" multiple hidden><span class="note">Đặt giấy trên nền tối, chụp thẳng, đủ sáng.</span></div></div><div class="sc-list"></div>
   <div class="panel"><div class="g3">${F('Bộ lọc','<select id="sc-m"><option value="doc" selected>Văn bản (trắng nền, đậm chữ)</option><option value="enhance">Màu tăng nét</option><option value="gray">Thang xám</option><option value="bw">Đen trắng</option><option value="none">Giữ màu gốc</option></select>')}${F('Khổ PDF','<select id="sc-s"><option value="A4">A4</option><option value="fit">Theo ảnh</option></select>')}${F('Tên file','<input type="text" id="sc-n" value="Ban-scan">')}</div><div class="row"><button class="btn" id="sc-go" disabled>Xuất PDF</button><button class="btn alt" id="sc-jpg" disabled>Xuất ảnh JPG</button></div><div class="outw"></div></div></div>`);r.append(box);
  const L=$('.sc-list',box),res=TC.out($('.outw',box));res.tool='Scan tài liệu';const pages=[];
  const addF=async files=>{for(const f of files){const c=await TC.imgCanvas({file:f,name:f.name},2600);const card=el(`<div class="panel sc-card"><div class="row" style="justify-content:space-between"><b>Trang ${pages.length+1}</b><span class="row"><button class="btn alt sm" data-a="auto">Tự tìm góc</button><button class="btn alt sm" data-a="full">Cả ảnh</button><button class="btn alt sm" data-a="rot">⟳ Xoay</button><button class="btn alt sm" data-a="del">Bỏ</button></span></div></div>`);L.append(card);
    const pg={c,card,ed:TC.quadEditor(card,c,TC.autoQuad(c))};pages.push(pg);
    card.onclick=e=>{const a=e.target.dataset.a;if(!a)return;if(a==='auto')pg.ed.set(TC.autoQuad(pg.c));if(a==='full')pg.ed.set([[0,0],[pg.c.width,0],[pg.c.width,pg.c.height],[0,pg.c.height]]);
      if(a==='rot'){const n=document.createElement('canvas');n.width=pg.c.height;n.height=pg.c.width;const x=n.getContext('2d');x.translate(n.width,0);x.rotate(Math.PI/2);x.drawImage(pg.c,0,0);pg.c=n;pg.ed.el.remove();pg.ed=TC.quadEditor(card,n,TC.autoQuad(n))}
      if(a==='del'){card.remove();pages.splice(pages.indexOf(pg),1)}$('#sc-go',box).disabled=$('#sc-jpg',box).disabled=!pages.length}}
    $('#sc-go',box).disabled=$('#sc-jpg',box).disabled=!pages.length};
  $('#sc-cam',box).onchange=e=>{addF([...e.target.files]);e.target.value=''};$('#sc-f',box).onchange=e=>{addF([...e.target.files]);e.target.value=''};
  const outC=()=>pages.map(p=>TC.filter(TC.warp(p.c,p.ed.quad,2200),$('#sc-m',box).value));
  $('#sc-go',box).onclick=()=>TC.busy($('#sc-go',box),async()=>{res.clear();const d=await PDFLib.PDFDocument.create();const fit=$('#sc-s',box).value==='fit';for(const c of outC()){const im=await TC.embedCanvas(d,c,false,.8);if(fit){const w=c.width*.36,h=c.height*.36;d.addPage([w,h]).drawImage(im,{x:0,y:0,width:w,height:h})}else{const [W,H]=TC.PAPER.A4;const s=Math.min(W/im.width,H/im.height);d.addPage([W,H]).drawImage(im,{x:(W-im.width*s)/2,y:(H-im.height*s)/2,width:im.width*s,height:im.height*s})}}res.file(TC.clean($('#sc-n',box).value)+'.pdf',await pdfBlob(d),d.getPageCount()+' trang')},res);
  $('#sc-jpg',box).onclick=()=>TC.busy($('#sc-jpg',box),async()=>{res.clear();let i=0;for(const c of outC())res.file(`${TC.clean($('#sc-n',box).value)}-${++i}.jpg`,await TC.canvasBlob(c,'image/jpeg',.88))},res)}});

/* ---- OCR bằng AI ---- */
const toImages=async(fs,max=12)=>{const out=[];for(const f of fs){if(/pdf$/i.test(f.name)){const pj=await TC.openPdf(f.file);for(let i=0;i<pj.numPages&&out.length<max;i++){const c=await TC.renderPage(pj,i,1.8);out.push({blob:await TC.canvasBlob(c,'image/jpeg',.85),label:`${f.name} — trang ${i+1}`,c})}}else if(out.length<max){const c=await TC.imgCanvas(f,2000);out.push({blob:await TC.canvasBlob(c,'image/jpeg',.85),label:f.name,c})}}return out};
TC.toImages=toImages;
add({id:'ocr',name:'OCR nhận dạng chữ',desc:'Lấy chữ tiếng Việt từ ảnh chụp, bản scan; xuất Word, TXT hoặc PDF tìm kiếm được',icon:'ocr',hot:1,open(r){TC.simple(r,{name:'OCR',accept:IMG+',.pdf',multi:1,hint:'Ảnh chụp văn bản hoặc PDF scan (tối đa 12 trang mỗi lần)',btn:'Nhận dạng chữ',
  opts:F('Xuất ra','<select id="o-o"><option value="docx">Word (.docx)</option><option value="txt">TXT</option><option value="pdf">PDF scan có lớp chữ (tìm kiếm được)</option></select>')+'<p class="note">Dùng trợ lý AI của Claude để đọc ảnh — chữ viết tay, con dấu có thể nhận sai, hãy đối chiếu bản gốc.</p>',
  async run(fs,res,q){const imgs=await toImages(fs);const texts=[];for(let i=0;i<imgs.length;i++){const st=res.text(`Đang đọc ${i+1}/${imgs.length}: ${imgs[i].label}…`);
      const r2=await TC.ai('Chép lại CHÍNH XÁC toàn bộ chữ trong ảnh (tiếng Việt có dấu), giữ xuống dòng và thứ tự đọc; bảng ghi dạng | cột |. Không thêm lời bình, không sửa chính tả. Chỗ không đọc được ghi [không rõ].',{images:[imgs[i].blob],modelTier:'default'});texts.push(r2.text.trim());st.remove()}
    const all=texts.map((t,i)=>imgs.length>1?`[${imgs[i].label}]\n${t}`:t).join('\n\n');const pre=el('<pre class="out"></pre>');pre.textContent=all;res.node(pre);const cp=el('<button class="btn alt" type="button">Sao chép chữ</button>');cp.onclick=()=>TC.copy(all,cp);res.node(cp);
    const o=q('#o-o').value,nm=TC.base(fs[0].name)+'_ocr';
    if(o==='txt')res.file(nm+'.txt',new Blob([all],{type:'text/plain'}));
    if(o==='docx'){const bl=[];texts.forEach((t,i)=>{if(i)bl.push({t:'pb'});bl.push(...TC.textBlocks(t).map(b=>({...b,size:13})))});res.file(nm+'.docx',await TC.docx(bl))}
    if(o==='pdf'){const d=await PDFLib.PDFDocument.create();const Fo=await TC.fonts(d,'r');for(let i=0;i<imgs.length;i++){const c=imgs[i].c;const im=await TC.embedCanvas(d,c,false,.8);const [W,H]=TC.PAPER.A4;const s=Math.min(W/im.width,H/im.height);const p=d.addPage([W,H]);const x0=(W-im.width*s)/2,y0=(H-im.height*s)/2;p.drawImage(im,{x:x0,y:y0,width:im.width*s,height:im.height*s});
      const lines=texts[i].split('\n');const lh=(im.height*s)/Math.max(lines.length,1);lines.forEach((ln,k)=>{if(!ln.trim())return;const sz=Math.max(4,Math.min(12,lh*.8));const w=Fo.r.widthOfTextAtSize(ln.normalize('NFC'),sz);const sc=Math.min(1,(im.width*s)/w);p.drawText(ln.normalize('NFC'),{x:x0,y:y0+im.height*s-(k+1)*lh,size:sz*sc,font:Fo.r,opacity:0})})}
      res.file(nm+'.pdf',await pdfBlob(d),'có lớp chữ ẩn')}}})}});

/* ---- CCCD & hộ chiếu đúng kích thước ---- */
const truesize=(id,name,desc,wmm,hmm,sides,extra)=>add({id,name,desc,icon:'id',open(r){r.innerHTML='';const box=el(`<div><div class="panel"><p class="note">Chụp ${sides.join(' và ')}. Kéo 4 chấm đỏ vào đúng 4 góc giấy tờ. Bản in ra đúng kích thước thật ${wmm}×${hmm} mm.</p><div class="row">${sides.map((s,i)=>`<label class="btn alt" for="ts-${i}">${s}</label><input id="ts-${i}" type="file" accept="${IMG}" hidden>`).join('')}</div></div><div class="ts-ed"></div><div class="panel">${F('Số bản trên tờ A4','<select id="ts-n"><option value="1">1 bộ</option><option value="2">2 bộ</option><option value="3">3 bộ</option></select>')}${F('Bộ lọc','<select id="ts-m"><option value="none">Màu gốc</option><option value="enhance">Tăng nét</option><option value="gray">Thang xám</option></select>')}${extra?'<label class="ck"><input type="checkbox" id="ts-ai"> Đọc thông tin bằng AI (mã MRZ, họ tên, số)</label>':''}<p class="note">Bản sao giấy tờ tùy thân chỉ dùng đúng mục đích. Có thể dùng "Thêm watermark" để ghi "Chỉ dùng để …".</p><button class="btn" id="ts-go">Tạo PDF A4</button><div class="outw"></div></div></div>`);r.append(box);
  const res=TC.out($('.outw',box));res.tool=name;const eds=[];
  sides.forEach((s,i)=>$('#ts-'+i,box).onchange=async e=>{const f=e.target.files[0];if(!f)return;const c=await TC.imgCanvas({file:f,name:f.name},2200);const host=el(`<div class="panel"><b>${s}</b></div>`);if(eds[i])eds[i].host.remove();$('.ts-ed',box).append(host);eds[i]={c,ed:TC.quadEditor(host,c,TC.autoQuad(c)),host}});
  $('#ts-go',box).onclick=()=>TC.busy($('#ts-go',box),async()=>{res.clear();if(!eds.filter(Boolean).length)throw new Error('Hãy chụp/chọn ảnh.');const d=await PDFLib.PDFDocument.create();const [W,H]=TC.PAPER.A4;const p=d.addPage([W,H]);const w=TC.mm(wmm),h=TC.mm(hmm);const n=+$('#ts-n',box).value;
    const ims=[];for(const e of eds.filter(Boolean)){const c=TC.filter(TC.warp(e.c,e.ed.quad,1400),$('#ts-m',box).value);ims.push(await TC.embedCanvas(d,c,false,.9))}
    const per=ims.length;const gap=TC.mm(8);const tot=n*per;const cols=tot>3?2:1;const rows=Math.ceil(tot/cols);const gw=cols*w+(cols-1)*gap,gh=rows*h+(rows-1)*gap;let k=0;
    for(let s=0;s<n;s++)for(const im of ims){const cx=k%cols,cy=Math.floor(k/cols);const x=(W-gw)/2+cx*(w+gap),y=H-(H-gh)/2-(cy+1)*h-cy*gap;p.drawImage(im,{x,y,width:w,height:h});p.drawRectangle({x,y,width:w,height:h,borderColor:PDFLib.rgb(.7,.7,.7),borderWidth:.3});k++}
    res.file(TC.clean(name)+'.pdf',await pdfBlob(d),'A4, đúng kích thước');
    if(extra&&$('#ts-ai',box).checked){const blob=await TC.canvasBlob(TC.warp(eds[0].c,eds[0].ed.quad,1600),'image/jpeg',.9);const js=await TC.aiJson('Đọc giấy tờ trong ảnh. Trả JSON {"loai":"","so":"","ho_ten":"","ngay_sinh":"","gioi_tinh":"","quoc_tich":"","ngay_cap":"","ngay_het_han":"","noi_cap":"","mrz":""}. Trường không thấy để trống.',{images:[blob]});
      const t=el('<table class="kv"></table>');Object.entries(js).forEach(([k2,v])=>{const tr=document.createElement('tr');tr.innerHTML='<th></th><td></td>';tr.cells[0].textContent=k2.replace(/_/g,' ');tr.cells[1].textContent=v;t.append(tr)});res.node(t)}},res)}});
truesize('cccd','Scan CCCD','Đặt 2 mặt căn cước lên một trang A4 đúng kích thước thật',85.6,53.98,['Mặt trước','Mặt sau']);
truesize('passport','Scan hộ chiếu','Trang thông tin hộ chiếu đúng cỡ thật, đọc mã MRZ',125,88,['Trang thông tin'],1);

/* ---- Bảng → Excel ---- */
add({id:'table2xl',name:'Bảng → Excel',desc:'Chụp bảng số liệu giấy, AI tách dòng cột ra file Excel',icon:'excel',hot:1,open(r){TC.simple(r,{name:'Bảng → Excel',accept:IMG+',.pdf',multi:1,hint:'Ảnh chụp bảng hoặc PDF scan',btn:'Tách bảng',
  async run(fs,res){const imgs=await TC.toImages(fs,10);const sheets=[];for(let i=0;i<imgs.length;i++){const st=res.text(`AI đang đọc bảng ${i+1}/${imgs.length}…`);
    const rows=await TC.aiJson('Trích bảng trong ảnh thành JSON: mảng các dòng, mỗi dòng là mảng chuỗi các ô, đúng thứ tự cột, kể cả dòng tiêu đề. Số giữ nguyên cách viết. Ô trống ghi "". Ô gộp thì lặp lại giá trị.',{images:[imgs[i].blob],modelTier:'default'});st.remove();
    if(Array.isArray(rows)&&rows.length){sheets.push({name:'Bảng '+(i+1),rows:rows.map(rw=>rw.map(v=>{const s=String(v??'');return /^-?\d{1,3}(\.\d{3})+(,\d+)?$|^-?\d+(,\d+)?$/.test(s)?TC.num(s):s}))});
      const t=el('<div class="scroll"><table class="tbl"></table></div>');rows.slice(0,15).forEach(rw=>{const tr=document.createElement('tr');rw.forEach(c=>{const td=document.createElement('td');td.textContent=c;tr.append(td)});$('table',t).append(tr)});res.node(t)}}
    if(!sheets.length)throw new Error('Không nhận ra bảng nào.');res.file(TC.base(fs[0].name)+'.xlsx',await TC.xlsxBlob(sheets),sheets.length+' bảng')}})}});

/* ---- Quét mã QR & mã vạch ---- */
const parseCode=t=>{const out=[];if(/^000201/.test(t)){const tlv=(s)=>{const o={};let i=0;while(i+4<=s.length){const id=s.slice(i,i+2),l=+s.slice(i+2,i+4);o[id]=s.slice(i+4,i+4+l);i+=4+l}return o};const a=tlv(t);const m=a['38']?tlv(a['38']):{};const acc=m['01']?tlv(m['01']):{};const add=a['62']?tlv(a['62']):{};
    const bank=(TC.BANKS.find(b=>b[1]===acc['00'])||[])[0];out.push(['Loại','Mã VietQR chuyển khoản'],['Ngân hàng',bank||acc['00']||''],['Số tài khoản',acc['01']||''],['Số tiền',a['54']?TC.money(a['54'])+' đ':'(người chuyển tự nhập)'],['Nội dung',add['08']||''],['Tên',a['59']||''])}
  else if(/^WIFI:/i.test(t)){const g=k=>(t.match(new RegExp(k+':((?:\\\\;|[^;])*)'))||[])[1]||'';out.push(['Loại','Wi-Fi'],['Tên mạng',g('S')],['Mật khẩu',g('P')],['Bảo mật',g('T')])}
  else if(/^BEGIN:VCARD/i.test(t)){const g=k=>(t.match(new RegExp('^'+k+'[^:]*:(.*)$','mi'))||[])[1]||'';out.push(['Loại','Danh thiếp (vCard)'],['Họ tên',g('FN')],['Điện thoại',g('TEL')],['Email',g('EMAIL')],['Đơn vị',g('ORG')])}
  else if(/^https?:\/\//i.test(t))out.push(['Loại','Đường dẫn web'],['Địa chỉ',t]);
  else if(/^\d{12}\|/.test(t)){const p=t.split('|');out.push(['Loại','Mã QR căn cước'],['Số định danh',p[0]],['Họ tên',p[2]||''],['Ngày sinh',p[3]||''],['Giới tính',p[4]||''],['Địa chỉ',p[5]||''],['Ngày cấp',p[6]||''])}
  else out.push(['Nội dung',t]);return out};
add({id:'qrscan',name:'Quét mã QR & mã vạch',desc:'Đọc QR, VietQR, Wi-Fi, danh thiếp, mã vạch từ ảnh; có lịch sử, xuất CSV',icon:'qr',open(r){TC.simple(r,{name:'Quét QR',accept:IMG,multi:1,capture:0,hint:'Ảnh chụp mã QR hoặc mã vạch (chụp gần, rõ nét)',btn:'Đọc mã',
  left:'<p class="note"><label class="btn alt sm" for="qr-cam">📷 Chụp mã</label><input id="qr-cam" type="file" accept="image/*" capture="environment" hidden></p>',
  init(q,{fb}){q('#qr-cam').onchange=e=>{fb.add(e.target.files);e.target.value=''}},
  async run(fs,res){await TC.lib('jsqr');const H=JSON.parse(localStorage.getItem('tanchi-qr')||'[]');
    for(const f of fs){const c=await TC.imgCanvas(f,1600);const x=c.getContext('2d');let codes=[];
      if('BarcodeDetector' in window){try{const bd=new BarcodeDetector();codes=(await bd.detect(c)).map(b=>({t:b.rawValue,f:b.format}))}catch(e){}}
      if(!codes.length){for(const s of [1,.6,.35]){const w=Math.round(c.width*s),h=Math.round(c.height*s);const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(c,0,0,w,h);const d=t.getContext('2d').getImageData(0,0,w,h);const q2=jsQR(d.data,w,h,{inversionAttempts:'attemptBoth'});if(q2){codes=[{t:q2.data,f:'qr_code'}];break}}}
      const card=el('<div class="panel"><h3></h3></div>');$('h3',card).textContent=f.name;
      if(!codes.length){card.append(el('<p class="note">Không đọc được mã. Hãy chụp gần, đủ sáng, mã nằm thẳng. Mã vạch 1D cần trình duyệt Chrome/Edge.</p>'))}
      codes.forEach(cd=>{const t=el('<table class="kv"></table>');parseCode(cd.t).forEach(([k,v])=>{const tr=document.createElement('tr');tr.innerHTML='<th></th><td></td>';tr.cells[0].textContent=k;tr.cells[1].textContent=v;t.append(tr)});card.append(t);const b=el('<button class="btn alt sm" type="button">Sao chép nội dung</button>');b.onclick=()=>TC.copy(cd.t,b);card.append(b);H.unshift({t:cd.t,f:cd.f,at:Date.now()})});res.node(card)}
    try{localStorage.setItem('tanchi-qr',JSON.stringify(H.slice(0,200)))}catch(e){}
    if(H.length){const csv='Thời gian,Loại,Nội dung\n'+H.map(h=>`${new Date(h.at).toLocaleString('vi-VN')},${h.f},"${String(h.t).replace(/"/g,'""')}"`).join('\n');res.file('lich-su-quet-ma.csv',new Blob(['﻿'+csv],{type:'text/csv'}),H.length+' mã đã quét')}}})}});

/* ---- Scan hoá đơn ---- */
add({id:'invscan',name:'Scan hoá đơn',desc:'AI đọc người bán, MST, số, ngày, tổng tiền, VAT ra Excel và sổ hoá đơn',icon:'receipt',open(r){TC.simple(r,{name:'Scan hoá đơn',accept:IMG+',.pdf',multi:1,hint:'Ảnh hoặc PDF hoá đơn (mỗi file một hoá đơn)',btn:'Đọc hoá đơn',
  opts:F('Loại hoá đơn','<select id="o-k"><option value="mua">Hoá đơn mua vào</option><option value="ban">Hoá đơn bán ra</option></select>')+'<label class="ck"><input type="checkbox" id="o-s" checked> Lưu vào Sổ hoá đơn</label>',
  async run(fs,res,q){const rows=[['Tệp','Ký hiệu','Số HĐ','Ngày','Đơn vị bán','MST bán','Đơn vị mua','MST mua','Tiền hàng','Thuế suất','Tiền thuế','Tổng thanh toán']];
    for(const f of fs){const [im]=await TC.toImages([f],1);const st=res.text('Đang đọc '+f.name+'…');
      const j=await TC.aiJson('Đọc hoá đơn trong ảnh. Trả JSON {"ky_hieu":"","so":"","ngay":"dd/mm/yyyy","ban_ten":"","ban_mst":"","mua_ten":"","mua_mst":"","tien_hang":0,"thue_suat":"","tien_thue":0,"tong":0}. Số tiền là số nguyên đồng, không dấu chấm.',{images:[im.blob]});st.remove();
      rows.push([f.name,j.ky_hieu,j.so,j.ngay,j.ban_ten,j.ban_mst,j.mua_ten,j.mua_mst,+j.tien_hang||0,j.thue_suat,+j.tien_thue||0,+j.tong||0]);
      if(q('#o-s').checked){const [dd,mm,yy]=String(j.ngay||'').split('/');await TC.store.put('invoices',{kind:q('#o-k').value,no:j.so,serial:j.ky_hieu,date:yy?`${yy}-${mm}-${dd}`:TC.today(),party:q('#o-k').value==='mua'?j.ban_ten:j.mua_ten,tax:q('#o-k').value==='mua'?j.ban_mst:j.mua_mst,net:+j.tien_hang||0,vat:+j.tien_thue||0,total:+j.tong||0,note:'scan: '+f.name})}}
    const t=el('<div class="scroll"><table class="tbl"></table></div>');rows.forEach((rw,i)=>{const tr=document.createElement('tr');rw.forEach(c=>{const td=document.createElement(i?'td':'th');td.textContent=typeof c==='number'?TC.money(c):c;tr.append(td)});$('table',t).append(tr)});res.node(t);
    res.file('hoa-don-scan.xlsx',await TC.xlsxBlob([{name:'Hoá đơn',rows,cols:[18,10,10,12,28,14,28,14,14,8,14,14]}]),(rows.length-1)+' hoá đơn')}})}});

/* ---- Scan danh thiếp ---- */
add({id:'cardscan',name:'Scan danh thiếp',desc:'AI đọc tên, chức vụ, điện thoại, email; lưu thẳng vào Danh bạ',icon:'card',open(r){TC.simple(r,{name:'Scan danh thiếp',accept:IMG,multi:1,hint:'Ảnh danh thiếp',btn:'Đọc danh thiếp',
  async run(fs,res){for(const f of fs){const [im]=await TC.toImages([f],1);const j=await TC.aiJson('Đọc danh thiếp. Trả JSON {"name":"","title":"","org":"","phone":"","email":"","address":"","web":""}.',{images:[im.blob]});
    const card=el('<div class="panel"><table class="kv"></table><button class="btn sm" type="button">Lưu vào Danh bạ</button></div>');const L={name:'Họ tên',title:'Chức vụ',org:'Đơn vị',phone:'Điện thoại',email:'Email',address:'Địa chỉ',web:'Website'};
    Object.entries(L).forEach(([k,l])=>{const tr=document.createElement('tr');tr.innerHTML='<th></th><td><input type="text"></td>';tr.cells[0].textContent=l;tr.querySelector('input').value=j[k]||'';tr.querySelector('input').dataset.k=k;$('table',card).append(tr)});
    $('button',card).onclick=async e=>{const o={};$$('input',card).forEach(i=>o[i.dataset.k]=i.value);o.unit=o.org;await TC.store.put('contacts',o);e.target.textContent='Đã lưu ✓'};res.node(card)}}})}});

/* ---- Scan sách ---- */
add({id:'bookscan',name:'Scan sách',desc:'Ảnh chụp 2 trang mở, tự tách đôi, ghép thành PDF sách',icon:'book',open(r){TC.simple(r,{name:'Scan sách',accept:IMG,multi:1,hint:'Ảnh chụp mỗi lần 2 trang sách',opts:F('Bộ lọc','<select id="o-m"><option value="doc">Văn bản</option><option value="gray">Thang xám</option><option value="none">Màu gốc</option></select>')+F('Vị trí gáy sách (% bề ngang)','<input type="number" id="o-g" value="50" min="30" max="70">')+'<label class="ck"><input type="checkbox" id="o-1"> Ảnh chỉ có 1 trang, không tách</label>',
  async run(fs,res,q){const d=await PDFLib.PDFDocument.create();const g=(+q('#o-g').value||50)/100,one=q('#o-1').checked;const [W,H]=TC.PAPER.A5;
    for(const f of fs){let c=await TC.imgCanvas(f,3000);c=TC.warp(c,TC.autoQuad(c),3000);const parts=one?[[0,c.width]]:[[0,c.width*g],[c.width*g,c.width]];
      for(const[a,b]of parts){const p=document.createElement('canvas');p.width=Math.round(b-a);p.height=c.height;p.getContext('2d').drawImage(c,a,0,b-a,c.height,0,0,b-a,c.height);TC.filter(p,q('#o-m').value);const im=await TC.embedCanvas(d,p,false,.8);const s=Math.min(W/im.width,H/im.height);d.addPage([W,H]).drawImage(im,{x:(W-im.width*s)/2,y:(H-im.height*s)/2,width:im.width*s,height:im.height*s})}}
    res.file('sach-scan.pdf',await pdfBlob(d),d.getPageCount()+' trang A5')}})}});
add({id:'scanbox',name:'Hồ sơ scan',desc:'Danh sách file đã scan, xử lý — tìm theo tên, công cụ, ngày',icon:'folder',open(r){TC.go('docs')}});
})();
