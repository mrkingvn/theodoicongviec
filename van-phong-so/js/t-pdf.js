/* PDF Center — sắp xếp, chỉnh sửa, bảo mật, kiểm tra */
(function(){
'use strict';
const {$,$$,esc,el,field:F}=TC;
const P=()=>PDFLib;
const pdfBlob=async d=>new Blob([await d.save()],{type:'application/pdf'});
const pick=async(src,idx)=>{const d=await P().PDFDocument.create();(await d.copyPages(src,idx)).forEach(p=>d.addPage(p));return d};
const A='.pdf,application/pdf';
const add=(o)=>TC.add({cat:'pdf',...o});
const meta=d=>d.getPageCount()+' trang';

/* ===== Sắp xếp & tổ chức ===== */
add({id:'merge',name:'Ghép PDF',desc:'Gộp nhiều file thành một bộ hồ sơ, sắp thứ tự trước khi ghép',icon:'merge',hot:1,open(r){TC.simple(r,{name:'Ghép PDF',accept:A+',image/*',multi:1,min:2,hint:'PDF hoặc ảnh — chọn nhiều file, dùng ↑ ↓ để xếp thứ tự',
  opts:F('Tên file kết quả','<input type="text" id="o-n" value="Ho-so-gop">')+'<label class="ck"><input type="checkbox" id="o-bm"> Mỗi file bắt đầu ở trang lẻ (khi in 2 mặt)</label>',
  async run(fs,res,q){const d=await P().PDFDocument.create();const odd=!q('#o-bm').checked?0:1;
    for(const f of fs){if(odd&&d.getPageCount()%2){const lp=d.getPage(d.getPageCount()-1);d.addPage([lp.getWidth(),lp.getHeight()])}
      if(/pdf$/i.test(f.name)){const s=await TC.loadPdf(f.file);(await d.copyPages(s,s.getPageIndices())).forEach(p=>d.addPage(p))}
      else{const c=await TC.imgCanvas(f,2400);const im=await TC.embedCanvas(d,c);const [W,H]=TC.PAPER.A4,m=20,sc=Math.min((W-2*m)/im.width,(H-2*m)/im.height);d.addPage([W,H]).drawImage(im,{x:(W-im.width*sc)/2,y:(H-im.height*sc)/2,width:im.width*sc,height:im.height*sc})}}
    res.file(TC.clean(q('#o-n').value)+'.pdf',await pdfBlob(d),meta(d))}})}});

add({id:'split',name:'Tách PDF',desc:'Tách theo khoảng trang, theo mỗi N trang hoặc từng trang',icon:'split',hot:1,open(r){TC.simple(r,{name:'Tách PDF',accept:A,
  opts:F('Cách tách','<select id="o-m"><option value="range">Theo khoảng trang tự chọn</option><option value="every">Mỗi N trang thành một file</option><option value="each">Mỗi trang một file</option><option value="half">Chia đôi file</option></select>')+F('Khoảng trang (mỗi nhóm cách nhau dấu ;)','<input type="text" id="o-r" placeholder="VD: 1-3; 4-6; 7-cuối">')+F('N trang mỗi file','<input type="number" id="o-n" value="2" min="1">'),
  async run([f],res,q){const s=await TC.loadPdf(f.file),n=s.getPageCount(),m=q('#o-m').value;let groups=[];
    if(m==='range')groups=q('#o-r').value.split(';').map(g=>g.trim()).filter(Boolean).map(g=>({lab:g.replace(/\s/g,''),idx:TC.pages(g,n)}));
    if(m==='every'){const k=Math.max(1,+q('#o-n').value||1);for(let i=0;i<n;i+=k)groups.push({lab:`${i+1}-${Math.min(n,i+k)}`,idx:[...Array(Math.min(k,n-i)).keys()].map(j=>i+j)})}
    if(m==='each')for(let i=0;i<n;i++)groups.push({lab:String(i+1),idx:[i]});
    if(m==='half'){const h=Math.ceil(n/2);groups=[{lab:'1-'+h,idx:[...Array(h).keys()]},{lab:(h+1)+'-'+n,idx:[...Array(n-h).keys()].map(j=>j+h)}]}
    groups=groups.filter(g=>g.idx.length);if(!groups.length)throw new Error(`Hãy ghi khoảng trang hợp lệ (file có ${n} trang).`);
    for(const g of groups){const d=await pick(s,g.idx);res.file(`${TC.base(f.name)}_trang-${g.lab.replace(/,/g,'_')}.pdf`,await pdfBlob(d),meta(d))}}})}});

/* Trình sắp xếp trang trực quan: dùng cho sắp xếp, xoay, xoá, trích */
function organizer(r,mode){
  r.innerHTML='';const box=el(`<div class="panel"><div class="org-top row"></div><div class="thumbs"></div><div class="row" style="margin-top:14px"><button class="btn" id="go" disabled>Lưu thành PDF mới</button><span class="note" id="st"></span></div><div class="outw"></div></div>`);r.append(box);
  const fb=TC.fileBox($('.org-top',box),{accept:A,hint:'Chọn file PDF — các trang sẽ hiện dạng ảnh nhỏ',onChange:fs=>load(fs[0])});
  const T=$('.thumbs',box),res=TC.out($('.outw',box));res.tool='Sắp xếp trang';let src=null,cards=[],file=null,dragI=null;
  const tb=el(`<div class="row tbar"><button class="btn alt" data-a="sel">Chọn tất cả</button><button class="btn alt" data-a="rl">⟲ Xoay trái</button><button class="btn alt" data-a="rr">⟳ Xoay phải</button><button class="btn alt" data-a="del">Xoá trang chọn</button><button class="btn alt" data-a="keep">Chỉ giữ trang chọn</button><button class="btn alt" data-a="rev">Đảo ngược thứ tự</button></div>`);
  box.insertBefore(tb,T);tb.hidden=true;
  async function load(f){T.innerHTML='';cards=[];file=f;$('#go',box).disabled=!f;tb.hidden=!f;if(!f)return;$('#st',box).textContent='Đang dựng ảnh trang…';
    src=await TC.loadPdf(f.file);const pj=await TC.openPdf(f.file);
    for(let i=0;i<pj.numPages;i++){const c={i,rot:0,sel:mode==='extract'?false:false,del:false};cards.push(c)}draw();
    for(let i=0;i<pj.numPages;i++){const cv=await TC.renderPage(pj,i,.32);const img=$(`[data-k="${i}"] .im`,T);if(img){img.innerHTML='';img.append(cv)}}
    $('#st',box).textContent=`${pj.numPages} trang. Kéo thả để đổi chỗ, bấm để chọn.`}
  function draw(){const keep=[...T.querySelectorAll('.im canvas')].reduce((m,c)=>{m[c.parentNode.parentNode.dataset.k]=c;return m},{});
    T.innerHTML=cards.map((c,pos)=>`<div class="th${c.sel?' sel':''}" draggable="true" data-k="${c.i}" data-p="${pos}"><div class="im" style="transform:rotate(${c.rot}deg)"></div><div class="tl"><span>Trang ${c.i+1}</span><span><button data-b="l" aria-label="Sang trái">‹</button><button data-b="r" aria-label="Sang phải">›</button><button data-b="x" aria-label="Xoá">✕</button></span></div></div>`).join('');
    for(const[k,c]of Object.entries(keep)){const im=$(`[data-k="${k}"] .im`,T);if(im)im.append(c)}}
  T.onclick=e=>{const th=e.target.closest('.th');if(!th)return;const p=+th.dataset.p;const b=e.target.closest('button');
    if(b){if(b.dataset.b==='x')cards.splice(p,1);else{const j=b.dataset.b==='l'?p-1:p+1;if(j>=0&&j<cards.length)[cards[p],cards[j]]=[cards[j],cards[p]]}}else cards[p].sel=!cards[p].sel;draw()};
  T.addEventListener('dragstart',e=>{const th=e.target.closest('.th');if(th)dragI=+th.dataset.p});
  T.addEventListener('dragover',e=>e.preventDefault());
  T.addEventListener('drop',e=>{e.preventDefault();const th=e.target.closest('.th');if(!th||dragI===null)return;const j=+th.dataset.p;const [c]=cards.splice(dragI,1);cards.splice(j,0,c);dragI=null;draw()});
  tb.onclick=e=>{const a=e.target.dataset.a;if(!a)return;const sel=cards.filter(c=>c.sel);const tgt=sel.length?sel:cards;
    if(a==='sel'){const all=cards.every(c=>c.sel);cards.forEach(c=>c.sel=!all)}
    if(a==='rl'||a==='rr')tgt.forEach(c=>c.rot=(c.rot+(a==='rr'?90:270))%360);
    if(a==='del')cards=cards.filter(c=>!c.sel);if(a==='keep'&&sel.length)cards=sel;if(a==='rev')cards.reverse();draw()};
  $('#go',box).onclick=()=>TC.busy($('#go',box),async()=>{res.clear();if(!cards.length)throw new Error('Không còn trang nào.');const d=await P().PDFDocument.create();
    const ps=await d.copyPages(src,cards.map(c=>c.i));ps.forEach((p,k)=>{const r0=p.getRotation().angle;if(cards[k].rot)p.setRotation(P().degrees((r0+cards[k].rot)%360));d.addPage(p)});
    res.file(TC.base(file.name)+'_da-sap-xep.pdf',await pdfBlob(d),meta(d))},res);
}
add({id:'pages',name:'Sắp xếp trang',desc:'Kéo thả ảnh trang để đổi thứ tự, xoay, xoá',icon:'sort',hot:1,open:r=>organizer(r)});
add({id:'delpage',name:'Xoá trang',desc:'Bỏ những trang thừa, trang trắng',icon:'trash',open(r){TC.simple(r,{name:'Xoá trang',accept:A,opts:F('Các trang cần xoá','<input type="text" id="o-p" placeholder="VD: 2, 5-7">')+'<p class="note">Muốn chọn bằng mắt? Dùng công cụ <a href="#sap-xep" data-go="pages">Sắp xếp trang</a>.</p>',
  async run([f],res,q){const s=await TC.loadPdf(f.file),n=s.getPageCount(),del=new Set(TC.pages(q('#o-p').value,n));if(!del.size)throw new Error('Hãy ghi số trang cần xoá.');const keep=[...Array(n).keys()].filter(i=>!del.has(i));if(!keep.length)throw new Error('Không thể xoá hết các trang.');const d=await pick(s,keep);res.file(TC.base(f.name)+'_da-xoa-trang.pdf',await pdfBlob(d),meta(d))}})}});
add({id:'extract',name:'Trích xuất trang',desc:'Lấy các trang chọn ra thành file mới',icon:'split',open(r){TC.simple(r,{name:'Trích xuất trang',accept:A,opts:F('Các trang cần lấy (theo đúng thứ tự ghi)','<input type="text" id="o-p" placeholder="VD: 1, 3-4, 9">'),
  async run([f],res,q){const s=await TC.loadPdf(f.file),idx=TC.pages(q('#o-p').value,s.getPageCount());if(!idx.length)throw new Error('Hãy ghi số trang.');const d=await pick(s,idx);res.file(TC.base(f.name)+'_trich.pdf',await pdfBlob(d),meta(d))}})}});
add({id:'rotate',name:'Xoay PDF',desc:'Xoay tất cả hoặc một số trang 90°, 180°',icon:'rot',open(r){TC.simple(r,{name:'Xoay PDF',accept:A,opts:F('Góc xoay','<select id="o-d"><option value="90">90° theo chiều kim đồng hồ</option><option value="180">180°</option><option value="270">90° ngược chiều</option></select>')+F('Trang áp dụng (để trống = tất cả)','<input type="text" id="o-p" placeholder="VD: 2, 4-6">')+F('Hoặc chỉ','<select id="o-w"><option value="">— tất cả trang đã ghi —</option><option value="odd">Trang lẻ</option><option value="even">Trang chẵn</option><option value="land">Trang nằm ngang</option></select>'),
  async run([f],res,q){const d=await TC.loadPdf(f.file),ps=d.getPages();let idx=q('#o-p').value.trim()?TC.pages(q('#o-p').value,ps.length):ps.map((_,i)=>i);const w=q('#o-w').value;
    if(w==='odd')idx=idx.filter(i=>i%2===0);if(w==='even')idx=idx.filter(i=>i%2===1);if(w==='land')idx=idx.filter(i=>{const p=ps[i],a=p.getRotation().angle%180;return a?p.getHeight()>p.getWidth():p.getWidth()>p.getHeight()});
    const dg=+q('#o-d').value;idx.forEach(i=>ps[i].setRotation(P().degrees((ps[i].getRotation().angle+dg)%360)));res.file(TC.base(f.name)+'_xoay.pdf',await pdfBlob(d),idx.length+' trang được xoay')}})}});
add({id:'reverse',name:'Đảo ngược thứ tự',desc:'Lật thứ tự trang khi scan bị ngược từ cuối lên',icon:'sort',open(r){TC.simple(r,{name:'Đảo ngược thứ tự',accept:A,
  async run([f],res){const s=await TC.loadPdf(f.file);const d=await pick(s,s.getPageIndices().reverse());res.file(TC.base(f.name)+'_dao-nguoc.pdf',await pdfBlob(d),meta(d))}})}});
add({id:'interleave',name:'Ghép scan 2 mặt',desc:'Trộn file mặt trước và mặt sau thành đúng thứ tự',icon:'merge',open(r){TC.simple(r,{name:'Ghép scan 2 mặt',accept:A,multi:1,min:2,hint:'Chọn file mặt trước trước, rồi file mặt sau',opts:'<label class="ck"><input type="checkbox" id="o-r" checked> Mặt sau được scan ngược (từ trang cuối)</label>',
  async run(fs,res,q){const a=await TC.loadPdf(fs[0].file),b=await TC.loadPdf(fs[1].file);const d=await P().PDFDocument.create();const A1=await d.copyPages(a,a.getPageIndices());let B1=await d.copyPages(b,b.getPageIndices());if(q('#o-r').checked)B1.reverse();
    for(let i=0;i<Math.max(A1.length,B1.length);i++){if(A1[i])d.addPage(A1[i]);if(B1[i])d.addPage(B1[i])}res.file(TC.base(fs[0].name)+'_2-mat.pdf',await pdfBlob(d),meta(d))}})}});

/* nhiều trang/tờ, tập sách, cắt đôi, poster, đổi khổ, lề */
add({id:'nup',name:'Nhiều trang trên một tờ',desc:'In 2, 4, 6 hoặc 9 trang trên một tờ A4 để tiết kiệm giấy',icon:'grid',open(r){TC.simple(r,{name:'Nhiều trang/tờ',accept:A,opts:F('Số trang mỗi tờ','<select id="o-n"><option value="2">2 trang</option><option value="4" selected>4 trang</option><option value="6">6 trang</option><option value="9">9 trang</option></select>')+F('Khổ giấy ra','<select id="o-s"><option>A4</option><option>A3</option></select>')+'<label class="ck"><input type="checkbox" id="o-b" checked> Kẻ viền quanh từng trang</label>',
  async run([f],res,q){const s=await TC.loadPdf(f.file),n=+q('#o-n').value;const d=await P().PDFDocument.create();const [c,rw]={2:[2,1],4:[2,2],6:[2,3],9:[3,3]}[n];
    let [W,H]=TC.PAPER[q('#o-s').value];if(n===2){[W,H]=[H,W]}const ep=await d.embedPages(s.getPages());const g=10,cw=(W-g*(c+1))/c,ch=(H-g*(rw+1))/rw;
    for(let i=0;i<ep.length;i+=n){const pg=d.addPage([W,H]);for(let k=0;k<n&&i+k<ep.length;k++){const e=ep[i+k],cx=k%c,cy=Math.floor(k/c);const sc=Math.min(cw/e.width,ch/e.height);const w=e.width*sc,h=e.height*sc;const x=g+cx*(cw+g)+(cw-w)/2,y=H-g-(cy+1)*ch-cy*g+(ch-h)/2;
      pg.drawPage(e,{x,y,width:w,height:h});if(q('#o-b').checked)pg.drawRectangle({x,y,width:w,height:h,borderColor:P().rgb(.6,.6,.6),borderWidth:.5})}}
    res.file(`${TC.base(f.name)}_${n}-trang-1-to.pdf`,await pdfBlob(d),meta(d))}})}});
add({id:'booklet',name:'Tạo tập sách',desc:'Sắp trang để in 2 mặt, gập đôi thành cuốn',icon:'book',open(r){TC.simple(r,{name:'Tạo tập sách',accept:A,opts:'<p class="note">Kết quả là các tờ A4 nằm ngang, mỗi mặt 2 trang A5. In 2 mặt, lật theo cạnh ngắn, rồi gập đôi và đóng gáy.</p>',
  async run([f],res){const s=await TC.loadPdf(f.file);const d=await P().PDFDocument.create();const ep=await d.embedPages(s.getPages());let n=ep.length;const pad=(4-n%4)%4;const seq=[...ep,...Array(pad).fill(null)];n=seq.length;
    const [H,W]=TC.PAPER.A4;const place=(pg,e,left)=>{if(!e)return;const cw=W/2-16,chh=H-24,sc=Math.min(cw/e.width,chh/e.height);const w=e.width*sc,h=e.height*sc;pg.drawPage(e,{x:(left?0:W/2)+(W/2-w)/2,y:(H-h)/2,width:w,height:h})};
    for(let s2=0;s2<n/4;s2++){const a=d.addPage([W,H]);place(a,seq[n-1-2*s2],1);place(a,seq[2*s2],0);const b=d.addPage([W,H]);place(b,seq[2*s2+1],1);place(b,seq[n-2-2*s2],0)}
    res.file(TC.base(f.name)+'_tap-sach.pdf',await pdfBlob(d),`${d.getPageCount()/2} tờ in 2 mặt`)}})}});
add({id:'halve',name:'Cắt đôi trang',desc:'Tách trang scan 2 trang sách thành 2 trang riêng',icon:'split',open(r){TC.simple(r,{name:'Cắt đôi trang',accept:A,opts:F('Hướng cắt','<select id="o-d"><option value="v">Dọc (trái | phải)</option><option value="h">Ngang (trên / dưới)</option></select>')+'<label class="ck"><input type="checkbox" id="o-r"> Trang bên phải đứng trước (sách tiếng Nhật, Ả Rập)</label>',
  async run([f],res,q){const s=await TC.loadPdf(f.file);const d=await P().PDFDocument.create();const v=q('#o-d').value==='v',rtl=q('#o-r').checked;
    for(const p of s.getPages()){const e=await d.embedPage(p);const w=e.width,h=e.height;const halves=v?[[0,0,w/2,h],[w/2,0,w/2,h]]:[[0,h/2,w,h/2],[0,0,w,h/2]];if(rtl)halves.reverse();
      for(const[x,y,hw,hh]of halves){const pg=d.addPage([hw,hh]);pg.drawPage(e,{x:-x,y:-y,width:w,height:h})}}
    res.file(TC.base(f.name)+'_cat-doi.pdf',await pdfBlob(d),meta(d))}})}});
add({id:'poster',name:'In PDF thành poster',desc:'Phóng to một trang ra nhiều tờ A4 để ghép lại',icon:'grid',open(r){TC.simple(r,{name:'Poster',accept:A,opts:F('Trang cần phóng','<input type="number" id="o-p" value="1" min="1">')+F('Số tờ ngang × dọc','<div class="row"><input type="number" id="o-c" value="2" min="1" max="8" style="width:90px"> × <input type="number" id="o-rw" value="2" min="1" max="8" style="width:90px"></div>')+F('Phần chồng mép để dán (mm)','<input type="number" id="o-o" value="10" min="0" max="30">'),
  async run([f],res,q){const s=await TC.loadPdf(f.file);const pi=Math.min(s.getPageCount(),Math.max(1,+q('#o-p').value))-1;const d=await P().PDFDocument.create();const e=await d.embedPage(s.getPage(pi));
    const c=+q('#o-c').value||2,rw=+q('#o-rw').value||2,ov=TC.mm(+q('#o-o').value||0);const [W,H]=TC.PAPER.A4;const land=e.width>e.height;const [PW,PH]=land?[H,W]:[W,H];
    const tw=c*PW-(c-1)*ov,th=rw*PH-(rw-1)*ov;const sc=Math.min(tw/e.width,th/e.height);const ew=e.width*sc,eh=e.height*sc;const ox=(tw-ew)/2,oy=(th-eh)/2;
    for(let ry=0;ry<rw;ry++)for(let cx=0;cx<c;cx++){const pg=d.addPage([PW,PH]);const x0=cx*(PW-ov),y0=(rw-1-ry)*(PH-ov);pg.drawPage(e,{x:ox-x0,y:oy-y0,width:ew,height:eh});
      pg.drawText(`${ry+1}-${cx+1}`,{x:8,y:8,size:8,color:P().rgb(.5,.5,.5)})}
    res.file(`${TC.base(f.name)}_poster-${c}x${rw}.pdf`,await pdfBlob(d),`${c*rw} tờ`)}})}});
add({id:'resize',name:'Đổi khổ trang',desc:'Chuyển về A4, A3, A5, Letter… có căn lề và hướng',icon:'paper',open(r){TC.simple(r,{name:'Đổi khổ trang',accept:A,opts:F('Khổ giấy mới','<select id="o-s">'+Object.keys(TC.PAPER).map(k=>`<option${k==='A4'?' selected':''}>${k}</option>`).join('')+'</select>')+F('Hướng','<select id="o-o"><option value="auto">Giữ theo từng trang</option><option value="p">Dọc</option><option value="l">Ngang</option></select>')+F('Lề (mm)','<input type="number" id="o-m" value="0" min="0" max="50">')+'<label class="ck"><input type="checkbox" id="o-f" checked> Thu phóng nội dung cho vừa khổ</label>',
  async run([f],res,q){const s=await TC.loadPdf(f.file);const d=await P().PDFDocument.create();const [a,b]=TC.PAPER[q('#o-s').value],o=q('#o-o').value,m=TC.mm(+q('#o-m').value||0),fit=q('#o-f').checked;
    for(const p of s.getPages()){const e=await d.embedPage(p);const rot=p.getRotation().angle%180!==0;const ew=rot?e.height:e.width,eh=rot?e.width:e.height;const land=o==='l'||(o==='auto'&&ew>eh);const [W,H]=land?[b,a]:[a,b];
      const sc=fit?Math.min((W-2*m)/ew,(H-2*m)/eh):1;const pg=d.addPage([W,H]);const w=ew*sc,h=eh*sc;
      if(rot){pg.drawPage(e,{x:(W+w)/2,y:(H-h)/2,width:e.width*sc,height:e.height*sc,rotate:P().degrees(90)})}else pg.drawPage(e,{x:(W-w)/2,y:(H-h)/2,width:w,height:h})}
    res.file(`${TC.base(f.name)}_${q('#o-s').value}.pdf`,await pdfBlob(d),meta(d))}})}});
add({id:'crop',name:'Cắt lề PDF',desc:'Tự cắt viền trắng hoặc cắt theo số mm',icon:'crop',open(r){TC.simple(r,{name:'Cắt lề',accept:A,opts:F('Cách cắt','<select id="o-m"><option value="auto">Tự động cắt viền trắng</option><option value="mm">Theo số mm mỗi cạnh</option></select>')+'<div class="g4">'+['Trên','Dưới','Trái','Phải'].map((l,i)=>F(l+' (mm)',`<input type="number" id="o-${i}" value="10" min="0">`)).join('')+'</div>'+F('Chừa thêm khi tự động (mm)','<input type="number" id="o-pad" value="4" min="0">'),
  async run([f],res,q){const d=await TC.loadPdf(f.file);const ps=d.getPages();const auto=q('#o-m').value==='auto';const pj=auto?await TC.openPdf(f.file):null;const pad=TC.mm(+q('#o-pad').value||0);
    for(let i=0;i<ps.length;i++){const p=ps[i];const mb=p.getMediaBox();let [t,b,l,rr]=[0,1,2,3].map(k=>TC.mm(+q('#o-'+k).value||0));
      if(auto){const c=await TC.renderPage(pj,i,.5);const x=c.getContext('2d'),D=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
        for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){const k=(y*c.width+xx)*4;if(D[k]<235||D[k+1]<235||D[k+2]<235){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
        if(x1<=x0)continue;const s=c._vp.width/c.width;l=x0*s-pad;rr=(c.width-x1)*s-pad;t=y0*s-pad;b=(c.height-y1)*s-pad;[t,b,l,rr]=[t,b,l,rr].map(v=>Math.max(0,v));
        if(p.getRotation().angle)continue}
      const nb={x:mb.x+l,y:mb.y+b,width:mb.width-l-rr,height:mb.height-t-b};if(nb.width<20||nb.height<20)continue;p.setCropBox(nb.x,nb.y,nb.width,nb.height);p.setMediaBox(nb.x,nb.y,nb.width,nb.height)}
    res.file(TC.base(f.name)+'_cat-le.pdf',await pdfBlob(d),meta(d))}})}});

/* ===== Đóng dấu chữ, số trang, đầu/chân trang, lớp phủ ===== */
const textPng=async(txt,color,fontPx=140,font='700 {s}px "Be Vietnam Pro",Arial,sans-serif')=>{const c=document.createElement('canvas'),x=c.getContext('2d');const f=font.replace('{s}',fontPx);x.font=f;const w=Math.ceil(x.measureText(txt).width)+40;c.width=w;c.height=Math.ceil(fontPx*1.4);x.font=f;x.fillStyle=color;x.textBaseline='middle';x.fillText(txt,20,c.height/2);return c};
add({id:'watermark',name:'Thêm watermark',desc:'Đóng chữ mờ "DỰ THẢO", "BẢN SAO", "MẬT" hoặc ảnh logo',icon:'mark',hot:1,open(r){TC.simple(r,{name:'Watermark',accept:A,
  opts:F('Chữ watermark','<input type="text" id="o-t" value="DỰ THẢO">')+'<div class="row chipsrow">'+['DỰ THẢO','BẢN SAO','MẬT','TÀI LIỆU NỘI BỘ','ĐÃ HUỶ'].map(t=>`<button class="btn alt sm" type="button" data-mk="${t}">${t}</button>`).join('')+'</div>'+
  '<div class="g2">'+F('Màu','<input type="color" id="o-c" value="#c0141e">')+F('Độ đậm (%)','<input type="number" id="o-o" value="18" min="3" max="80">')+F('Kiểu','<select id="o-k"><option value="diag">Chéo giữa trang</option><option value="center">Ngang giữa trang</option><option value="tile">Lặp kín trang</option><option value="top">Góc trên phải</option></select>')+F('Cỡ (% bề ngang)','<input type="number" id="o-s" value="75" min="10" max="100">')+'</div>'+F('Hoặc dùng ảnh (logo, con dấu) thay chữ','<input type="file" id="o-im" accept="image/*">')+F('Trang áp dụng (để trống = tất cả)','<input type="text" id="o-p">'),
  init(q,{R}){R.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(b)q('#o-t').value=b.dataset.mk})},
  async run([f],res,q){const d=await TC.loadPdf(f.file);let c;const imf=q('#o-im').files[0];if(imf)c=await TC.imgCanvas(imf,1600);else c=await textPng(q('#o-t').value.trim()||'DỰ THẢO',q('#o-c').value);
    const im=await d.embedPng(await(await TC.canvasBlob(c,'image/png')).arrayBuffer());const op=Math.min(80,Math.max(3,+q('#o-o').value||18))/100,k=q('#o-k').value,scl=(+q('#o-s').value||75)/100;
    const ps=d.getPages();const idx=q('#o-p').value.trim()?TC.pages(q('#o-p').value,ps.length):ps.map((_,i)=>i);
    for(const i of idx){const p=ps[i];const {width:W,height:H}=p.getSize();
      const put=(cx,cy,iw,ang)=>{const ih=iw*im.height/im.width,th=ang*Math.PI/180;const ox=iw/2*Math.cos(th)-ih/2*Math.sin(th),oy=iw/2*Math.sin(th)+ih/2*Math.cos(th);p.drawImage(im,{x:cx-ox,y:cy-oy,width:iw,height:ih,rotate:P().degrees(ang),opacity:op})};
      if(k==='diag')put(W/2,H/2,Math.hypot(W,H)*scl*.8,Math.atan2(H,W)*180/Math.PI);
      if(k==='center')put(W/2,H/2,W*scl,0);
      if(k==='top')put(W-W*.18,H-40,W*.3*scl/0.75,0);
      if(k==='tile'){const iw=W*scl*.4;for(let yy=60;yy<H;yy+=iw*.7)for(let xx=60;xx<W+iw;xx+=iw*1.2)put(xx,yy,iw,30)}}
    res.file(TC.base(f.name)+'_watermark.pdf',await pdfBlob(d),idx.length+' trang')}})}});

add({id:'pagenum',name:'Đánh số trang',desc:'Thêm số trang, chọn vị trí, kiểu số, trang bắt đầu',icon:'num',hot:1,open(r){TC.simple(r,{name:'Đánh số trang',accept:A,
  opts:'<div class="g2">'+F('Kiểu số','<select id="o-f"><option value="{n}">1, 2, 3…</option><option value="Trang {n}">Trang 1</option><option value="Trang {n}/{N}">Trang 1/10</option><option value="- {n} -">- 1 -</option></select>')+F('Vị trí','<select id="o-p"><option value="tc">Giữa đầu trang (NĐ 30)</option><option value="bc" selected>Giữa chân trang</option><option value="br">Góc phải chân trang</option><option value="bl">Góc trái chân trang</option><option value="tr">Góc phải đầu trang</option></select>')+F('Bắt đầu đánh từ trang','<input type="number" id="o-s" value="1" min="1">')+F('Số đầu tiên là','<input type="number" id="o-n" value="1" min="0">')+F('Cỡ chữ','<input type="number" id="o-z" value="12" min="6" max="24">')+F('Lề (mm)','<input type="number" id="o-m" value="10" min="3" max="40">')+'</div><p class="note">Theo Nghị định 30/2020: số trang ghi ở giữa phía trên, từ trang thứ hai.</p>',
  async run([f],res,q){const d=await TC.loadPdf(f.file);const F2=await TC.fonts(d,'r');const ps=d.getPages(),st=Math.max(1,+q('#o-s').value||1),n0=+q('#o-n').value,fmt=q('#o-f').value,pos=q('#o-p').value,sz=+q('#o-z').value||12,m=TC.mm(+q('#o-m').value||10);const tot=ps.length-st+n0;
    ps.forEach((p,i)=>{if(i+1<st)return;const s=fmt.replace('{n}',i+1-st+n0).replace('{N}',tot);const w=F2.r.widthOfTextAtSize(s,sz);const {width:W,height:H}=p.getSize();
      const x=pos[1]==='c'?(W-w)/2:pos[1]==='r'?W-m-w:m;const y=pos[0]==='t'?H-m-sz:m;p.drawText(s,{x,y,size:sz,font:F2.r})});
    res.file(TC.base(f.name)+'_danh-so.pdf',await pdfBlob(d),meta(d))}})}});

add({id:'headfoot',name:'Header & footer',desc:'Thêm chữ, logo, mã hồ sơ, ngày, số trang ở đầu và chân trang',icon:'paper',open(r){TC.simple(r,{name:'Header & footer',accept:A,
  opts:'<p class="note">Có thể dùng {n} số trang, {N} tổng số trang, {ngay} ngày hôm nay, {ten} tên file.</p><div class="g3">'+['Đầu trái','Đầu giữa','Đầu phải','Chân trái','Chân giữa','Chân phải'].map((l,i)=>F(l,`<input type="text" id="o-${i}" value="${esc([TC.C.unitShort,'','{ngay}','','Trang {n}/{N}',''][i])}">`)).join('')+'</div><div class="g2">'+F('Cỡ chữ','<input type="number" id="o-z" value="10">')+F('Lề (mm)','<input type="number" id="o-m" value="8">')+'</div>'+F('Logo ở đầu trái (tuỳ chọn)','<input type="file" id="o-l" accept="image/*">')+'<label class="ck"><input type="checkbox" id="o-ln" checked> Kẻ đường phân cách</label><label class="ck"><input type="checkbox" id="o-1"> Bỏ qua trang đầu</label>',
  async run([f],res,q){const d=await TC.loadPdf(f.file);const F2=await TC.fonts(d,'r');const ps=d.getPages(),N=ps.length,sz=+q('#o-z').value||10,m=TC.mm(+q('#o-m').value||8);const ngay=new Date().toLocaleDateString('vi-VN');
    let logo=null;if(q('#o-l').files[0])logo=await TC.embedCanvas(d,await TC.imgCanvas(q('#o-l').files[0],600),true);
    ps.forEach((p,i)=>{if(i===0&&q('#o-1').checked)return;const {width:W,height:H}=p.getSize();
      for(let k=0;k<6;k++){let s=q('#o-'+k).value;if(!s)continue;s=s.replace(/\{n\}/g,i+1).replace(/\{N\}/g,N).replace(/\{ngay\}/g,ngay).replace(/\{ten\}/g,TC.base(f.name)).normalize('NFC');
        const w=F2.r.widthOfTextAtSize(s,sz);let x=k%3===0?m+(logo&&k===0?sz*2.4:0):k%3===1?(W-w)/2:W-m-w;const y=k<3?H-m-sz:m;p.drawText(s,{x,y,size:sz,font:F2.r})}
      if(logo&&!(i===0&&q('#o-1').checked)){const h=sz*2,w=h*logo.width/logo.height;p.drawImage(logo,{x:m,y:H-m-h+sz*.3,width:w,height:h})}
      if(q('#o-ln').checked){p.drawLine({start:{x:m,y:H-m-sz-4},end:{x:W-m,y:H-m-sz-4},thickness:.4});p.drawLine({start:{x:m,y:m+sz+4},end:{x:W-m,y:m+sz+4},thickness:.4})}});
    res.file(TC.base(f.name)+'_header-footer.pdf',await pdfBlob(d),meta(d))}})}});

add({id:'overlay',name:'Lớp phủ PDF',desc:'Lồng mẫu tiêu đề thư hoặc nền vào dưới các trang',icon:'layers',open(r){TC.simple(r,{name:'Lớp phủ',accept:A,multi:1,min:2,hint:'File 1: văn bản cần phủ — File 2: mẫu nền / tiêu đề thư (lấy trang đầu)',
  opts:F('Đặt mẫu','<select id="o-w"><option value="under">Nằm dưới nội dung</option><option value="over">Nằm trên nội dung</option></select>')+F('Áp dụng cho','<select id="o-a"><option value="all">Tất cả trang</option><option value="first">Chỉ trang đầu</option></select>'),
  async run(fs,res,q){const s=await TC.loadPdf(fs[0].file),t=await TC.loadPdf(fs[1].file);const d=await P().PDFDocument.create();const tp=await d.embedPage(t.getPage(0));const under=q('#o-w').value==='under',first=q('#o-a').value==='first';
    const eps=await d.embedPages(s.getPages());eps.forEach((e,i)=>{const pg=d.addPage([e.width,e.height]);const use=!first||i===0;if(use&&under)pg.drawPage(tp,{x:0,y:0,width:e.width,height:e.height});pg.drawPage(e,{x:0,y:0});if(use&&!under)pg.drawPage(tp,{x:0,y:0,width:e.width,height:e.height})});
    res.file(TC.base(fs[0].name)+'_lop-phu.pdf',await pdfBlob(d),meta(d))}})}});

/* ===== Trình chỉnh sửa PDF: chú thích, ký, đóng dấu, bôi đen, ô nhập ===== */
function editor(r,startTool){
  r.innerHTML='';const box=el(`<div class="ed"><div class="panel ed-side"><div class="ed-file"></div>
   <div class="ed-tools">
    <p class="lbl">Công cụ</p>
    <div class="tgrid">${[['move','Chọn / di chuyển'],['text','Thêm chữ'],['white','Che trắng (sửa chữ)'],['hl','Tô sáng'],['rect','Khung chữ nhật'],['arrow','Mũi tên'],['check','Dấu ✓'],['cross','Dấu ✗'],['sign','Chữ ký'],['stamp','Con dấu / ảnh'],['redact','Bôi đen vĩnh viễn'],['field','Ô nhập liệu'],['link','Liên kết']].map(([k,l])=>`<button type="button" data-t="${k}">${l}</button>`).join('')}</div>
    <div class="ed-opt"></div>
    <div class="row"><button class="btn alt sm" id="e-del" type="button">Xoá mục chọn</button><button class="btn alt sm" id="e-undo" type="button">Hoàn tác</button></div>
    <button class="btn" id="e-save" type="button" style="width:100%;margin-top:12px">Lưu PDF</button><div class="outw"></div>
   </div></div>
   <div class="ed-main"><div class="ed-nav row"><button class="btn alt sm" id="e-prev">‹ Trang trước</button><span id="e-pg" class="note"></span><button class="btn alt sm" id="e-next">Trang sau ›</button><button class="btn alt sm" id="e-zm">−</button><button class="btn alt sm" id="e-zp">+</button></div><div class="ed-stage"><div class="ed-page"><canvas></canvas><div class="ed-layer"></div></div><p class="empty ed-empty">Chọn một file PDF ở bên trái để bắt đầu.</p></div></div></div>`);
  r.append(box);
  const res=TC.out($('.outw',box));res.tool='Chỉnh sửa PDF';
  const cv=$('.ed-page canvas',box),layer=$('.ed-layer',box),pageEl=$('.ed-page',box);pageEl.hidden=true;
  let pj=null,file=null,cur=0,zoom=1,tool=startTool||'text',items=[],sel=null,hist=[];
  const opt=$('.ed-opt',box);
  const sigs=()=>TC.sigs.get();
  const OPT={
    text:()=>F('Nội dung','<textarea id="x-t" rows="2">'+esc(TC.C.unitShort)+'</textarea>')+'<div class="g2">'+F('Cỡ','<input type="number" id="x-s" value="13">')+F('Màu','<input type="color" id="x-c" value="#000000">')+'</div><label class="ck"><input type="checkbox" id="x-b"> Chữ đậm</label><p class="note">Bấm vào trang để đặt chữ.</p>',
    white:()=>'<p class="note">Kéo một khung trên trang để che phần chữ cũ, rồi dùng "Thêm chữ" để gõ nội dung mới.</p>',
    hl:()=>F('Màu','<input type="color" id="x-c" value="#ffe14d">')+'<p class="note">Kéo khung trên đoạn cần tô.</p>',
    rect:()=>'<div class="g2">'+F('Màu viền','<input type="color" id="x-c" value="#c0141e">')+F('Độ dày','<input type="number" id="x-w" value="1.5" step=".5">')+'</div>',
    arrow:()=>F('Màu','<input type="color" id="x-c" value="#c0141e">')+'<p class="note">Kéo từ gốc tới đầu mũi tên.</p>',
    check:()=>F('Màu','<input type="color" id="x-c" value="#0b2a8a">')+F('Cỡ','<input type="number" id="x-s" value="16">'),
    cross:()=>F('Màu','<input type="color" id="x-c" value="#c0141e">')+F('Cỡ','<input type="number" id="x-s" value="16">'),
    sign:()=>`<p class="note">Vẽ chữ ký hoặc chọn chữ ký đã lưu, rồi bấm lên trang.</p><div id="x-pad"></div><div class="row"><button class="btn alt sm" type="button" id="x-clr">Xoá nét</button><button class="btn alt sm" type="button" id="x-keep">Lưu chữ ký này</button></div><div class="saved">${sigs().filter(s=>s.kind==='sign').map(s=>`<button type="button" class="sv" data-id="${s.id}"><img alt="" src="${s.url}"></button>`).join('')}</div>${F('Hoặc tải ảnh chữ ký','<input type="file" id="x-up" accept="image/*">')}`,
    stamp:()=>`<p class="note">Tải ảnh con dấu (đã scan) hoặc ảnh bất kỳ; nền trắng sẽ được làm trong suốt.</p>${F('Ảnh','<input type="file" id="x-up" accept="image/*">')}<label class="ck"><input type="checkbox" id="x-red" checked> Ảnh con dấu màu đỏ (chỉ giữ nét đỏ)</label><div class="saved">${sigs().filter(s=>s.kind==='stamp').map(s=>`<button type="button" class="sv" data-id="${s.id}"><img alt="" src="${s.url}"></button>`).join('')}</div>${F('Hoặc dấu chữ','<select id="x-ts"><option value="">— không —</option><option>ĐÃ KIỂM TRA</option><option>ĐÃ DUYỆT</option><option>BẢN SAO</option><option>KHẨN</option><option>THƯỢNG KHẨN</option><option>HOẢ TỐC</option><option>MẬT</option><option>ĐÃ VÀO SỔ</option></select>')}`,
    redact:()=>'<p class="note">Kéo khung trên phần cần xoá. Khi lưu, trang có vùng bôi đen sẽ được chuyển thành ảnh để chữ bên dưới bị xoá hẳn, không khôi phục được.</p>',
    field:()=>F('Tên ô','<input type="text" id="x-n" value="o_nhap">')+F('Loại','<select id="x-k"><option value="text">Ô chữ</option><option value="check">Ô đánh dấu</option></select>')+'<p class="note">Kéo khung để tạo ô người khác có thể điền.</p>',
    link:()=>F('Địa chỉ web (https://…) hoặc số trang','<input type="text" id="x-u" placeholder="https://bacninh.gov.vn hoặc 3">')+'<p class="note">Kéo khung vùng bấm được.</p>',
    move:()=>'<p class="note">Kéo mục để di chuyển, kéo góc dưới phải để đổi cỡ. Bấm "Xoá mục chọn" để bỏ.</p>'};
  let pad=null,pendingImg=null;
  const setTool=t=>{tool=t;$$('.tgrid button',box).forEach(b=>b.classList.toggle('on',b.dataset.t===t));opt.innerHTML=OPT[t]();pendingImg=null;
    if(t==='sign'){pad=TC.pad($('#x-pad',opt),150);$('#x-clr',opt).onclick=()=>pad.clear();$('#x-keep',opt).onclick=()=>{const c=pad.png();if(!c)return;const a=sigs();a.push({id:TC.uid(),kind:'sign',url:c.toDataURL('image/png')});TC.sigs.set(a);setTool('sign')}}
    $$('.sv',opt).forEach(b=>b.onclick=()=>{$$('.sv',opt).forEach(x=>x.classList.remove('on'));b.classList.add('on');pendingImg=sigs().find(s=>s.id===b.dataset.id).url});
    const up=$('#x-up',opt);if(up)up.onchange=async()=>{const c=await TC.imgCanvas(up.files[0],1200);const k=TC.knockout(c,200,t==='stamp'&&$('#x-red',opt).checked?'red':null);pendingImg=k.toDataURL('image/png');const a=sigs();a.push({id:TC.uid(),kind:t==='stamp'?'stamp':'sign',url:pendingImg});TC.sigs.set(a)}};
  $('.tgrid',box).onclick=e=>{const b=e.target.closest('[data-t]');if(b)setTool(b.dataset.t)};
  const fb=TC.fileBox($('.ed-file',box),{accept:A,hint:'Một file PDF',onChange:async fs=>{if(!fs[0])return;file=fs[0];pj=await TC.openPdf(file.file);items=[];hist=[];cur=0;$('.ed-empty',box).hidden=true;pageEl.hidden=false;await show()}});
  async function show(){const pg=await pj.getPage(cur+1);const v1=pg.getViewport({scale:1});const avail=Math.min(900,($('.ed-stage',box).clientWidth||700)-8);const sc=avail/v1.width*zoom;
    await TC.renderPage(pj,cur,sc*(window.devicePixelRatio>1?1.5:1),cv);cv.style.width=v1.width*sc+'px';cv.style.height=v1.height*sc+'px';pageEl.style.width=v1.width*sc+'px';pageEl.style.height=v1.height*sc+'px';
    pageEl._s=sc;pageEl._h=v1.height;$('#e-pg',box).textContent=`Trang ${cur+1}/${pj.numPages}`;paint()}
  const S=()=>pageEl._s;
  function paint(){layer.innerHTML='';for(const it of items.filter(i=>i.p===cur)){const d=document.createElement('div');d.className='ei '+it.k+(it===sel?' sel':'');const s=S();
      Object.assign(d.style,{left:it.x*s+'px',top:it.y*s+'px',width:(it.w||0)*s+'px',height:(it.h||0)*s+'px'});
      if(it.k==='text'){d.textContent=it.t;Object.assign(d.style,{fontSize:it.s*s+'px',color:it.c,fontWeight:it.b?'700':'400',width:'auto',height:'auto',whiteSpace:'pre',lineHeight:1.2,fontFamily:'Tinos,"Times New Roman",serif'})}
      else if(it.k==='img'){const im=document.createElement('img');im.src=it.url;im.alt='';d.append(im)}
      else if(it.k==='check'||it.k==='cross'){d.textContent=it.k==='check'?'✓':'✗';Object.assign(d.style,{fontSize:it.s*1.3*s+'px',color:it.c,width:'auto',height:'auto',lineHeight:1})}
      else if(it.k==='hl')d.style.background=it.c+'66';else if(it.k==='rect')d.style.border=`${Math.max(1,it.lw*s)}px solid ${it.c}`;else if(it.k==='white')d.style.background='#fff';else if(it.k==='redact')d.style.background='#000';
      else if(it.k==='field'){d.textContent=it.n;d.style.border='1px dashed #0b2a8a';d.style.background='#dfe8ff88';d.style.fontSize='11px'}
      else if(it.k==='link'){d.style.border='1px dashed #0a7';d.textContent='↗'}
      else if(it.k==='arrow'){const svg=`<svg width="100%" height="100%" style="overflow:visible;position:absolute;inset:0"><defs><marker id="ah${items.indexOf(it)}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${it.c}"/></marker></defs><line x1="${(it.x1-it.x)*s}" y1="${(it.y1-it.y)*s}" x2="${(it.x2-it.x)*s}" y2="${(it.y2-it.y)*s}" stroke="${it.c}" stroke-width="2" marker-end="url(#ah${items.indexOf(it)})"/></svg>`;d.innerHTML=svg;d.style.border='0'}
      if(it.k!=='text'&&it.k!=='check'&&it.k!=='cross'&&it.k!=='arrow'){const hdl=document.createElement('span');hdl.className='hd';d.append(hdl)}
      d._it=it;layer.append(d)}}
  const pt=e=>{const r0=layer.getBoundingClientRect();return[(e.clientX-r0.left)/S(),(e.clientY-r0.top)/S()]};
  let drag=null;
  layer.addEventListener('pointerdown',e=>{if(!pj)return;e.preventDefault();const [x,y]=pt(e);const hit=e.target.closest('.ei');
    if(hit&&(tool==='move'||e.target.classList.contains('hd'))){sel=hit._it;drag={m:e.target.classList.contains('hd')?'size':'move',x,y,ox:sel.x,oy:sel.y,ow:sel.w,oh:sel.h,o1:[sel.x1,sel.y1,sel.x2,sel.y2]};paint();layer.setPointerCapture(e.pointerId);return}
    const g=id=>$(id,opt);
    if(tool==='text'){const t=(g('#x-t').value||'').trim();if(!t)return;push({k:'text',p:cur,x,y,t,s:+g('#x-s').value||13,c:g('#x-c').value,b:g('#x-b').checked});return}
    if(tool==='check'||tool==='cross'){const s=+g('#x-s').value||16;push({k:tool,p:cur,x:x-s*.4,y:y-s*.6,s,c:g('#x-c').value});return}
    if(tool==='sign'||tool==='stamp'){let url=pendingImg;if(tool==='sign'&&pad&&pad.dirty){const c=pad.png();if(c)url=c.toDataURL('image/png')}
      if(tool==='stamp'&&g('#x-ts').value){const c=stampText(g('#x-ts').value);url=c.toDataURL('image/png')}
      if(!url){alert2('Hãy vẽ hoặc chọn ảnh trước.');return}TC.loadImg(url).then(im=>{const w=tool==='sign'?140:(g('#x-ts')&&g('#x-ts').value?150:110),h=w*im.naturalHeight/im.naturalWidth;push({k:'img',p:cur,x:x-w/2,y:y-h/2,w,h,url})});return}
    if(tool==='move'){sel=null;paint();return}
    drag={m:'new',x,y,it:null};layer.setPointerCapture(e.pointerId)});
  layer.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=pt(e);
    if(drag.m==='move'){const dx=x-drag.x,dy=y-drag.y;sel.x=drag.ox+dx;sel.y=drag.oy+dy;if(sel.k==='arrow'){sel.x1=drag.o1[0]+dx;sel.y1=drag.o1[1]+dy;sel.x2=drag.o1[2]+dx;sel.y2=drag.o1[3]+dy}paint();return}
    if(drag.m==='size'){sel.w=Math.max(8,drag.ow+x-drag.x);if(sel.k==='img')sel.h=sel.w*drag.oh/drag.ow;else sel.h=Math.max(6,drag.oh+y-drag.y);paint();return}
    if(drag.m==='new'){const g=id=>$(id,opt);if(!drag.it){drag.it={k:tool,p:cur,c:g('#x-c')?g('#x-c').value:'#000',lw:g('#x-w')?+g('#x-w').value:1.5,n:g('#x-n')?g('#x-n').value:'',fk:g('#x-k')?g('#x-k').value:'',u:g('#x-u')?g('#x-u').value:''};items.push(drag.it);hist.push(drag.it)}
      const it=drag.it;it.x=Math.min(x,drag.x);it.y=Math.min(y,drag.y);it.w=Math.abs(x-drag.x);it.h=Math.abs(y-drag.y);if(tool==='arrow'){it.x1=drag.x;it.y1=drag.y;it.x2=x;it.y2=y}paint()}});
  layer.addEventListener('pointerup',()=>{if(drag&&drag.m==='new'&&drag.it&&drag.it.w<3&&drag.it.h<3&&tool!=='arrow'){items.splice(items.indexOf(drag.it),1);hist.pop();paint()}drag=null});
  const push=it=>{items.push(it);hist.push(it);sel=it;paint()};
  const alert2=m=>{res.clear();res.text(m)};
  function stampText(t){const c=document.createElement('canvas');const fs=64;const x=c.getContext('2d');x.font=`700 ${fs}px "Be Vietnam Pro",Arial`;const w=x.measureText(t).width+60;c.width=w;c.height=fs+50;x.font=`700 ${fs}px "Be Vietnam Pro",Arial`;x.strokeStyle=x.fillStyle='#c0141e';x.lineWidth=6;x.strokeRect(6,6,w-12,c.height-12);x.textBaseline='middle';x.fillText(t,30,c.height/2+2);return c}
  $('#e-del',box).onclick=()=>{if(sel){items.splice(items.indexOf(sel),1);sel=null;paint()}};
  $('#e-undo',box).onclick=()=>{const it=hist.pop();if(it){const i=items.indexOf(it);if(i>=0)items.splice(i,1);paint()}};
  $('#e-prev',box).onclick=()=>{if(pj&&cur>0){cur--;show()}};$('#e-next',box).onclick=()=>{if(pj&&cur<pj.numPages-1){cur++;show()}};
  $('#e-zm',box).onclick=()=>{zoom=Math.max(.5,zoom-.2);pj&&show()};$('#e-zp',box).onclick=()=>{zoom=Math.min(3,zoom+.2);pj&&show()};
  addEventListener('keydown',e=>{if(!box.isConnected)return;if((e.key==='Delete'||e.key==='Backspace')&&sel&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){items.splice(items.indexOf(sel),1);sel=null;paint()}});
  $('#e-save',box).onclick=()=>TC.busy($('#e-save',box),async()=>{res.clear();if(!pj)throw new Error('Chưa chọn file.');
    const d=await TC.loadPdf(file.file);const F2=await TC.fonts(d,'rb');const ps=d.getPages();const hex=h=>{const n=parseInt((h||'#000000').slice(1),16);return P().rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)};
    const form=items.some(i=>i.k==='field')?d.getForm():null;const imgCache={};
    for(const it of items){const p=ps[it.p];const {width:W,height:H}=p.getSize();const rot=p.getRotation().angle;if(rot){/* toạ độ theo trang đã xoay */}
      const Y=(y,h=0)=>H-y-h;
      if(it.k==='text'){const f=it.b?F2.b:F2.r;String(it.t).normalize('NFC').split('\n').forEach((ln,k)=>p.drawText(ln,{x:it.x,y:Y(it.y)-it.s*(k+1)*1.2+it.s*.25,size:it.s,font:f,color:hex(it.c)}))}
      if(it.k==='white')p.drawRectangle({x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h,color:P().rgb(1,1,1)});
      if(it.k==='redact')p.drawRectangle({x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h,color:P().rgb(0,0,0)});
      if(it.k==='hl')p.drawRectangle({x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h,color:hex(it.c),opacity:.38});
      if(it.k==='rect')p.drawRectangle({x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h,borderColor:hex(it.c),borderWidth:it.lw});
      if(it.k==='arrow'){const c=hex(it.c);const x1=it.x1,y1=Y(it.y1),x2=it.x2,y2=Y(it.y2);p.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness:1.6,color:c});const a=Math.atan2(y2-y1,x2-x1),L=9;
        p.drawLine({start:{x:x2,y:y2},end:{x:x2-L*Math.cos(a-.45),y:y2-L*Math.sin(a-.45)},thickness:1.6,color:c});p.drawLine({start:{x:x2,y:y2},end:{x:x2-L*Math.cos(a+.45),y:y2-L*Math.sin(a+.45)},thickness:1.6,color:c})}
      if(it.k==='check'){const s=it.s,x=it.x,y=Y(it.y)-s;p.drawSvgPath(`M0 ${s*.55} L${s*.38} ${s*.9} L${s} 0`,{x,y:y+s,borderColor:hex(it.c),borderWidth:s*.14})}
      if(it.k==='cross'){const s=it.s,x=it.x,y=Y(it.y)-s;p.drawLine({start:{x,y},end:{x:x+s,y:y+s},thickness:s*.13,color:hex(it.c)});p.drawLine({start:{x,y:y+s},end:{x:x+s,y},thickness:s*.13,color:hex(it.c)})}
      if(it.k==='img'){const im=imgCache[it.url]||=await d.embedPng(await TC.dataUrlBytes(it.url));p.drawImage(im,{x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h})}
      if(it.k==='field'){const nm=(TC.clean(it.n)||'o')+'_'+TC.uid().slice(-4);if(it.fk==='check'){const cb=form.createCheckBox(nm);cb.addToPage(p,{x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h})}else{const tf=form.createTextField(nm);tf.addToPage(p,{x:it.x,y:Y(it.y,it.h),width:it.w,height:it.h,font:F2.r});tf.setFontSize(Math.min(12,it.h*.6))}}
      if(it.k==='link'){const u=(it.u||'').trim();if(!u)continue;const ctx=d.context;const PN=P().PDFName,PS=P().PDFString;let action;
        if(/^\d+$/.test(u)&&+u>=1&&+u<=ps.length)action=ctx.obj({Type:'Action',S:'GoTo',D:[ps[+u-1].ref,PN.of('Fit')]});else if(/^https?:\/\//i.test(u))action=ctx.obj({Type:'Action',S:'URI',URI:PS.of(u)});else continue;
        const an=ctx.register(ctx.obj({Type:'Annot',Subtype:'Link',Rect:[it.x,Y(it.y,it.h),it.x+it.w,Y(it.y)],Border:[0,0,0],A:action}));const cur2=p.node.lookup(PN.of('Annots'));if(cur2)cur2.push(an);else p.node.set(PN.of('Annots'),ctx.obj([an]))}}
    if(form)form.updateFieldAppearances(F2.r);
    let blob=await pdfBlob(d);
    const red=[...new Set(items.filter(i=>i.k==='redact').map(i=>i.p))];
    if(red.length){const out=await TC.rasterize(blob,{pages:red,dpi:200,q:.9});blob=await pdfBlob(out);res.text(`Đã xoá hẳn nội dung dưới vùng bôi đen trên ${red.length} trang.`)}
    res.file(TC.base(file.name)+'_da-sua.pdf',blob,items.length+' mục')},res);
  setTool(tool);
}
add({id:'edit',name:'Chỉnh sửa PDF',desc:'Thêm chữ, che chữ cũ, hình khối, ghi chú trực tiếp trên trang',icon:'edit',hot:1,open:r=>editor(r,'text')});
add({id:'annot',name:'Chú thích PDF',desc:'Tô sáng, khung, mũi tên, dấu ✓ ✗ khi duyệt văn bản',icon:'mark',open:r=>editor(r,'hl')});
add({id:'sign',name:'Ký PDF',desc:'Vẽ hoặc chọn chữ ký đã lưu, đặt lên trang cần ký',icon:'sign',hot:1,open:r=>editor(r,'sign')});
add({id:'stamp',name:'Đóng dấu lên PDF',desc:'Đặt ảnh con dấu đã scan hoặc dấu chữ ĐÃ DUYỆT, KHẨN…',icon:'stamp',open:r=>editor(r,'stamp')});
add({id:'redact',name:'Bôi đen PDF',desc:'Xoá vĩnh viễn số CCCD, số điện thoại, thông tin nhạy cảm',icon:'redact',open:r=>editor(r,'redact')});
add({id:'mkform',name:'Tạo biểu mẫu PDF',desc:'Vẽ ô nhập liệu, ô đánh dấu để người khác điền',icon:'form',open:r=>editor(r,'field')});
add({id:'links',name:'Tạo liên kết',desc:'Gắn đường dẫn web hoặc nhảy tới trang khác trong file',icon:'link',open:r=>editor(r,'link')});

