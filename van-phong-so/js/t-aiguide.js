/* Dùng AI an toàn cho cán bộ cấp xã: cẩm nang, thư viện câu lệnh, che thông tin trước khi gửi AI, soát bản nháp AI.
   Nội dung theo tài liệu "Hướng dẫn sử dụng AI cho cán bộ cấp xã – bắt đầu từ con số 0". Mọi xử lý chạy trên máy. */
(function(){
'use strict';
const {$,$$,esc,el}=TC;const F=TC.field;
const add=o=>TC.add({cat:'ai',...o});
const css=document.createElement('style');css.textContent=`.ag-sec{border-top:1px solid var(--line);padding:9px 0}.ag-sec>summary{font-weight:700;cursor:pointer;font-size:15.5px}.ag-sec p,.ag-sec li{font-size:14.5px;line-height:1.55}
.ag-t{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}.ag-t td,.ag-t th{border-bottom:1px solid var(--line);padding:6px 7px;text-align:left;vertical-align:top}.ag-t th{background:var(--tint)}
.ag-gold{background:#FFF6DD;border-left:4px solid #E8B22C;border-radius:8px;padding:10px 12px;margin:8px 0;font-size:14.5px}.ag-red{background:#fdeceb;border-left:4px solid var(--red);border-radius:8px;padding:10px 12px;margin:8px 0;font-size:14.5px}
.ag-pr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.ag-pr button{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:10px;cursor:pointer;font:inherit}.ag-pr button b{display:block;font-size:14.5px}.ag-pr button small{color:var(--mute)}.ag-pr button.on{border-color:var(--red);box-shadow:0 0 0 2px #b3121c33}
.ag-pre{white-space:pre-wrap;background:var(--tint);border-radius:8px;padding:10px;font-size:14px;max-height:340px;overflow:auto}
.ag-hit{list-style:none;padding:0;margin:6px 0}.ag-hit li{padding:6px 0 6px 24px;position:relative;border-bottom:1px solid var(--line);font-size:14px}.ag-hit li:before{position:absolute;left:4px;font-weight:700}.ag-hit li.bad:before{content:"✕";color:var(--red)}.ag-hit li.warn:before{content:"!";color:#c77700;left:8px}.ag-hit li.ok:before{content:"✓";color:#1a8a46}
mark.ag{background:#ffe08a;border-radius:3px;padding:0 2px}mark.ag.r{background:#ffc4c0}`;document.head.append(css);

/* ---------- Hồ sơ bối cảnh (dán đầu câu lệnh) ---------- */
const CTXK='vps-ai-ctx';
const defCtx=()=>{const p=TC.P?TC.P():{};const xa=(TC.C&&TC.C.address)||'xã Tân Chi, thành phố Bắc Ninh';
  return `Tôi là [chức vụ] ${p.kind==='dang'?'Đảng ủy':p.kind==='hd'?'HĐND':p.kind==='mt'?'Ủy ban MTTQ':'UBND'} ${xa}. Chính quyền địa phương 2 cấp, cấp trên trực tiếp là thành phố Bắc Ninh (thành phố trực thuộc Trung ương; không còn cấp huyện). Xã có Văn phòng HĐND – UBND, Phòng Kinh tế, Phòng Văn hóa – Xã hội, Trung tâm phục vụ hành chính công, Trung tâm cung ứng dịch vụ sự nghiệp công. Tôi phụ trách [lĩnh vực]. Văn bản viết theo thể thức Nghị định 30/2020/NĐ-CP, giọng hành chính, ngắn gọn, không sáo rỗng.`};
const getCtx=()=>{try{return localStorage.getItem(CTXK)||defCtx()}catch(e){return defCtx()}};

/* ---------- Thư viện câu lệnh (Nguồn – Quy trình – Sản phẩm) ---------- */
const PR=[
 {id:'tomtat',g:'Văn bản chỉ đạo',t:'Tóm tắt văn bản chỉ đạo',d:'Nhiệm vụ – đơn vị – thời hạn',file:1,p:'Đọc văn bản đính kèm và cho tôi biết: (1) văn bản yêu cầu cấp xã làm những việc gì; (2) thời hạn từng việc; (3) có phải báo cáo không, báo cáo gửi đâu, hạn nào. Trình bày bảng: STT | Nhiệm vụ | Đơn vị tham mưu đề xuất | Thời hạn | Trích dẫn đoạn gốc. Chỉ dùng nội dung trong văn bản.'},
 {id:'baocao',g:'Báo cáo',t:'Báo cáo theo đề cương',d:'Mẫu đầy đủ Nguồn – Quy trình – Sản phẩm',file:1,p:'[NGUỒN] Đính kèm: Công văn yêu cầu báo cáo của cấp trên và ghi chép số liệu của [các thôn / các bộ phận].\n[QUY TRÌNH] Đọc công văn để biết đề cương báo cáo yêu cầu. Chỉ dùng số liệu trong ghi chép tôi gửi; chỗ nào thiếu số liệu thì để [...] và đánh dấu cần bổ sung. Không tự trích dẫn văn bản pháp luật nếu không có trong tài liệu.\n[SẢN PHẨM] Bản nháp báo cáo theo đúng đề cương của công văn, văn phong hành chính, khoảng [2] trang, có phần kết quả, tồn tại hạn chế, đề xuất kiến nghị.'},
 {id:'kehoach',g:'Soạn văn bản',t:'Soạn nháp kế hoạch',d:'Mục đích – nội dung – tổ chức thực hiện',p:'Soạn nháp [Kế hoạch] của UBND xã về [tổ chức ra quân vệ sinh môi trường dịp Tết]. Thông tin: thời gian [...], thành phần [...], kinh phí [...]. Trình bày theo thể thức văn bản hành chính (Nghị định 30/2020/NĐ-CP): mục đích yêu cầu, nội dung, tổ chức thực hiện. Chỗ nào thiếu thông tin để [...]. Không dùng ký hiệu #, ** — trình bày để dán vào Word.'},
 {id:'vanban',g:'Soạn văn bản',t:'Tờ trình, thông báo, giấy mời',d:'Soạn nháp văn bản hành chính',p:'Soạn nháp [tờ trình / thông báo / giấy mời] về [nội dung]. Thông tin đã có: [...]. Theo thể thức Nghị định 30/2020/NĐ-CP, thiếu thông tin thì để [...]. Nếu thiếu thông tin quan trọng, hãy hỏi tôi tối đa 5 câu trước khi viết.'},
 {id:'mau',g:'Soạn văn bản',t:'Viết theo văn bản mẫu',d:'Giữ bố cục, giọng văn đã ban hành',file:1,p:'Viết [văn bản mới về ...] theo đúng bố cục và giọng văn của văn bản mẫu đính kèm. Chỉ thay nội dung, giữ nguyên thể thức. Thông tin mới: [...].'},
 {id:'sua',g:'Soạn văn bản',t:'Sửa câu chữ',d:'Chính tả, gọn, giọng hành chính',p:'Sửa lỗi chính tả, viết gọn lại, giữ nguyên ý, văn phong hành chính. Liệt kê ngắn những chỗ đã sửa ở cuối.\n\nĐoạn văn:\n[dán đoạn văn]'},
 {id:'excel',g:'Bảng tính',t:'Công thức Excel',d:'Viết và giải thích công thức',p:'Tôi có bảng Excel cột A là [tên thôn], cột B là [số hộ], cột C là [số hộ đã nộp quỹ phòng chống thiên tai]. Viết công thức tính tỷ lệ % cột D, tô đỏ dòng dưới [70]%, và dòng tổng cuối bảng. Giải thích từng bước cho người mới dùng Excel.'},
 {id:'hop1',g:'Cuộc họp',t:'Đề cương phát biểu',d:'Trước cuộc họp',p:'Lập đề cương phát biểu [5] phút cho [Phó Chủ tịch UBND xã] tại [hội nghị ...], gồm 3 ý chính và 2 đề xuất. Chỉ dùng thông tin: [...].'},
 {id:'hop2',g:'Cuộc họp',t:'Thông báo kết luận cuộc họp',d:'Từ ghi chép thô',p:'Viết lại ghi chép sau thành [thông báo kết luận / biên bản] cuộc họp: nội dung đã thống nhất, nhiệm vụ giao ai, hạn khi nào. Không thêm nội dung ngoài ghi chép.\n\nGhi chép:\n[dán ghi chép]'},
 {id:'loa',g:'Tuyên truyền',t:'Bài đọc loa truyền thanh',d:'300 chữ, dễ hiểu với người cao tuổi',p:'Viết bài tuyên truyền ngắn (khoảng 300 chữ) đọc trên loa truyền thanh thôn về [lịch thu gom rác mới / chuyển đổi số / phòng chống lừa đảo qua mạng]. Lời lẽ gần gũi, dễ hiểu với người cao tuổi, cuối bài nhắc số điện thoại liên hệ [...].'},
 {id:'donthu',g:'Tuyên truyền',t:'Sửa câu chữ trả lời công dân',d:'Đã che thông tin cá nhân',p:'Đây là nội dung trả lời [kiến nghị / đơn] của công dân (thông tin cá nhân đã được thay bằng ký hiệu). Chỉ sửa câu chữ cho rõ ràng, lịch sự, đúng mực; không thay đổi nội dung giải quyết, không thêm căn cứ pháp lý.\n\nNội dung:\n[dán nội dung đã che]'},
 {id:'hoc',g:'Tự học',t:'Học quy định mới',d:'Giải thích cho người mới, có điều khoản',file:1,p:'Tôi mới được giao phụ trách [lĩnh vực đất đai]. Đính kèm [Luật / Nghị định ...]. Giải thích cho người mới: (1) những việc cấp xã phải làm theo văn bản này; (2) các mốc thời hạn quan trọng; (3) 5 lỗi cán bộ xã hay mắc. Ghi rõ điều, khoản làm căn cứ để tôi tự đối chiếu.'},
 {id:'kt',g:'Tự học',t:'Kiểm tra hiểu bài',d:'AI ra câu hỏi và chấm',p:'Giải thích [vấn đề] như cho người mới, rồi ra 5 câu hỏi kiểm tra tôi và chấm điểm sau khi tôi trả lời.'},
 {id:'khai',g:'Kiểm tra AI',t:'Bắt AI tự khai nguồn',d:'Dùng ngay sau khi có bản nháp',ctx:0,p:'Liệt kê mọi số liệu, văn bản pháp luật bạn đã dùng trong bản nháp trên; ghi rõ cái nào lấy từ tài liệu tôi gửi, cái nào bạn tự thêm.'},
 {id:'suakq',g:'Kiểm tra AI',t:'Sửa một phần kết quả',d:'Không cần viết lại cả lệnh',ctx:0,p:'Giữ nguyên phần [...], sửa phần [...] thành [...].'}];

/* ---------- Che / khôi phục thông tin cá nhân ---------- */
const UP='A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ';
const LO='a-zàáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ';
const NAME=`(?!(?:Chủ|Phó|Trưởng|Bí|Giám|Trung|Ủy|Uỷ|Đảng|Chủ tịch|Thường|Tổ|Ban|Hội|Cán|Công|Nhân|Bác|Thôn)(?=[\\s,.;:]|$))[${UP}][${LO}]+(?:\\s+[${UP}][${LO}]+){0,4}`;
const HON='ông|bà|anh|chị|cháu|em|cụ|đồng chí|đ\\/c|hộ ông|hộ bà|chủ hộ';
const SECRET=/(TUYỆT\s+MẬT|TỐI\s+MẬT|\bMẬT\b|bí mật nhà nước|lưu hành nội bộ|không phổ biến|họp kín)/g;
function scan(text,opt={}){
  const map=[],seen=new Map();let n={};const tag=(kind,val,lab)=>{const k=kind+'|'+val.trim();if(seen.has(k))return seen.get(k);n[kind]=(n[kind]||0)+1;const ph=lab(n[kind]);seen.set(k,ph);map.push({kind,val:val.trim(),ph});return ph};
  const L='ABCDEGHIKLMNPQRSTUVXY';
  let t=text;
  // tên người sau danh xưng; họ tên đầy đủ và tên gọi tắt dùng chung một ký hiệu
  const HS='ông|bà|anh|chị|cháu|em|cụ|đồng chí|đ\\/c|hộ ông|hộ bà|chủ hộ|Ông|Bà|Anh|Chị|Cháu|Em|Cụ|Đồng chí|Đ\\/c|Hộ ông|Hộ bà|Chủ hộ';
  const lab=i=>(L[(i-1)%L.length]||'X')+(i>L.length?Math.ceil(i/L.length):'');
  const nameTag=nm=>{const k='ten|'+nm;if(seen.has(k))return seen.get(k);const w=nm.split(/\s+/);if(w.length===1&&seen.has('ten1|'+nm))return seen.get('ten1|'+nm);const ph=tag('ten',nm,lab);if(w.length>1&&!seen.has('ten1|'+w[w.length-1]))seen.set('ten1|'+w[w.length-1],ph);return ph};
  t=t.replace(new RegExp(`(?<![\\p{L}])(${HS})\\s+(${NAME})`,'gu'),(m,h,nm)=>h+' '+nameTag(nm));
  t=t.replace(new RegExp(`(Họ (?:và )?tên\\s*[:：]\\s*)(${NAME})`,'gu'),(m,h,nm)=>h+nameTag(nm));
  t=t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g,m=>tag('email',m,i=>'[email '+i+']'));
  t=t.replace(/(?:\+84|\b0)(?:[\s.-]?\d){9}\b/g,m=>tag('sdt',m,i=>'[SĐT '+i+']'));
  t=t.replace(/\b\d{12}\b/g,m=>tag('ddcn',m,i=>'[số định danh '+i+']'));
  t=t.replace(/\b\d{9}\b/g,m=>tag('cmnd',m,i=>'[số CMND '+i+']'));
  t=t.replace(/\b(sinh (?:ngày|năm)|ngày sinh\s*[:：]?)\s*([\d\/.-]{4,10})/gi,(m,h,v)=>h+' '+tag('ns',v,i=>'[ngày sinh '+i+']'));
  t=t.replace(/\b(thửa(?: đất)? số|tờ bản đồ số|số nhà)\s*([\w\/-]+)/gi,(m,h,v)=>h+' '+tag('dc',v,i=>'X'+i));
  t=t.replace(/\b\d{8,16}\b/g,m=>tag('so',m,i=>'[số '+i+']'));
  if(opt.thon)t=t.replace(new RegExp(`(?<![\\p{L}])(thôn|xóm|tổ dân phố|Thôn|Xóm|Tổ dân phố)\\s+(${NAME})`,'gu'),(m,h,nm)=>h+' '+tag('thon',nm,i=>'Y'+i));
  const sec=[...new Set((text.match(SECRET)||[]).map(s=>s.trim()))];
  return {t,map,sec}}
function restore(text,map){let t=text;const rx=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&');
  [...map].sort((a,b)=>b.ph.length-a.ph.length).forEach(m=>{
    if(m.kind==='ten')t=t.replace(new RegExp(`((?:${HON}|Họ (?:và )?tên\\s*[:：])\\s*)${rx(m.ph)}(?![\\p{L}\\d])`,'giu'),(x,h)=>h+m.val);
    else if(/^[XY]\d+$/.test(m.ph))t=t.replace(new RegExp(`(?<![\\p{L}\\d])${m.ph}(?![\\p{L}\\d])`,'gu'),m.val);
    else t=t.split(m.ph).join(m.val)});return t}
TC.aiScan=scan;TC.aiRestore=restore;

/* ---------- Soát bản nháp AI ---------- */
const OUT=[
 [/\b(UBND|Ủy ban nhân dân|Uỷ ban nhân dân)\s+huyện\b|\bcấp huyện\b|\bhuyện\s+[A-ZĐ][a-zàáảãạăâđêôơư]+/g,'bad','Còn nhắc cấp huyện — chính quyền 2 cấp không còn cấp huyện; cấp trên trực tiếp của xã là thành phố'],
 [/tỉnh Bắc Ninh/gi,'bad','"tỉnh Bắc Ninh" — nay là thành phố Bắc Ninh (trực thuộc Trung ương)'],
 [/UBND tỉnh|Ủy ban nhân dân tỉnh|Tỉnh ủy/g,'warn','Có "tỉnh"/"Tỉnh ủy" — kiểm tra lại: cấp trên của xã là UBND thành phố, Thành ủy Bắc Ninh'],
 [/Nghị định\s*(số\s*)?13\/2023/gi,'bad','Nghị định 13/2023/NĐ-CP đã được thay bằng Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP'],
 [/\bPhòng (Tài chính – Kế hoạch|Tài chính - Kế hoạch|Tài nguyên và Môi trường|Lao động – Thương binh và Xã hội|Nội vụ huyện)/g,'warn','Tên phòng cấp huyện cũ — kiểm tra lại cơ quan thực hiện'],
 [/\[\s*\.\.\.\s*\]|\[…\]|\[[^\]\n]{1,40}\]/g,'warn','Còn chỗ trống [...] cần điền'],
 [/(^|\n)\s*#{1,6}\s|\*\*[^*\n]+\*\*/g,'warn','Còn ký hiệu markdown (#, **) — bấm "Làm sạch ký hiệu" trước khi dán vào Word'],
 [/(hết sức|vô cùng|hơn bao giờ hết|nâng cao hơn nữa|một cách quyết liệt|đồng bộ, toàn diện)/gi,'warn','Có cụm từ sáo rỗng — cân nhắc lược bớt']];
const LAW=/((?:Luật|Bộ luật)\s+[^\n,.;()]{3,60}?(?:số\s*)?\d+\/\d{4}\/QH\d+|(?:Nghị định|Thông tư|Quyết định|Nghị quyết|Chỉ thị|Công văn|Kế hoạch|Hướng dẫn|Kết luận|Quy định)\s+(?:liên tịch\s+)?(?:số\s*)?\d+[\w\/\-ĐđĐ.]*\/[\w\/\-ĐđĐ.]+(?:\s+ngày\s+\d{1,2}\/\d{1,2}\/\d{4})?)/g;
const clean=t=>t.replace(/^\s*#{1,6}\s*/gm,'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/(^|\s)\*([^*\n]+)\*(?=\s|$)/g,'$1$2').replace(/^\s*[-*]\s+/gm,'- ').replace(/^\s*\|.*\|\s*$/gm,m=>m.replace(/^\s*\||\|\s*$/g,'').split('|').map(s=>s.trim()).join('\t')).replace(/^\s*[-:\t ]+$/gm,'').replace(/\n{3,}/g,'\n\n');


/* =================== 0. Chọn AI nào và dùng hiệu quả =================== */
add({id:'aichon',name:'Chọn AI nào và dùng hiệu quả',desc:'Hướng dẫn trực quan: cây quyết định, so sánh công cụ, việc nào – AI nào, miễn phí hay trả phí, một ngày làm việc với AI; trả lời 4 câu để được gợi ý',icon:'ai',hot:1,kw:'chon ai nao so sanh claude chatgpt gemini mien phi tra phi quyet dinh hieu qua',open(r){
  const H=window.TC_AICHON,G=window.TC_AIG;
  if(!document.getElementById('ch-css')){const c=document.createElement('style');c.id='ch-css';c.textContent=G.css+H.css+`.g-nav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.g-nav button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer}.g-nav button.on{background:var(--red);color:#fff;border-color:var(--red)}`;document.head.append(c)}
  r.innerHTML=`<div class="panel"><div class="row" style="justify-content:space-between;align-items:center"><p class="note" style="margin:0">Đi kèm <a href="#t-aicamnang">Cẩm nang dùng AI</a> (lấy khoá miễn phí, 8 việc mẫu, lộ trình 7 ngày).</p><span><a class="btn" href="docs/chon-AI-va-dung-hieu-qua.pdf" download="Chon-AI-va-dung-hieu-qua-Tan-Chi.pdf">Tải bản PDF</a> <button class="btn alt" type="button" id="ch-wz0">Gợi ý cho tôi</button></span></div></div>
   <div class="panel"><div class="g-nav" id="ch-nav">${H.P.map((p,i)=>`<button type="button" data-i="${i}">${i+1}. ${esc(p.ten)}</button>`).join('')}</div><div id="ch-wz"></div><h2 id="ch-h" style="margin:.2em 0"></h2><div id="ch-b"></div>
   <div class="row" style="margin-top:12px"><button class="btn alt sm" type="button" id="ch-prev">‹ Phần trước</button><button class="btn alt sm" type="button" id="ch-next">Phần sau ›</button></div></div>`;
  let cur=0;const show=i=>{cur=Math.max(0,Math.min(H.P.length-1,i));$$('#ch-nav button',r).forEach(b=>b.classList.toggle('on',+b.dataset.i===cur));$('#ch-h',r).textContent=(cur+1)+'. '+H.P[cur].ten;$('#ch-b',r).innerHTML=H.render(H.P[cur],{app:1});const w=$('[data-wiz]',r);if(w)w.onclick=wiz};
  const top=()=>$('#ch-h',r).scrollIntoView({block:'start',behavior:'smooth'});
  $$('#ch-nav button',r).forEach(b=>b.onclick=()=>{show(+b.dataset.i);top()});$('#ch-prev',r).onclick=()=>{show(cur-1);top()};$('#ch-next',r).onclick=()=>{show(cur+1);top()};
  function wiz(){const A={};let k=0;const W=$('#ch-wz',r);
    const step=()=>{if(k>=H.WQ.length||(A.mat==='co')){return done()}const q=H.WQ[k];W.innerHTML=`<div class="ch-wz"><small class="note">Câu ${k+1}/${H.WQ.length}</small><h3 style="margin:.2em 0">${esc(q.q)}</h3><div class="opts">${q.a.map(([v,t])=>`<button type="button" data-v="${v}">${esc(t)}</button>`).join('')}</div><button class="btn alt sm" type="button" data-x>Đóng</button></div>`;
      $$('[data-v]',W).forEach(b=>b.onclick=()=>{A[q.k]=b.dataset.v;k++;step()});$('[data-x]',W).onclick=()=>W.innerHTML='';W.scrollIntoView({block:'start',behavior:'smooth'})};
    const done=()=>{const g=H.goiY(A);W.innerHTML=`<div class="ch-wz ch-res ${g.stop?'stop':''}"><small class="note">Gợi ý cho anh/chị</small><h3>${g.stop?'⛔ ':'✅ Dùng: '}${esc(g.ten)}</h3>${g.du&&g.du!=='—'?`<p>Dự phòng khi hết lượt: <b>${esc(g.du)}</b></p>`:''}<p>${esc(g.ly)}</p><ol>${g.buoc.map(x=>`<li>${x}</li>`).join('')}</ol><div class="row">${g.prompt?`<button class="btn" type="button" data-p="${g.prompt}">Mở câu lệnh mẫu</button>`:''}${!g.stop?'<a class="btn alt" href="#t-aichat">Mở Trợ lý AI</a>':''}<button class="btn alt" type="button" data-re>Làm lại</button><button class="btn alt" type="button" data-x>Đóng</button></div></div>`;
      const p=$('[data-p]',W);if(p)p.onclick=()=>{TC.lenhChon=p.dataset.p;TC.go('ailenh')};$('[data-re]',W).onclick=wiz;$('[data-x]',W).onclick=()=>W.innerHTML=''};
    step()}
  $('#ch-wz0',r).onclick=wiz;show(0);
}});

/* =================== 1. Cẩm nang dùng AI =================== */
const LT7=[['Làm quen','Lấy khoá Gemini miễn phí, dán vào Cài đặt, chạy 3 câu lệnh thử ở phần “Bắt đầu trong 10 phút”. Đọc phần Bảo mật.'],['Sửa câu chữ','Dán một đoạn văn mình viết, nhờ sửa chính tả và viết gọn hơn. So sánh trước/sau.'],['Tóm tắt','Đính kèm một văn bản chỉ đạo công khai, dùng câu lệnh "Tóm tắt văn bản chỉ đạo". Đối chiếu với văn bản gốc.'],['Nguồn – Quy trình – Sản phẩm','Viết cùng một yêu cầu hai cách (câu ngắn và câu đủ 3 phần), xem khác biệt.'],['Soạn văn bản','Soạn nháp một giấy mời hoặc thông báo thật, đưa kèm văn bản cũ làm mẫu. Chạy công cụ Soát bản nháp AI.'],['Excel','Nhờ AI viết công thức cho một bảng tổng hợp đang làm.'],['Đóng gói','Lưu 3–5 câu lệnh tốt nhất vào "Câu lệnh của tôi". Chia sẻ một mẹo cho đồng nghiệp cùng phòng.']];
add({id:'aicamnang',name:'Cẩm nang dùng AI cho cán bộ xã',desc:'Hướng dẫn từng bước: lấy khoá AI miễn phí, cách ra lệnh, 8 việc mẫu ở xã, bảo mật, kiểm tra kết quả, lộ trình 7 ngày — có bản PDF',icon:'book',hot:1,kw:'cam nang ai huong dan su dung tri tue nhan tao chatgpt claude gemini groq khoa mien phi cau lenh bao mat pdf',open(r){
  const G=window.TC_AIG;const K='vps-ai-7';let done={};try{done=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  if(!document.getElementById('g-css')){const c=document.createElement('style');c.id='g-css';c.textContent=G.css+`.g-nav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.g-nav button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer}.g-nav button.on{background:var(--red);color:#fff;border-color:var(--red)}.g-body h4{margin:1em 0 .3em;color:var(--red)}.g-body .g-pr .btn{padding:4px 10px;font-size:12.5px}`;document.head.append(c)}
  const now=TC.aiDangDung?TC.aiDangDung():'';
  r.innerHTML=`<div class="ag-gold"><b>Nếu chỉ nhớ ba điều:</b> (1) AI soạn nháp, người ký chịu trách nhiệm; (2) không đưa tài liệu mật, thông tin cá nhân của người dân lên AI; (3) câu lệnh rõ <b>Nguồn – Quy trình – Sản phẩm</b> thì kết quả tốt.</div>
   <div class="two"><div class="panel"><div class="g-nav" id="g-nav">${G.parts.map((p,i)=>`<button type="button" data-i="${i}">${i+1}. ${esc(p.ten)}</button>`).join('')}</div><h2 id="g-h" style="margin:.2em 0"></h2><div class="g-body" id="g-b"></div>
    <div class="row" style="margin-top:12px"><button class="btn alt sm" type="button" id="g-prev">‹ Phần trước</button><button class="btn alt sm" type="button" id="g-next">Phần sau ›</button></div></div>
   <div><div class="panel"><h3>Chưa biết chọn AI nào?</h3><p class="note">Cây quyết định, so sánh công cụ, việc nào – AI nào, miễn phí hay trả phí.</p><button class="btn" type="button" data-go="aichon">Mở hướng dẫn Chọn AI nào</button></div><div class="panel"><h3>Bản PDF để tải, in, gửi đồng nghiệp</h3><p class="note">Toàn bộ hướng dẫn (khoảng 15 trang A4), kèm thẻ tra cứu nhanh ở cuối.</p><a class="btn" href="docs/huong-dan-dung-AI-can-bo-xa.pdf" download="Huong-dan-dung-AI-can-bo-xa-Tan-Chi.pdf">Tải hướng dẫn (PDF)</a> <a class="btn alt" href="docs/huong-dan-dung-AI-can-bo-xa.pdf" target="_blank" rel="noopener">Xem</a></div>
    <div class="panel"><h3>Trợ lý AI của tôi</h3><p class="note">${now?'Đang dùng: <b>'+esc(now)+'</b>.':'<b>Chưa có nguồn AI.</b> Làm phần “Lấy khoá AI miễn phí” (3 phút).'}</p><div class="row"><button class="btn alt sm" type="button" data-go="cai-dat">Mở Cài đặt → Trợ lý AI</button><button class="btn alt sm" type="button" data-go="aichat">Mở Trợ lý AI</button></div></div>
    <div class="panel"><h3>Lộ trình 7 ngày</h3><div id="ag-7"></div><div class="row" style="margin-top:8px"><button class="btn alt sm" type="button" id="ag-7t">Đưa vào Việc cần làm</button></div></div>
    <div class="panel"><h3>Công cụ đi kèm</h3><div class="ag-pr"><button type="button" data-go="aichon"><b>Chọn AI nào</b><small>Cây quyết định, so sánh, gợi ý</small></button><button type="button" data-go="ailenh"><b>Thư viện câu lệnh</b><small>Mẫu điền sẵn, ghép hồ sơ bối cảnh</small></button><button type="button" data-go="aichean"><b>Che thông tin</b><small>Trước khi gửi AI, khôi phục sau</small></button><button type="button" data-go="aisoat"><b>Soát bản nháp AI</b><small>Cấp huyện, căn cứ, chỗ trống…</small></button></div></div>
    <div class="panel"><h3>Thẻ tra cứu nhanh (Word)</h3><button class="btn alt" type="button" id="ag-card">Tải thẻ tra cứu</button><div class="outw"></div></div></div></div>`;
  const res=TC.out($('.outw',r));res.tool='Cẩm nang AI';let cur=0;
  const show=i=>{cur=Math.max(0,Math.min(G.parts.length-1,i));const p=G.parts[cur];$$('#g-nav button',r).forEach(b=>b.classList.toggle('on',+b.dataset.i===cur));$('#g-h',r).textContent=(cur+1)+'. '+p.ten;$('#g-b',r).innerHTML=G.render(p,{app:1});
    $$('#g-b [data-cp],#g-b [data-ai]',r).forEach(b=>{const box=b.closest('.g-pr,.good');const t=box&&$('pre',box)?$('pre',box).textContent:'';b.onclick=()=>{if(b.dataset.ai!==undefined){TC.aiSeed=t;TC.go('aichat')}else TC.copy(t,b)}});
    $$('#g-b a[href^="#"]',r).forEach(()=>{})};
  $$('#g-nav button',r).forEach(b=>b.onclick=()=>{show(+b.dataset.i);$('#g-h',r).scrollIntoView({behavior:'smooth',block:'start'})});
  $('#g-prev',r).onclick=()=>{show(cur-1);$('#g-h',r).scrollIntoView({block:'start'})};$('#g-next',r).onclick=()=>{show(cur+1);$('#g-h',r).scrollIntoView({block:'start'})};
  show(TC.aigPart!=null?TC.aigPart:(now?3:0));TC.aigPart=null;
  const d7=()=>{$('#ag-7',r).innerHTML=LT7.map((x,i)=>`<label class="ck" style="display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-d="${i}" ${done[i]?'checked':''}><span><b>Ngày ${i+1} – ${esc(x[0])}</b><br><small class="note">${esc(x[1])}</small></span></label>`).join('');
    $$('[data-d]',r).forEach(c=>c.onchange=()=>{done[c.dataset.d]=c.checked;try{localStorage.setItem(K,JSON.stringify(done))}catch(e){}})};d7();
  $('#ag-7t',r).onclick=async()=>{const ex=new Set((await TC.store.list('tasks')).map(t=>t.title));let k=0;for(let i=0;i<7;i++){if(done[i])continue;const t='AI ngày '+(i+1)+': '+LT7[i][0];if(ex.has(t))continue;const dt=new Date();dt.setDate(dt.getDate()+i);await TC.store.put('tasks',{title:t,due:dt.toISOString().slice(0,10),pri:'3',area:'Khác',note:LT7[i][1],done:false});k++}res.clear();res.text(k?`Đã thêm ${k} việc vào Việc cần làm.`:'Các việc đã có sẵn.')};
  $$('[data-go]',r).forEach(b=>b.onclick=()=>{if(b.dataset.go==='cai-dat'){location.hash='cai-dat';setTimeout(()=>{const a=document.getElementById('s-ai');a&&a.scrollIntoView({block:'start'})},300)}else TC.go(b.dataset.go)});
  $('#ag-card',r).onclick=()=>TC.busy($('#ag-card',r),async()=>{const L=['THẺ TRA CỨU NHANH — DÙNG AI TRONG CÔNG VIỆC','','Khung câu lệnh: [Tôi là… / Dựa vào…] + [Hãy làm theo các bước… / Lưu ý…] + [Trình bày thành…]',''];
    G.the.forEach(([a,b])=>L.push(a+': '+b));
    L.push('','TRƯỚC KHI GỬI — 3 CÂU HỎI','1. Tài liệu có mật hoặc có thông tin cá nhân của dân không?','2. Đã nói rõ Nguồn – Quy trình – Sản phẩm chưa?','3. Kết quả đã qua 6 điểm kiểm tra chưa (căn cứ, số liệu, tên cơ quan, thẩm quyền, thể thức, giọng văn)?');
    res.clear();res.file('the-tra-cuu-AI.docx',await TC.docx(TC.textBlocks(L.join('\n'))))},res);
}});

/* =================== 2. Thư viện câu lệnh =================== */
add({id:'ailenh',name:'Thư viện câu lệnh AI',desc:'Câu lệnh mẫu Nguồn – Quy trình – Sản phẩm cho từng việc ở xã; điền chỗ trống, ghép hồ sơ bối cảnh, gửi trợ lý',icon:'ai',hot:1,kw:'cau lenh prompt mau ai chatgpt claude gemini',open(r){
  const MK='vps-ai-my';let my=[];try{my=JSON.parse(localStorage.getItem(MK)||'[]')}catch(e){}
  let cur=null;
  const all=()=>[...PR,...my.map(m=>({...m,g:'Câu lệnh của tôi',mine:1}))];
  r.innerHTML=`<div class="two"><div><div class="panel"><h3>Hồ sơ bối cảnh</h3><p class="note">Ghép vào đầu câu lệnh để AI hiểu mình là ai, ở đâu. Sửa phần trong [ ] cho đúng mình — lưu trên máy này.</p><textarea id="l-ctx" rows="5"></textarea><div class="row"><button class="btn alt sm" type="button" id="l-csv">Lưu hồ sơ</button><button class="btn alt sm" type="button" id="l-crs">Mẫu mặc định</button></div></div>
    <div class="panel"><h3>Chọn câu lệnh</h3><div id="l-list"></div></div></div>
    <div><div class="panel" id="l-ed"><p class="note">Chọn một câu lệnh bên trái.</p></div><div class="panel"><h3>Câu lệnh hoàn chỉnh</h3><div class="ag-pre" id="l-out"></div>
     <div id="l-att"></div>
     <div class="row" style="margin-top:8px"><button class="btn" type="button" id="l-ai">Gửi Trợ lý AI trong app</button><button class="btn alt" type="button" id="l-cp">Sao chép</button></div>
     <div class="row"><a class="btn alt sm" id="l-claude" target="_blank" rel="noopener">Mở Claude</a><a class="btn alt sm" id="l-gpt" target="_blank" rel="noopener">Mở ChatGPT</a><a class="btn alt sm" href="https://gemini.google.com/app" target="_blank" rel="noopener" id="l-gem">Mở Gemini (dán vào)</a><button class="btn alt sm" type="button" id="l-save">Lưu vào Câu lệnh của tôi</button></div>
     <p class="note" id="l-warn"></p><div class="outw"></div></div></div></div>`;
  const res=TC.out($('.outw',r));res.tool='Thư viện câu lệnh';const att=TC.aiAttach($('#l-att',r));
  $('#l-ctx',r).value=getCtx();
  $('#l-csv',r).onclick=()=>{try{localStorage.setItem(CTXK,$('#l-ctx',r).value)}catch(e){}build();res.clear();res.text('Đã lưu hồ sơ bối cảnh.')};
  $('#l-crs',r).onclick=()=>{$('#l-ctx',r).value=defCtx();build()};$('#l-ctx',r).oninput=()=>build();
  const list=()=>{const A=all();const G=[...new Set(A.map(p=>p.g))];$('#l-list',r).innerHTML=G.map(g=>`<p class="note" style="margin:10px 0 4px"><b>${esc(g)}</b></p><div class="ag-pr">${A.filter(p=>p.g===g).map(p=>`<button type="button" data-p="${esc(p.id)}" class="${cur&&cur.id===p.id?'on':''}"><b>${esc(p.t)}</b><small>${esc(p.d||'')}${p.file?' · cần đính kèm file':''}</small></button>`).join('')}</div>`).join('');
    $$('[data-p]',r).forEach(b=>b.onclick=()=>{cur=all().find(p=>p.id===b.dataset.p);list();edit()})};
  let vals=[];
  function edit(){const holes=[...cur.p.matchAll(/\[([^\]\n]+)\]/g)].filter(m=>!/^(NGUỒN|QUY TRÌNH|SẢN PHẨM)$/.test(m[1]));vals=holes.map(()=> '');
    $('#l-ed',r).innerHTML=`<h3 style="margin-top:0">${esc(cur.t)}</h3>${cur.file?'<div class="ag-gold">Câu lệnh này cần đính kèm văn bản. Trước khi đính kèm: kiểm tra không có dấu mật và không có thông tin cá nhân của dân.</div>':''}
      ${holes.length?holes.map((m,i)=>F(esc(m[1].replace(/^\.\.\.$/,'Thông tin cần điền')),/dán|ghi chép|nội dung đã che/.test(m[1])?`<textarea data-v="${i}" rows="5" placeholder="${esc(m[1])}"></textarea>`:`<input data-v="${i}" placeholder="${esc(m[1])}">`)).join(''):'<p class="note">Câu lệnh không có chỗ trống.</p>'}
      <label class="ck"><input type="checkbox" id="l-uc" ${cur.ctx===0?'':'checked'}> Ghép hồ sơ bối cảnh ở đầu</label><label class="ck"><input type="checkbox" id="l-ask" ${cur.ctx===0?'':'checked'}> Cho AI hỏi lại nếu thiếu thông tin</label>${cur.mine?'<button class="btn alt sm" type="button" id="l-del">Xóa câu lệnh này</button>':''}`;
    $$('[data-v]',r).forEach(i=>i.oninput=()=>{vals[+i.dataset.v]=i.value;build()});$('#l-uc',r).onchange=build;$('#l-ask',r).onchange=build;
    const del=$('#l-del',r);if(del)del.onclick=()=>{my=my.filter(m=>m.id!==cur.id);try{localStorage.setItem(MK,JSON.stringify(my))}catch(e){}cur=null;list();$('#l-ed',r).innerHTML='<p class="note">Đã xóa.</p>';build()};
    build()}
  function text(){if(!cur)return '';let i=0;let t=cur.p.replace(/\[([^\]\n]+)\]/g,(m,k)=>{if(/^(NGUỒN|QUY TRÌNH|SẢN PHẨM)$/.test(k))return m;const v=(vals[i++]||'').trim();return v||m});
    const uc=$('#l-uc',r),ask=$('#l-ask',r);if(uc&&uc.checked){const c=$('#l-ctx',r).value.trim();t=t.startsWith('[NGUỒN]')?t.replace('[NGUỒN] ','[NGUỒN] '+c+' '):c+'\n\n'+t}
    if(ask&&ask.checked&&!/hỏi tôi/.test(t))t+='\nNếu thiếu thông tin, hãy hỏi tôi tối đa 5 câu trước khi viết.';return t}
  function build(){const t=text();$('#l-out',r).textContent=t||'—';$('#l-claude',r).href='https://claude.ai/new?q='+encodeURIComponent(t.slice(0,6000));$('#l-gpt',r).href='https://chatgpt.com/?q='+encodeURIComponent(t.slice(0,6000));
    const s=scan(t);const w=[];if(s.sec.length)w.push('⚠ Có dấu hiệu tài liệu mật ('+s.sec.join(', ')+') — không gửi lên AI công cộng.');if(s.map.length)w.push('⚠ Có '+s.map.length+' thông tin cá nhân (tên, số định danh, SĐT…) — dùng công cụ Che thông tin trước khi gửi.');if(/\[[^\]\n]+\]/.test(t.replace(/\[(NGUỒN|QUY TRÌNH|SẢN PHẨM)\]/g,'')))w.push('Còn chỗ trống [ ] chưa điền.');$('#l-warn',r).textContent=w.join(' ')}
  $('#l-cp',r).onclick=()=>TC.copy(text(),$('#l-cp',r));$('#l-gem',r).addEventListener('click',()=>TC.copy(text(),$('#l-gem',r)));
  $('#l-ai',r).onclick=()=>{const t=text();if(!t)return;TC.aiSeed=t;if(att.files.length)TC.aiSeedAtt=att.files.slice();TC.go('aichat')};
  $('#l-save',r).onclick=()=>{const t=cur?cur.p:'';const name=prompt('Tên câu lệnh:',cur?cur.t+' (của tôi)':'');if(!name)return;const p=prompt('Nội dung câu lệnh (giữ [ ] ở chỗ cần điền mỗi lần dùng):',t);if(!p)return;my.push({id:'my'+Date.now(),t:name.slice(0,80),d:'Câu lệnh của tôi',p});try{localStorage.setItem(MK,JSON.stringify(my))}catch(e){}list();res.clear();res.text('Đã lưu vào Câu lệnh của tôi.')};
  if(TC.lenhChon){cur=all().find(p=>p.id===TC.lenhChon)||null;TC.lenhChon=null;list();if(cur)edit()}else{list();build()}
}});