add({id:'giaplai',name:'Đóng dấu giáp lai',desc:'Chia ảnh con dấu lên mép phải các trang của hồ sơ',icon:'stamp',open(r){TC.simple(r,{name:'Giáp lai',accept:A,
  opts:F('Ảnh con dấu (đã scan, nền trắng)','<input type="file" id="o-s" accept="image/*">')+'<div class="g2">'+F('Đường kính dấu (mm)','<input type="number" id="o-d" value="36">')+F('Vị trí theo chiều dọc (%)','<input type="number" id="o-y" value="50" min="5" max="95">')+'</div>'+F('Trang áp dụng (để trống = tất cả)','<input type="text" id="o-p">')+'<p class="note">Chỉ dùng ảnh con dấu của chính cơ quan mình, đúng thẩm quyền.</p>',
  async run([f],res,q){const sf=q('#o-s').files[0];if(!sf)throw new Error('Hãy chọn ảnh con dấu.');const c=TC.knockout(await TC.imgCanvas(sf,1200),200,'red');
    const d=await TC.loadPdf(f.file);const ps=d.getPages();const idx=q('#o-p').value.trim()?TC.pages(q('#o-p').value,ps.length):ps.map((_,i)=>i);const n=idx.length;const D=TC.mm(+q('#o-d').value||36);
    for(let k=0;k<n;k++){const sl=document.createElement('canvas');const sw=c.width/n;sl.width=Math.ceil(sw);sl.height=c.height;sl.getContext('2d').drawImage(c,k*sw,0,sw,c.height,0,0,sw,c.height);
      const im=await d.embedPng(await(await TC.canvasBlob(sl,'image/png')).arrayBuffer());const p=ps[idx[k]];const {width:W,height:H}=p.getSize();const w=D/n,h=D*c.height/c.width;p.drawImage(im,{x:W-w,y:H*(1-(+q('#o-y').value||50)/100)-h/2,width:w,height:h})}
    res.file(TC.base(f.name)+'_giap-lai.pdf',await pdfBlob(d),n+' trang')}})}});

/* ===== Biểu mẫu ===== */
add({id:'fillform',name:'Điền biểu mẫu PDF',desc:'Điền các ô có sẵn trong file PDF biểu mẫu',icon:'form',open(r){let form=null,doc=null;TC.simple(r,{name:'Điền biểu mẫu',accept:A,opts:'<div id="ff" class="note">Chọn file PDF có ô điền.</div><label class="ck"><input type="checkbox" id="o-fl"> Làm phẳng sau khi điền (không sửa được nữa)</label>',
  async onFiles(fs,R){const box=$('#ff',R);box.innerHTML='';if(!fs[0])return;doc=await TC.loadPdf(fs[0].file);form=doc.getForm();const fields=form.getFields();if(!fields.length){box.textContent='File này không có ô điền. Có thể dùng "Chỉnh sửa PDF" để thêm chữ trực tiếp.';return}
    box.className='';fields.forEach((fl,i)=>{const n=fl.getName(),T=fl.constructor.name;let h='';
      if(/Text/.test(T))h=`<input type="text" data-i="${i}" value="${esc(fl.getText()||'')}">`;else if(/CheckBox/.test(T))h=`<input type="checkbox" data-i="${i}" ${fl.isChecked()?'checked':''}>`;
      else if(/Dropdown|OptionList/.test(T))h=`<select data-i="${i}">${fl.getOptions().map(o=>`<option>${esc(o)}</option>`).join('')}</select>`;else if(/Radio/.test(T))h=`<select data-i="${i}"><option value="">—</option>${fl.getOptions().map(o=>`<option>${esc(o)}</option>`).join('')}</select>`;else return;
      const lab=el(`<label class="f"><span></span>${h}</label>`);$('span',lab).textContent=n;box.append(lab)});box._f=fields},
  async run([f],res,q){if(!form)throw new Error('Chưa có biểu mẫu.');const F2=await TC.fonts(doc,'r');const fields=$('#ff',q('#ff').parentNode)._f||form.getFields();
    $$('[data-i]',q('#ff')).forEach(inp=>{const fl=fields[+inp.dataset.i],T=fl.constructor.name;try{if(/Text/.test(T))fl.setText(inp.value.normalize('NFC'));else if(/CheckBox/.test(T))inp.checked?fl.check():fl.uncheck();else if(inp.value)fl.select(inp.value)}catch(e){}});
    form.updateFieldAppearances(F2.r);if(q('#o-fl').checked)form.flatten();res.file(TC.base(f.name)+'_da-dien.pdf',await pdfBlob(doc),fields.length+' ô')}})}});