/* =================== 3. Che thông tin trước khi gửi AI =================== */
add({id:'aichean',name:'Che thông tin trước khi gửi AI',desc:'Tự tìm và thay tên, số CCCD, SĐT, thửa đất… bằng ký hiệu; cảnh báo tài liệu mật; khôi phục lại sau khi AI trả lời',icon:'shield',hot:1,kw:'che an danh du lieu ca nhan bao mat ai cccd',open(r){
  let last=null;
  r.innerHTML=`<div class="two"><div class="panel"><h3>1. Dán văn bản cần đưa cho AI</h3><textarea id="c-in" rows="12" placeholder="Dán nội dung (đơn thư, hồ sơ, báo cáo có tên người dân…)"></textarea>
    <div class="row"><label class="btn alt sm" for="c-f">Lấy chữ từ file…</label><input type="file" id="c-f" accept=".pdf,.docx,.txt,.md" hidden><label class="ck"><input type="checkbox" id="c-thon"> Che cả tên thôn, xóm</label></div>
    <button class="btn" type="button" id="c-go">Tìm và che thông tin</button>
    <div id="c-st"></div></div>
   <div><div class="panel"><h3>2. Bản đã che — gửi bản này cho AI</h3><div class="ag-pre" id="c-out">—</div><div class="row" style="margin-top:8px"><button class="btn alt sm" type="button" id="c-cp">Sao chép</button><button class="btn alt sm" type="button" id="c-ai">Gửi Trợ lý AI trong app</button></div><div id="c-map"></div></div>
    <div class="panel"><h3>3. Khôi phục sau khi AI trả lời</h3><p class="note">Dán câu trả lời của AI để thay ký hiệu về tên, số thật. Bảng đối chiếu chỉ giữ trong trang này, không lưu lại — đóng trang là mất.</p><textarea id="c-back" rows="6"></textarea><button class="btn alt" type="button" id="c-rs">Khôi phục</button><div class="ag-pre" id="c-rout" style="margin-top:8px" hidden></div><div class="row"><button class="btn alt sm" type="button" id="c-rcp" hidden>Sao chép bản khôi phục</button></div></div></div></div>`;
  $('#c-f',r).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{$('#c-in',r).value=await TC.fileText({file:f,name:f.name})}catch(x){$('#c-st',r).innerHTML='<p class="note">Không đọc được file.</p>'}e.target.value=''};
  $('#c-go',r).onclick=()=>{const s=scan($('#c-in',r).value,{thon:$('#c-thon',r).checked});last=s;
    const H=[];if(s.sec.length)H.push(`<li class="bad"><b>Có dấu hiệu tài liệu mật / hạn chế:</b> ${esc(s.sec.join(', '))}. Không đưa lên AI công cộng — kể cả bản đã che.</li>`);
    const by={};s.map.forEach(m=>by[m.kind]=(by[m.kind]||0)+1);const NM={ten:'họ tên',email:'email',sdt:'số điện thoại',ddcn:'số định danh/CCCD',cmnd:'số CMND',ns:'ngày sinh',dc:'thửa đất, số nhà',so:'dãy số dài (tài khoản, mã số…)',thon:'tên thôn'};
    H.push(s.map.length?`<li class="ok">Đã che ${s.map.length} thông tin: ${Object.entries(by).map(([k,v])=>v+' '+NM[k]).join(', ')}.</li>`:'<li class="ok">Không thấy thông tin cá nhân theo mẫu nhận diện.</li>');
    H.push('<li class="warn">Máy chỉ nhận diện theo mẫu (tên sau "ông/bà/anh/chị…", số CCCD, SĐT, thửa đất…). Hãy đọc lại bản đã che: địa chỉ chi tiết, tên viết thường, biệt danh có thể còn sót.</li>');
    $('#c-st',r).innerHTML='<ul class="ag-hit">'+H.join('')+'</ul>';
    $('#c-out',r).innerHTML=esc(s.t).replace(/(\[[^\]\n]{2,30}\]|\b(?:Ông|Bà|Anh|Chị|Cháu|Cụ|Đồng chí|ông|bà|anh|chị|cháu|cụ|đồng chí) [A-Y]\d*\b|\bX\d+\b|\bY\d+\b)/g,'<mark class="ag">$1</mark>');
    $('#c-map',r).innerHTML=s.map.length?`<details style="margin-top:8px"><summary>Bảng đối chiếu (${s.map.length})</summary><table class="ag-t"><tr><th>Ký hiệu</th><th>Thông tin thật</th></tr>${s.map.map(m=>`<tr><td>${esc(m.ph)}</td><td>${esc(m.val)}</td></tr>`).join('')}</table></details>`:''};
  $('#c-cp',r).onclick=()=>last&&TC.copy(last.t,$('#c-cp',r));
  $('#c-ai',r).onclick=()=>{if(!last)return;if(last.sec.length&&!confirm('Văn bản có dấu hiệu mật. Vẫn gửi?'))return;TC.aiSeed=last.t;TC.go('aichat')};
  $('#c-rs',r).onclick=()=>{if(!last){$('#c-rout',r).hidden=false;$('#c-rout',r).textContent='Chưa có bảng đối chiếu — hãy che văn bản ở bước 1 trước (trong cùng phiên).';return}const t=restore($('#c-back',r).value,last.map);$('#c-rout',r).hidden=false;$('#c-rout',r).textContent=t;$('#c-rcp',r).hidden=false};
  $('#c-rcp',r).onclick=()=>TC.copy($('#c-rout',r).textContent,$('#c-rcp',r));
}});