add({id:'flatten',name:'Làm phẳng PDF',desc:'Khoá ô điền, chữ ký, chú thích thành nội dung cố định',icon:'layers',open(r){TC.simple(r,{name:'Làm phẳng',accept:A,opts:F('Mức','<select id="o-m"><option value="form">Khoá ô biểu mẫu</option><option value="all">Khoá tất cả (chuyển trang thành ảnh)</option></select>'),
  async run([f],res,q){if(q('#o-m').value==='all'){const d=await TC.rasterize(f.file,{dpi:200,q:.9});return res.file(TC.base(f.name)+'_phang.pdf',await pdfBlob(d),meta(d))}
    const d=await TC.loadPdf(f.file);try{const F2=await TC.fonts(d,'r');const fm=d.getForm();fm.updateFieldAppearances(F2.r);fm.flatten()}catch(e){}res.file(TC.base(f.name)+'_phang.pdf',await pdfBlob(d),meta(d))}})}});
add({id:'form2xl',name:'Tổng hợp biểu mẫu ra Excel',desc:'Gom dữ liệu đã điền từ nhiều file PDF vào một bảng',icon:'excel',open(r){TC.simple(r,{name:'Tổng hợp biểu mẫu',accept:A,multi:1,hint:'Chọn nhiều file PDF biểu mẫu đã điền',
  async run(fs,res){const rows=[],cols=new Set(['Tên file']);const data=[];for(const f of fs){const d=await TC.loadPdf(f.file);const o={'Tên file':f.name};try{for(const fl of d.getForm().getFields()){const n=fl.getName(),T=fl.constructor.name;cols.add(n);o[n]=/Text/.test(T)?fl.getText()||'':/CheckBox/.test(T)?(fl.isChecked()?'x':''):/Dropdown|Radio|Option/.test(T)?String(fl.getSelected?fl.getSelected():''):''}}catch(e){}data.push(o)}
    const C=[...cols];rows.push(C);data.forEach(o=>rows.push(C.map(c=>o[c]??'')));res.file('tong-hop-bieu-mau.xlsx',await TC.xlsxBlob([{name:'Tổng hợp',rows}]),`${data.length} file, ${C.length-1} cột`)}})}});

/* ===== Thông tin, metadata ===== */
add({id:'meta',name:'Sửa thông tin tài liệu',desc:'Đổi tiêu đề, tác giả, chủ đề, từ khoá của file',icon:'info',open(r){let doc=null;TC.simple(r,{name:'Thông tin tài liệu',accept:A,opts:'<div class="g2">'+[['t','Tiêu đề'],['a','Tác giả'],['s','Chủ đề'],['k','Từ khoá (cách nhau dấu phẩy)'],['c','Ứng dụng tạo']].map(([k,l])=>F(l,`<input type="text" id="o-${k}">`)).join('')+'</div>',
  async onFiles(fs,R){if(!fs[0])return;doc=await TC.loadPdf(fs[0].file);$('#o-t',R).value=doc.getTitle()||'';$('#o-a',R).value=doc.getAuthor()||TC.C.unitShort;$('#o-s',R).value=doc.getSubject()||'';$('#o-k',R).value=doc.getKeywords()||'';$('#o-c',R).value=doc.getCreator()||''},
  async run([f],res,q){const d=doc||await TC.loadPdf(f.file);d.setTitle(q('#o-t').value);d.setAuthor(q('#o-a').value);d.setSubject(q('#o-s').value);d.setKeywords(q('#o-k').value.split(',').map(s=>s.trim()).filter(Boolean));d.setCreator(q('#o-c').value);d.setModificationDate(new Date());
    res.file(f.name,new Blob([await d.save()],{type:'application/pdf'}),'đã cập nhật thông tin')}})}});