/* =================== 4. Soát bản nháp AI =================== */
add({id:'aisoat',name:'Soát bản nháp AI',desc:'Kiểm 6 điểm trước khi trình ký: căn cứ pháp lý, số liệu, tên cơ quan 2 cấp, chỗ trống, ký hiệu thừa, thông tin cá nhân',icon:'check',hot:1,kw:'soat kiem tra ban nhap ai can cu phap ly the thuc',open(r){
  r.innerHTML=`<div class="two"><div class="panel"><h3>Dán bản nháp AI viết</h3><textarea id="s-in" rows="14" placeholder="Dán nội dung AI soạn, hoặc đính kèm file Word/PDF bên dưới…"></textarea><div id="s-att"></div><div class="row"><button class="btn" type="button" id="s-go">Soát</button><button class="btn alt" type="button" id="s-cl">Làm sạch ký hiệu</button><button class="btn alt" type="button" id="s-vb">Đưa sang Soạn văn bản</button></div><div class="ag-pre" id="s-hl" style="margin-top:10px" hidden></div></div>
   <div><div class="panel"><h3>Kết quả soát</h3><ul class="ag-hit" id="s-out"><li class="warn">Chưa soát.</li></ul></div>
    <div class="panel"><h3>Căn cứ cần tra lại</h3><div id="s-law"><p class="note">—</p></div></div>
    <div class="panel"><h3>Tự kiểm (đánh dấu khi xong)</h3>${['Từng số hiệu văn bản đã tra lại, còn hiệu lực','Mọi con số có nguồn; cộng tổng đã bấm máy lại','Tên cơ quan, chức danh đúng mô hình 2 cấp','Việc đề xuất đúng thẩm quyền cấp xã','Thể thức đúng Nghị định 30/2020/NĐ-CP','Giọng văn gọn, không hứa vượt khả năng của xã'].map(x=>`<label class="ck" style="display:block;padding:4px 0"><input type="checkbox"> ${x}</label>`).join('')}
     <p class="note">Mẹo: hỏi AI "Liệt kê mọi số liệu, văn bản bạn đã dùng; cái nào lấy từ tài liệu của tôi, cái nào bạn tự thêm".</p><button class="btn alt sm" type="button" id="s-khai">Sao chép câu hỏi này</button></div></div></div>`;
  const run=()=>{const t=$('#s-in',r).value;const L=[];let hl=esc(t);
    OUT.forEach(([re,c,msg])=>{const m=t.match(re);if(m&&m.length){L.push(`<li class="${c}">${esc(msg)} <small class="note">(${m.length} chỗ: ${esc([...new Set(m.map(x=>x.trim()))].slice(0,3).join('; '))})</small></li>`);hl=hl.replace(new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g'),x=>`<mark class="ag ${c==='bad'?'r':''}">${x}</mark>`)}});
    const s=scan(t);if(s.sec.length)L.push(`<li class="bad">Có dấu hiệu tài liệu mật: ${esc(s.sec.join(', '))}</li>`);if(s.map.length)L.push(`<li class="warn">Có ${s.map.length} thông tin cá nhân (tên, số, SĐT…) — kiểm tra trước khi gửi đi</li>`);
    const nums=(t.match(/\b\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?\b|\b\d+(?:[.,]\d+)?\s*(?:%|tỷ|triệu|nghìn|ha|m2|m²|hộ|người|km|tấn)/g)||[]);if(nums.length)L.push(`<li class="warn">${nums.length} số liệu cần đối chiếu nguồn: ${esc([...new Set(nums)].slice(0,8).join('; '))}${nums.length>8?'…':''}</li>`);
    if(!L.length)L.push('<li class="ok">Không thấy lỗi theo mẫu. Vẫn cần tự kiểm 6 điểm bên dưới.</li>');
    $('#s-out',r).innerHTML=L.join('');
    const laws=[...new Set((t.match(LAW)||[]).map(x=>x.replace(/\s+/g,' ').trim()))];
    $('#s-law',r).innerHTML=laws.length?`<table class="ag-t">${laws.map(x=>`<tr><td>${esc(x)}</td><td><a href="https://www.google.com/search?q=${encodeURIComponent(x+' hiệu lực')}" target="_blank" rel="noopener">Tra</a></td></tr>`).join('')}</table><p class="note">AI hay bịa số hiệu, ngày ban hành: tra từng dòng trên Cơ sở dữ liệu quốc gia về văn bản pháp luật hoặc văn bản gốc.</p>`:'<p class="note">Không thấy trích dẫn văn bản.</p>';
    $('#s-hl',r).hidden=false;$('#s-hl',r).innerHTML=hl};
  $('#s-go',r).onclick=run;
  TC.aiAttach($('#s-att',r),{dropOn:$('#s-in',r),onChange:fs=>{const t=fs.filter(f=>f.text).map(f=>f.text).join('\n\n');if(t){$('#s-in',r).value=t;run()}}});
  const nd=el('<div class="row" style="margin-top:8px"></div>'),ow=el('<div class="outw"></div>');$('#s-hl',r).before(nd);nd.after(ow);const sr=TC.out(ow);sr.tool='Soát bản nháp AI';
  TC.nd30Panel(nd,()=>clean($('#s-in',r).value),sr);
  $('#s-cl',r).onclick=()=>{$('#s-in',r).value=clean($('#s-in',r).value);run()};
  $('#s-vb',r).onclick=()=>{const p=TC.P();TC.prefill={profile:p.id,noidung:clean($('#s-in',r).value)};TC.go('vbhc')};
  $('#s-khai',r).onclick=()=>TC.copy('Liệt kê mọi số liệu, văn bản pháp luật bạn đã dùng trong bản nháp trên; ghi rõ cái nào lấy từ tài liệu tôi gửi, cái nào bạn tự thêm.',$('#s-khai',r));
}});
})();