add({id:'stripmeta',name:'Xoá metadata',desc:'Xoá tên người tạo, phần mềm, ngày giờ ẩn trong file',icon:'shield',open(r){TC.simple(r,{name:'Xoá metadata',accept:A,multi:1,
  async run(fs,res){for(const f of fs){const d=await TC.loadPdf(f.file);d.setTitle('');d.setAuthor('');d.setSubject('');d.setKeywords([]);d.setCreator('');d.setProducer('');const PN=PDFLib.PDFName;try{d.catalog.delete(PN.of('Metadata'))}catch(e){}
    const info=d.context.trailerInfo.Info;try{if(info){const dict=d.context.lookup(info);['CreationDate','ModDate'].forEach(k=>dict.delete(PN.of(k)))}}catch(e){}
    res.file(TC.base(f.name)+'_sach.pdf',new Blob([await d.save({updateFieldAppearances:false})],{type:'application/pdf'}),'đã xoá thông tin ẩn')}}})}});
add({id:'info',name:'Thông tin PDF',desc:'Xem số trang, khổ giấy, tác giả, ô biểu mẫu, phiên bản',icon:'info',open(r){TC.simple(r,{name:'Thông tin PDF',accept:A,btn:'Xem thông tin',
  async run([f],res){const d=await TC.loadPdf(f.file);const head=new TextDecoder().decode((await f.file.slice(0,12).arrayBuffer()));const ps=d.getPages();const sizes={};ps.forEach(p=>{const n=TC.paperName(p.getWidth(),p.getHeight());sizes[n]=(sizes[n]||0)+1});
    let fields=0;try{fields=d.getForm().getFields().length}catch(e){}const pj=await TC.openPdf(f.file);let txt=0;for(let i=1;i<=Math.min(pj.numPages,5);i++){const t=await(await pj.getPage(i)).getTextContent();txt+=t.items.length}
    const rows=[['Tên file',f.name],['Dung lượng',TC.kb(f.size)],['Phiên bản',(head.match(/PDF-[\d.]+/)||['?'])[0]],['Số trang',ps.length],['Khổ giấy',Object.entries(sizes).map(([k,v])=>`${k}: ${v} trang`).join('; ')],['Tiêu đề',d.getTitle()||'—'],['Tác giả',d.getAuthor()||'—'],['Ứng dụng tạo',[d.getCreator(),d.getProducer()].filter(Boolean).join(' / ')||'—'],['Ngày tạo',d.getCreationDate()?d.getCreationDate().toLocaleString('vi-VN'):'—'],['Ô biểu mẫu',fields],['Lớp chữ',txt?'Có (tìm kiếm, sao chép được)':'Không có — có thể là bản scan, dùng OCR']];
    const t=el('<table class="kv"></table>');rows.forEach(([k,v])=>{const tr=document.createElement('tr');const a=document.createElement('th'),b=document.createElement('td');a.textContent=k;b.textContent=v;tr.append(a,b);t.append(tr)});res.node(t)}})}});

/* ===== Đọc, tìm, so sánh, kiểm tra ===== */
add({id:'reader',name:'Đọc PDF',desc:'Xem văn bản, phóng to, chế độ tối, đọc to, chuyển trang nhanh',icon:'read',hot:1,open(r){r.innerHTML='';const box=el(`<div><div class="panel rd-top"><div class="rd-f"></div><div class="row rd-c" hidden><button class="btn alt sm" data-z="-">−</button><span id="rz" class="note">100%</span><button class="btn alt sm" data-z="+">+</button><button class="btn alt sm" id="rdk">Chế độ tối</button><button class="btn alt sm" id="r2">Xem 2 trang</button>${F('','<input type="number" id="rg" min="1" placeholder="Tới trang" style="width:110px">')}<button class="btn alt sm" id="rtts" hidden>Đọc to trang đầu màn hình</button><span class="note" id="rn"></span></div></div><div class="rd-view"></div></div>`);r.append(box);
  const V=$('.rd-view',box);let pj=null,z=1,obs=null,two=false;
  TC.fileBox($('.rd-f',box),{accept:A,hint:'Chọn file PDF để đọc',onChange:async fs=>{if(!fs[0])return;pj=await TC.openPdf(fs[0].file);$('.rd-c',box).hidden=false;$('#rn',box).textContent=pj.numPages+' trang';TC.hist.add(fs[0].name,'Đọc PDF',fs[0].size);build()}});
  async function build(){V.innerHTML='';V.classList.toggle('two',two);obs&&obs.disconnect();const p1=await pj.getPage(1);const v=p1.getViewport({scale:1});const W=Math.min(1000,(V.clientWidth||800)/(two?2:1)-12)*z;
    obs=new IntersectionObserver(es=>es.forEach(async e=>{if(e.isIntersecting&&!e.target._d){e.target._d=1;const i=+e.target.dataset.i;const pg=await pj.getPage(i+1);const vv=pg.getViewport({scale:1});const c=await TC.renderPage(pj,i,W/vv.width*(devicePixelRatio||1));c.style.width='100%';e.target.innerHTML='';e.target.append(c)}}),{rootMargin:'600px'});
    for(let i=0;i<pj.numPages;i++){const d=el(`<div class="rd-p" data-i="${i}" id="rp-${i}" style="width:${W}px;aspect-ratio:${v.width}/${v.height}"><span class="note">Trang ${i+1}</span></div>`);V.append(d);obs.observe(d)}$('#rz',box).textContent=Math.round(z*100)+'%'}
  box.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b&&pj){z=Math.max(.4,Math.min(3,z+(b.dataset.z==='+'?.2:-.2)));build()}});
  $('#rdk',box).onclick=()=>V.classList.toggle('dark');$('#r2',box).onclick=()=>{two=!two;$('#r2',box).textContent=two?'Xem 1 trang':'Xem 2 trang';pj&&build()};
  $('#rg',box).onchange=e=>{const i=+e.target.value-1;const t=$('#rp-'+i,box);t&&t.scrollIntoView({behavior:'smooth'})};
  TC.cap('tts').then(t=>{if(!t)return;const b=$('#rtts',box);b.hidden=false;b.onclick=async()=>{const ps=$$('.rd-p',box);const top=ps.find(p=>p.getBoundingClientRect().bottom>80)||ps[0];const pg=await pj.getPage(+top.dataset.i+1);const tx=TC.itemsToText((await pg.getTextContent()).items);if(!tx){b.textContent='Trang không có chữ';return}try{await(t.speak?t.speak(tx.slice(0,4000)):t(tx.slice(0,4000)))}catch(e){b.textContent='Không đọc được'}}})}});
add({id:'search',name:'Tìm kiếm trong PDF',desc:'Tìm từ khoá trong một hoặc nhiều file, chỉ ra trang có kết quả',icon:'search',open(r){TC.simple(r,{name:'Tìm trong PDF',accept:A,multi:1,btn:'Tìm',opts:F('Từ khoá','<input type="text" id="o-k" placeholder="VD: thu hồi đất">')+'<label class="ck"><input type="checkbox" id="o-d" checked> Không phân biệt dấu và hoa thường</label>',
  async run(fs,res,q){const k=q('#o-k').value.trim();if(!k)throw new Error('Hãy nhập từ khoá.');const nd=q('#o-d').checked;const norm=s=>nd?s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toLowerCase():s;const K=norm(k);let total=0;
    for(const f of fs){const pages=await TC.pdfText(f.file);const hits=[];pages.forEach((t,i)=>{const T=norm(t.replace(/\s+/g,' '));let pos=T.indexOf(K),c=0;const snips=[];while(pos>=0){c++;if(snips.length<2)snips.push(t.replace(/\s+/g,' ').slice(Math.max(0,pos-50),pos+K.length+60));pos=T.indexOf(K,pos+1)}if(c)hits.push({i,c,snips})});
      total+=hits.reduce((a,h)=>a+h.c,0);const d=el('<div class="panel"><h3></h3><ul class="list"></ul></div>');$('h3',d).textContent=`${f.name}: ${hits.reduce((a,h)=>a+h.c,0)} kết quả`;
      hits.forEach(h=>{const li=el('<li><span class="n"><b></b><br><small></small></span></li>');$('b',li).textContent=`Trang ${h.i+1} (${h.c} lần)`;$('small',li).textContent='…'+h.snips.join(' … ')+'…';$('ul',d).append(li)});if(!hits.length)$('ul',d).append(el('<li class="empty">Không thấy. Nếu là bản scan, hãy chạy OCR trước.</li>'));res.node(d)}
    res.text(`Tổng cộng ${total} kết quả.`)}})}});
add({id:'compare',name:'So sánh 2 file PDF',desc:'Tô màu chỗ thêm, bớt giữa hai bản dự thảo',icon:'compare',open(r){TC.simple(r,{name:'So sánh PDF',accept:A+',.docx,.txt',multi:1,min:2,hint:'Chọn bản cũ trước, bản mới sau (PDF, Word hoặc TXT)',btn:'So sánh',
  async run(fs,res){const a=await TC.fileText(fs[0]),b=await TC.fileText(fs[1]);const clean=s=>s.replace(/\[Trang \d+\]\n/g,'');const ops=TC.diff(clean(a),clean(b));const add=ops.filter(o=>o.op==='+').length,del=ops.filter(o=>o.op==='-').length;
    res.text(`${add} chỗ thêm (xanh), ${del} chỗ bớt (đỏ gạch).`);const d=el('<div class="diff"></div>');d.innerHTML=TC.diffHtml(ops);res.node(d);
    const blocks=[{text:`So sánh: ${fs[0].name} → ${fs[1].name}`,b:1,size:14},{text:`${add} chỗ thêm, ${del} chỗ bớt. [+ …] là phần thêm, [- …] là phần bớt.`,i:1,size:11}];const runs=ops.map(o=>o.op==='='?{text:o.t}:o.op==='+'?{text:'[+ '+o.t.trim()+'] ',b:1}:{text:'[- '+o.t.trim()+'] ',i:1});blocks.push({runs,size:11,align:'left'});
    res.file('so-sanh.pdf',await TC.blocksPdf(blocks,{fs:11}),'báo cáo so sánh')}})}});
add({id:'check',name:'Kiểm tra lỗi PDF',desc:'Tìm trang trắng, trang trùng, trang không có chữ, khổ lệch',icon:'shield',open(r){TC.simple(r,{name:'Kiểm tra PDF',accept:A,btn:'Kiểm tra',
  async run([f],res){const pj=await TC.openPdf(f.file);const n=pj.numPages;const blank=[],noText=[],sigs={},dup=[],sizes={};
    for(let i=0;i<n;i++){const pg=await pj.getPage(i+1);const v=pg.getViewport({scale:1});const sz=TC.paperName(v.width,v.height);(sizes[sz]||=[]).push(i+1);
      const t=(await pg.getTextContent()).items.map(x=>x.str).join('').replace(/\s/g,'');const c=await TC.renderPage(pj,i,60/v.width);const D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,h=0;for(let k=0;k<D.length;k+=4){const g=D[k]+D[k+1]+D[k+2];if(g<690)dark++;h=(h*31+(g>>5))>>>0}
      if(dark/(D.length/4)<.004)blank.push(i+1);else if(!t)noText.push(i+1);const key=t?t.slice(0,400)+t.length:'img'+h;if(sigs[key])dup.push(`${sigs[key]} và ${i+1}`);else sigs[key]=i+1}
    const ok=x=>x.length?x.join(', '):'Không có';const rows=[['Tổng số trang',n],['Trang trắng',ok(blank)],['Trang trùng nhau',ok(dup)],['Trang không có lớp chữ (bản scan)',noText.length===n?'Toàn bộ file':ok(noText)],['Khổ giấy',Object.entries(sizes).map(([k,v])=>`${k}: ${v.length} trang`).join('; ')]];
    const t=el('<table class="kv"></table>');rows.forEach(([k,v])=>{const tr=document.createElement('tr');tr.innerHTML='<th></th><td></td>';tr.cells[0].textContent=k;tr.cells[1].textContent=v;t.append(tr)});res.node(t);
    if(blank.length)res.text('Gợi ý: dùng "Xoá trang" để bỏ trang trắng.');if(noText.length)res.text('Gợi ý: dùng "OCR nhận dạng chữ" để tìm kiếm, sao chép được.')}})}});
add({id:'repair',name:'Sửa chữa PDF',desc:'Dựng lại file bị lỗi, mở không được, cứu các trang còn đọc được',icon:'tool',open(r){TC.simple(r,{name:'Sửa PDF',accept:A,
  async run([f],res){try{const d=await PDFLib.PDFDocument.load(await f.file.arrayBuffer(),{ignoreEncryption:true,throwOnInvalidObject:false,updateMetadata:false});const o=await PDFLib.PDFDocument.create();const ps=await o.copyPages(d,d.getPageIndices());ps.forEach(p=>o.addPage(p));res.file(TC.base(f.name)+'_da-sua.pdf',await pdfBlob(o),meta(o)+' — dựng lại cấu trúc');return}catch(e){res.text('Không dựng lại được cấu trúc, đang thử cứu từng trang dạng ảnh…')}
    const pj=await TC.openPdf(f.file);const o=await PDFLib.PDFDocument.create();let ok=0;for(let i=0;i<pj.numPages;i++){try{const c=await TC.renderPage(pj,i,2);const im=await TC.embedCanvas(o,c,false,.85);const v=c._vp;o.addPage([v.width,v.height]).drawImage(im,{x:0,y:0,width:v.width,height:v.height});ok++}catch(e){}}
    if(!ok)throw new Error('File hỏng nặng, không cứu được trang nào.');res.file(TC.base(f.name)+'_cuu-duoc.pdf',await pdfBlob(o),`cứu được ${ok}/${pj.numPages} trang`)}})}});
add({id:'protect',name:'Đặt / mở mật khẩu PDF',desc:'Chưa hỗ trợ trong trình duyệt — xem cách làm thay thế',icon:'lock',open(r){r.innerHTML=`<div class="panel"><h2>Mật khẩu PDF</h2><p>Trình duyệt không mã hoá được file PDF đúng chuẩn, nên ứng dụng chưa đặt mật khẩu được.</p><ul><li>Cần chặn sao chép chữ: dùng <a href="#c-raster" data-go="raster">Raster hoá PDF</a> để biến trang thành ảnh.</li><li>Cần che thông tin: dùng <a href="#c-redact" data-go="redact">Bôi đen PDF</a>.</li><li>Cần mật khẩu thật: nén file bằng 7-Zip (có mật khẩu) hoặc dùng chức năng mật khẩu của Word/Acrobat.</li></ul></div>`}});
})();
