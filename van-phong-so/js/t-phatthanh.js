/* Phát thanh & đọc tin: chuyển văn bản thành giọng nói.
   - Chuẩn hoá cách đọc tiếng Việt (số, ngày tháng, giờ, %, đơn vị, chữ viết tắt, số La Mã, số điện thoại).
   - Giọng AI Vivibe (lucylab.io): chất lượng cao, ra file để phát loa truyền thanh.
   - Giọng có sẵn trên máy (Web Speech): miễn phí, nghe ngay, không tạo file.
   - Ghép nhạc hiệu, đọc lặp lại, xuất MP3/WAV. */
(function(){
'use strict';
const {$,$$,esc}=TC;
const API='https://api.lucylab.io/json-rpc';
const CK='vps-pt',HK='vps-pt-hist',VK='vps-pt-voices',DK='vps-pt-dict';
const cfg=()=>{try{return {eng:'vivibe',voice:'24oEtXGic7NhDjXzmDbDvt',voiceName:'Quang Anh',speed:1,mo:true,ket:true,lap:1,nghi:3,nhac:true,fmt:'mp3',rate:1,pitch:1,sys:'',...JSON.parse(localStorage.getItem(CK)||'{}')}}catch(e){return {}}};
const saveCfg=o=>{try{localStorage.setItem(CK,JSON.stringify({...cfg(),...o}))}catch(e){}};
const lsj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch(e){return d}};
const lss=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ================= ĐỌC SỐ TIẾNG VIỆT ================= */
const CS=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function ba(n,full){ // 0..999, full = nhóm không đứng đầu
  const t=Math.floor(n/100),c=Math.floor(n%100/10),d=n%10,o=[];
  if(t||full)o.push(CS[t],'trăm');
  if(c===0){if(d&&(t||full))o.push('linh')}
  else if(c===1)o.push('mười');else o.push(CS[c],'mươi');
  if(d){if(d===1&&c>1)o.push('mốt');else if(d===5&&c>0)o.push('lăm');else if(d===4&&c>1)o.push('tư');else o.push(CS[d])}
  return o.join(' ');
}
function docSo(s){
  s=String(s).replace(/^0+(?=\d)/,'');if(!/^\d+$/.test(s))return s;
  if(s==='0')return 'không';
  if(s.length>15)return s.split('').map(x=>CS[+x]).join(' ');
  const U=['','nghìn','triệu','tỷ','nghìn tỷ'];const g=[];for(let i=s.length;i>0;i-=3)g.unshift(+s.slice(Math.max(0,i-3),i));
  const o=[];g.forEach((v,i)=>{const u=U[g.length-1-i];if(v===0){if(u==='tỷ'&&o.length)o.push('tỷ');return}o.push(ba(v,i>0)+(u?' '+u:''))});
  return o.join(' ').replace(/\s+/g,' ').trim();
}
const docChuSo=s=>String(s).split('').filter(x=>/\d/.test(x)).map(x=>CS[+x]).join(' ');
function docThapPhan(a,b){ // a nguyên, b phần thập phân
  return docSo(a)+' phẩy '+(b.length<=2&&b[0]!=='0'?docSo(b):docChuSo(b));
}
const ROMAN={I:1,V:5,X:10,L:50,C:100};
const roman=r=>{let n=0,p=0;for(const ch of r.toUpperCase().split('').reverse()){const v=ROMAN[ch];if(!v)return 0;n+=v<p?-v:v;p=Math.max(p,v)}return n};

/* ================= TỪ ĐIỂN VIẾT TẮT ================= */
const DICT0=[
 ['UBND','Ủy ban nhân dân'],['HĐND','Hội đồng nhân dân'],['UBMTTQ','Ủy ban Mặt trận Tổ quốc'],['MTTQ','Mặt trận Tổ quốc'],['UBKT','Ủy ban Kiểm tra'],
 ['BCH','Ban Chấp hành'],['BTV','Ban Thường vụ'],['TTĐU','Thường trực Đảng ủy'],['ĐU','Đảng ủy'],['BCĐ','Ban Chỉ đạo'],['CT UBND','Chủ tịch Ủy ban nhân dân'],['PCT UBND','Phó Chủ tịch Ủy ban nhân dân'],['PCT','Phó Chủ tịch'],
 ['NĐ-CP','Nghị định của Chính phủ'],['NQ-CP','Nghị quyết của Chính phủ'],['QĐ-TTg','Quyết định của Thủ tướng Chính phủ'],['TT-BTC','Thông tư Bộ Tài chính'],
 ['QĐ','Quyết định'],['NĐ','Nghị định'],['NQ','Nghị quyết'],['KH','Kế hoạch'],['TB','Thông báo'],['BC','Báo cáo'],['TTr','Tờ trình'],['CV','Công văn'],['HD','Hướng dẫn'],
 ['TW','Trung ương'],['TƯ','Trung ương'],['TP','thành phố'],['TT','thị trấn'],['VN','Việt Nam'],['HCM','Hồ Chí Minh'],['TNCS','Thanh niên Cộng sản'],
 ['Đ/c','đồng chí'],['đ/c','đồng chí'],['Đ/C','đồng chí'],['Ông/bà','ông, bà'],['ông/bà','ông, bà'],
 ['BHYT','bảo hiểm y tế'],['BHXH','bảo hiểm xã hội'],['BHTN','bảo hiểm thất nghiệp'],['CCCD','căn cước công dân'],['VNeID','Vê en ê ai đi'],['CCHC','cải cách hành chính'],['TTHC','thủ tục hành chính'],
 ['ATGT','an toàn giao thông'],['PCCC','phòng cháy, chữa cháy'],['PCCC&CNCH','phòng cháy chữa cháy và cứu nạn cứu hộ'],['VSATTP','vệ sinh an toàn thực phẩm'],['ATTP','an toàn thực phẩm'],
 ['NTM','nông thôn mới'],['KT-XH','kinh tế - xã hội'],['QP-AN','quốc phòng - an ninh'],['QPAN','quốc phòng an ninh'],['ANTT','an ninh trật tự'],['TTATXH','trật tự an toàn xã hội'],
 ['GPMB','giải phóng mặt bằng'],['QSDĐ','quyền sử dụng đất'],['GCN','giấy chứng nhận'],['THCS','trung học cơ sở'],['THPT','trung học phổ thông'],['MN','mầm non'],
 ['CA','công an'],['BCHQS','Ban Chỉ huy Quân sự'],['NVQS','nghĩa vụ quân sự'],['CSGT','cảnh sát giao thông'],['CB','cán bộ'],['CBCCVC','cán bộ, công chức, viên chức'],['CC','công chức'],
 ['ĐVT','đơn vị tính'],['VNĐ','đồng'],['VND','đồng'],['SĐT','số điện thoại'],['ĐT','điện thoại'],['STT','số thứ tự'],['tr.đ','triệu đồng'],['trđ','triệu đồng'],
 ['HTX','hợp tác xã'],['DN','doanh nghiệp'],['XD','xây dựng'],['GT','giao thông'],['TN&MT','tài nguyên và môi trường'],['TNMT','tài nguyên môi trường'],['VH-XH','văn hóa - xã hội'],['VHXH','văn hóa xã hội'],
 ['LĐTB&XH','lao động thương binh và xã hội'],['NCT','người cao tuổi'],['CCB','cựu chiến binh'],['HLHPN','Hội Liên hiệp Phụ nữ'],['ĐTN','Đoàn Thanh niên'],
 ['COVID-19','cô vít mười chín'],['ASF','dịch tả lợn châu Phi'],['Zalo','Da lô'],['Facebook','Phây búc'],['website','oép sai'],['online','trực tuyến'],['QR','mã Q R'],
];
const dict=()=>{const u=lsj(DK,[]);const m=new Map(DICT0);u.forEach(([a,b])=>{if(a)m.set(a,b)});return [...m.entries()].sort((x,y)=>y[0].length-x[0].length)};
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/* ================= CHUẨN HOÁ VĂN BẢN ĐỂ ĐỌC ================= */
const UNITS=[['km2','ki lô mét vuông'],['km²','ki lô mét vuông'],['m2','mét vuông'],['m²','mét vuông'],['m3','mét khối'],['m³','mét khối'],['km/h','ki lô mét một giờ'],['km','ki lô mét'],['cm','xăng ti mét'],['mm','mi li mét'],['ha','héc ta'],['kg','ki lô gam'],['mg','mi li gam'],['kWh','ki lô oát giờ'],['kW','ki lô oát'],['tấn','tấn'],['m','mét'],['l','lít'],['đ','đồng'],['tr','triệu'],['°C','độ C']];
function chuanHoa(input,opt={}){
  let s=String(input||'').replace(/\r/g,'');
  // markdown, gạch đầu dòng, ký hiệu
  s=s.replace(/^#{1,6}\s*/gm,'').replace(/\*\*|__|`/g,'').replace(/^\s*[-–•+*]\s+/gm,'').replace(/^\s*(\d+)\.\s+/gm,'$1. ');
  s=s.replace(/https?:\/\/\S+/g,' đường dẫn trên mạng ');
  s=s.replace(/[“”«»]/g,'"').replace(/…/g,'...');
  // số điện thoại (đọc từng số, ngắt nhóm)
  s=s.replace(/(^|[^\d])((?:\+84|0)(?:[\s.]?\d){8,10})(?!\d)/g,(m,a,p)=>{const d=p.replace(/\D/g,'').replace(/^84/,'0');const g=d.length===10?[d.slice(0,4),d.slice(4,7),d.slice(7)]:[d.slice(0,3),d.slice(3,6),d.slice(6)];return a+g.map(docChuSo).join(', ')});
  // số hiệu văn bản 123/QĐ-UBND → số 123, QĐ-UBND (để từ điển đọc)
  s=s.replace(/(\d+)\/(\d{4}\/)?([A-ZĐ][A-Za-zĐđ&]*(?:-[A-ZĐ][A-Za-zĐđ&]*)*)/g,(m,n,y,k)=>n+(y?' năm '+y.slice(0,4):'')+', '+k);
  // từ điển viết tắt (phân biệt hoa thường, nguyên từ)
  for(const [a,b] of dict()){const re=new RegExp('(^|[^\\p{L}\\p{N}])'+reEsc(a)+'(?=$|[^\\p{L}\\p{N}])','gu');s=s.replace(re,(m,p)=>p+b)}
  s=s.replace(/(\p{L})-(?=\p{L})/gu,'$1 ');
  // khoảng năm 2025-2030, 2021 - 2025
  s=s.replace(/\b((?:19|20)\d\d)\s*[-–]\s*((?:19|20)\d\d)\b/g,(m,a,b)=>docSo(a)+' đến '+docSo(b));
  // ngày tháng năm
  s=s.replace(/(ngày\s+)?\b(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{4})\b/gi,(m,ng,d,mo,y)=>(+d>=1&&+d<=31&&+mo>=1&&+mo<=12)?'ngày '+docSo(d)+' tháng '+(+mo===4?'tư':docSo(mo))+' năm '+docSo(y):m);
  s=s.replace(/(tháng\s+)\b(\d{1,2})\s*\/\s*(\d{4})\b/gi,(m,t,mo,y)=>+mo>=1&&+mo<=12?t+(+mo===4?'tư':docSo(mo))+' năm '+docSo(y):m);
  s=s.replace(/(ngày\s+)\b(\d{1,2})\s*\/\s*(\d{1,2})\b(?!\s*\/)/gi,(m,t,d,mo)=>+d<=31&&+mo>=1&&+mo<=12?t+docSo(d)+' tháng '+(+mo===4?'tư':docSo(mo)):m);
  s=s.replace(/\b(\d{1,2})\/(\d{1,2})(?=\s*(?:tới|đến|và|[,.;!?]|\)|$|\s(?:hằng|hàng|năm|vừa)))/gim,(m,d,mo)=>+d>=1&&+d<=31&&+mo>=1&&+mo<=12?docSo(d)+' tháng '+(+mo===4?'tư':docSo(mo)):m);
  s=s.replace(/(tháng\s+)(\d{1,2})\b/gi,(m,t,mo)=>+mo===4?t+'tư':m);
  // giờ: 7h30, 14h, 08h00, 14:30
  s=s.replace(/(?<![\p{L}\p{N}])(\d{1,2})\s*(?:h|giờ|:)\s*(\d{2})(?![\p{L}\p{N}])(?:\s*(?:phút|'))?/giu,(m,h,mi)=>+h<=24&&+mi<60?docSo(h)+' giờ'+(+mi?' '+docSo(mi)+' phút':''):m);
  s=s.replace(/(?<![\p{L}\p{N}])(\d{1,2})h(?![\p{L}\p{N}])/giu,(m,h)=>+h<=24?docSo(h)+' giờ':m);
  // số La Mã sau từ chỉ thứ tự
  s=s.replace(/(chương|phần|mục|khóa|khoá|kỳ|đợt|quý|thế kỷ|lần thứ|đại hội|hội nghị lần thứ)\s+([IVXLC]{1,7})\b/gi,(m,w,r)=>{const n=roman(r);return n?w+' '+(n===4&&/quý/i.test(w)?'bốn':docSo(n)):m});
  // tiền tệ, đơn vị, phần trăm (số thập phân dùng dấu phẩy, nhóm nghìn dùng dấu chấm)
  const num=(t)=>{t=t.replace(/\s/g,'');let m;
    if((m=/^(\d{1,3}(?:\.\d{3})+)(?:,(\d+))?$/.exec(t)))return m[2]?docThapPhan(m[1].replace(/\./g,''),m[2]):docSo(m[1].replace(/\./g,''));
    if((m=/^(\d+),(\d+)$/.exec(t)))return docThapPhan(m[1],m[2]);
    if((m=/^(\d+)\.(\d{1,2})$/.exec(t)))return docThapPhan(m[1],m[2]);
    if(/^\d+$/.test(t))return docSo(t);return t};
  const NUM='\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:[.,]\\d+)?';
  s=s.replace(new RegExp('('+NUM+')\\s*%','g'),(m,n)=>num(n)+' phần trăm');
  for(const [u,r] of UNITS){s=s.replace(new RegExp('('+NUM+')\\s*'+reEsc(u)+'(?=$|[^\\p{L}\\p{N}²³])','gu'),(m,n)=>num(n)+' '+r)}
  s=s.replace(/\/\s*(người|tháng|năm|ngày|hộ|ha|kg|m2|lượt)\b/g,' trên một $1');
  s=s.replace(new RegExp('('+NUM+')','g'),(m)=>num(m));
  // ký hiệu còn lại
  s=s.replace(/&/g,' và ').replace(/\s+-\s+/g,', ').replace(/\s*[–—]\s*/g,', ').replace(/\s*\(\s*/g,', ').replace(/\s*\)\s*/g,', ').replace(/\s*;\s*/g,'; ').replace(/["*_#~|<>{}\[\]]/g,' ');
  s=s.replace(/([^\n.!?:;,])\n(?=\S)/g,'$1.\n');
  s=s.replace(/[ \t]+/g,' ').replace(/\s+([,.;:!?])/g,'$1').replace(/,(\s*,)+/g,',').replace(/([.!?])\s*,/g,'$1').replace(/\n{3,}/g,'\n\n').trim();
  s=s.replace(/(^|[.!?]\s+|\n)(\p{Ll})/gu,(m,p,ch)=>p+ch.toLocaleUpperCase('vi'));
  return s;
}
TC.docSo=docSo;TC.ttsChuanHoa=chuanHoa;

/* ================= KỊCH BẢN PHÁT THANH ================= */
const noiPhat=()=>{const d=(TC.C&&TC.C.diadanh)||'Tân Chi';return 'xã '+d};
const loiMo=()=>`Đây là Đài truyền thanh ${noiPhat()}. Kính thưa toàn thể nhân dân! Sau đây, Đài truyền thanh ${noiPhat()} xin thông báo:`;
const loiKet=()=>`Đài truyền thanh ${noiPhat()} vừa thông báo xong. Xin trân trọng cảm ơn bà con nhân dân đã chú ý lắng nghe.`;
const MAU=[
 ['tb','Thông báo',()=>`THÔNG BÁO\nVề việc ...\n\nThực hiện ... , Ủy ban nhân dân xã thông báo tới toàn thể nhân dân như sau:\n1. Thời gian: từ 7h30 ngày 05/01/2027.\n2. Địa điểm: Hội trường Ủy ban nhân dân xã.\n3. Thành phần: ...\n\nĐề nghị bà con nhân dân chú ý thực hiện.`],
 ['khan','Thông báo khẩn',()=>`THÔNG BÁO KHẨN\n\nTheo dự báo, ... Ủy ban nhân dân xã đề nghị bà con nhân dân:\n- ...\n- ...\nMọi thông tin cần hỗ trợ, liên hệ số điện thoại 0222 3xxx xxx.`],
 ['tin','Bản tin địa phương',()=>`BẢN TIN ${noiPhat().toUpperCase()}\n\nTin thứ nhất: ...\n\nTin thứ hai: ...\n\nTin thứ ba: ...`],
 ['nvqs','Gọi nhập ngũ',()=>`Thông báo về việc giao nhận quân năm 2027.\n\nThực hiện Quyết định của Ủy ban nhân dân thành phố, Hội đồng nghĩa vụ quân sự xã thông báo: Lễ giao nhận quân tổ chức hồi 6h30 ngày .../02/2027 tại ...\nĐề nghị các thanh niên có tên trong danh sách có mặt đúng giờ, mang theo căn cước công dân.`],
 ['bhyt','Tuyên truyền BHYT',()=>`Bảo hiểm y tế là chính sách xã hội quan trọng, mang ý nghĩa nhân đạo và chia sẻ cộng đồng. Tham gia bảo hiểm y tế là quyền lợi và nghĩa vụ của mỗi người dân.\nNăm 2027, mức đóng bảo hiểm y tế hộ gia đình ... \nBà con có thể đăng ký tại Bưu điện xã hoặc nhân viên thu tại các thôn.`],
];

/* ================= VIVIBE API ================= */
const vKey=()=>(TC.C&&TC.C.vivibeKey)||(TC.online&&TC.online.aiChung&&TC.online.aiChung.vivibe)||'';
const vKeyNguon=()=>TC.C&&TC.C.vivibeKey?'khoá của anh/chị':vKey()?'khoá dùng chung của xã':'';
async function rpc(method,input,key){
  const h={'Content-Type':'application/json'};if(key)h.Authorization='Bearer '+key;
  let r;try{r=await fetch(API,{method:'POST',headers:h,body:JSON.stringify({method,input})})}catch(e){throw new Error('Không kết nối được Vivibe — kiểm tra mạng Internet.')}
  if(r.status===401||r.status===403)throw new Error('Khoá API Vivibe không đúng hoặc đã bị thu hồi.');
  let j;try{j=await r.json()}catch(e){throw new Error('Vivibe trả lời không hợp lệ (mã '+r.status+').')}
  if(j.error){const m=String(j.error.message||j.error.code||'');
    if(/id.?token|unauthor|api.?key|invalid.*key/i.test(m))throw new Error('Khoá API Vivibe không đúng — vào lucylab.io/docs/api-keys tạo khoá mới rồi dán lại.');
    if(/credit|balance|quota|insufficient|không đủ|hết/i.test(m))throw new Error('Tài khoản Vivibe đã hết ký tự/credit — nạp thêm trên vivibe.app, hoặc dùng "Giọng trên máy".');
    if(/inactive|not active|voice/i.test(m))throw new Error('Giọng đọc này đang tạm ngừng — chọn giọng khác. ('+m.slice(0,120)+')');
    throw new Error('Vivibe báo lỗi: '+m.slice(0,200))}
  return j.result||{};
}
async function voices(force){
  const c=lsj(VK,null);if(!force&&c&&Date.now()-c.t<864e5&&c.items&&c.items.length)return c.items;
  const all=[];for(let p=1;p<=6;p++){const r=await rpc('getCommunityVoices',{limit:100,page:p});(r.items||[]).forEach(v=>all.push(slim(v,'cd')));if(!r.hasNext)break}
  lss(VK,{t:Date.now(),items:all});return all;
}
const slim=(v,src)=>({id:v.id,name:v.name||'',desc:v.description||'',tags:v.tags||[],sample:v.shortSample||'',active:v.isActive!==false,score:v.score||0,src});
async function myVoices(key){const out=[];for(let p=1;p<=3;p++){const r=await rpc('getUserVoices',{limit:100,page:p},key);(r.items||[]).forEach(v=>out.push(slim(v,'my')));if(!r.hasNext)break}return out}
async function vivibeTTS(text,voice,speed,key,onState,signal){
  const c=await rpc('ttsLongText',{text,userVoiceId:voice,speed:+speed||1},key);
  const id=String(c.projectExportId||c.id||'');if(!id)throw new Error('Vivibe không trả về mã xử lý.');
  const end=Date.now()+15*60e3;let n=0;
  while(Date.now()<end){
    if(signal&&signal.aborted)throw Object.assign(new Error('Đã dừng.'),{name:'AbortError'});
    await new Promise(r=>setTimeout(r,n++<4?1500:2500));
    const s=await rpc('getExportStatus',{projectExportId:id},key);const st=String(s.state||'');
    onState&&onState(st,s);
    if(st==='completed'){if(!s.url)throw new Error('Vivibe xử lý xong nhưng không có file âm thanh.');return {url:s.url,srt:s.srtUrl||'',id}}
    if(st==='failed'||st==='error')throw new Error('Vivibe không tạo được âm thanh'+(s.error?': '+String(s.error).slice(0,150):'.'));
  }
  throw new Error('Quá 15 phút chưa xong — thử lại, hoặc chia văn bản ngắn hơn.');
}

/* ================= ÂM THANH: nhạc hiệu, ghép, xuất file ================= */
const SR=44100;
let actx=null;const ac=()=>actx||(actx=new (window.AudioContext||window.webkitAudioContext)());
async function chuong(){ // nhạc hiệu chuông 4 nốt ~3,2 giây
  const notes=[[0,784],[0.55,659],[1.1,523],[1.65,784]];const dur=3.4;
  const oc=new OfflineAudioContext(1,Math.ceil(SR*dur),SR);
  notes.forEach(([t,f])=>{[1,2.76,5.4].forEach((h,i)=>{const o=oc.createOscillator(),g=oc.createGain();o.frequency.value=f*h;o.type='sine';const a=[0.42,0.12,0.05][i];
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+0.01);g.gain.exponentialRampToValueAtTime(0.0008,t+(i?0.8:1.6));o.connect(g).connect(oc.destination);o.start(t);o.stop(t+1.7)})});
  return oc.startRendering();
}
async function ghep(voiceBuf,o){
  const parts=[];const gap=n=>({gap:n});
  if(o.nhac){parts.push(await chuong());parts.push(gap(0.4))}
  for(let i=0;i<o.lap;i++){if(i)parts.push(gap(o.nghi));parts.push(voiceBuf)}
  if(o.nhac){parts.push(gap(0.6));parts.push(await chuong())}
  const len=parts.reduce((s,p)=>s+(p.gap?Math.round(p.gap*SR):Math.round(p.duration*SR)),0);
  const oc=new OfflineAudioContext(1,len,SR);let t=0;
  for(const p of parts){if(p.gap){t+=p.gap;continue}const s=oc.createBufferSource();s.buffer=p;s.connect(oc.destination);s.start(t);t+=p.duration}
  const out=await oc.startRendering();
  // chuẩn hoá độ to (đỉnh -1 dB) để phát loa đều tiếng
  const d=out.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a}
  if(pk>0){const k=0.89/pk;for(let i=0;i<d.length;i++)d[i]*=k}
  return out;
}
function wav(buf){
  const d=buf.getChannelData(0),n=d.length,b=new ArrayBuffer(44+n*2),v=new DataView(b);
  const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,buf.sampleRate,true);v.setUint32(28,buf.sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const s=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true)}
  return new Blob([b],{type:'audio/wav'});
}
async function mp3(buf){
  await TC.lib('lame');
  const d=buf.getChannelData(0),sr=buf.sampleRate;const enc=new lamejs.Mp3Encoder(1,sr,96);const pcm=new Int16Array(d.length);
  for(let i=0;i<d.length;i++){const s=Math.max(-1,Math.min(1,d[i]));pcm[i]=s<0?s*0x8000:s*0x7fff}
  const out=[];for(let i=0;i<pcm.length;i+=1152){const m=enc.encodeBuffer(pcm.subarray(i,i+1152));if(m.length)out.push(new Uint8Array(m))}
  const e=enc.flush();if(e.length)out.push(new Uint8Array(e));return new Blob(out,{type:'audio/mpeg'});
}
const thoiLuong=s=>{s=Math.round(s);return Math.floor(s/60)+' phút '+String(s%60).padStart(2,'0')+' giây'};
const uocTinh=(t,sp)=>{const n=(t.match(/[\p{L}\p{N}]+/gu)||[]).length;return n/(200*(+sp||1))*60};

/* ================= GIỌNG TRÊN MÁY (Web Speech) ================= */
const hasSys=()=>'speechSynthesis' in window;
const sysVoices=()=>hasSys()?speechSynthesis.getVoices().filter(v=>/^vi/i.test(v.lang)):[];
const cauRa=t=>(t.match(/[^.!?;:\n]+[.!?;:]*\s*/g)||[t]).map(x=>x.trim()).filter(Boolean).reduce((a,x)=>{if(a.length&&a[a.length-1].length+x.length<180)a[a.length-1]+=' '+x;else a.push(x);return a},[]);

/* ================= GIAO DIỆN ================= */
TC.add({cat:'util',id:'phatthanh',name:'Phát thanh & đọc tin',desc:'Chuyển văn bản thành giọng nói: thông báo truyền thanh, bản tin, đọc tin tức — giọng AI Vivibe ra file MP3 để phát loa, hoặc giọng có sẵn trên máy',icon:'radio',hot:1,kw:'phat thanh truyen thanh doc tin tuc giong noi tts text to speech loa thong bao vivibe mp3',open(r){
  const c=cfg();
  r.innerHTML=`<div class="pt">
   <div class="two"><div>
    <div class="panel"><h3>1. Nội dung cần đọc</h3>
     <div class="row pt-mau">${MAU.map(([k,t])=>`<button class="btn alt sm" type="button" data-mau="${k}">${esc(t)}</button>`).join('')}</div>
     <textarea id="pt-in" rows="12" placeholder="Dán thông báo, bản tin, bài báo… hoặc đính kèm file Word/PDF bên dưới."></textarea>
     <div id="pt-att"></div>
     <div class="row"><button class="btn alt sm" type="button" id="pt-ai" title="Dùng Trợ lý AI viết lại thành văn nói ngắn gọn, dễ nghe">✨ AI viết lại thành bản tin phát thanh</button><select id="pt-ailen" title="Độ dài"><option value="1">≈ 1 phút</option><option value="2" selected>≈ 2 phút</option><option value="3">≈ 3 phút</option><option value="5">≈ 5 phút</option></select><span class="note" id="pt-cnt"></span></div>
     <div class="g2"><label class="ck"><input type="checkbox" id="pt-mo" ${c.mo?'checked':''}> Lời mở đầu “Đây là Đài truyền thanh…”</label><label class="ck"><input type="checkbox" id="pt-ket" ${c.ket?'checked':''}> Lời kết, cảm ơn</label></div>
     <details class="pt-xem"><summary>Xem văn bản máy sẽ đọc (đã chuẩn hoá số, ngày, chữ viết tắt)</summary><div id="pt-norm" class="pt-norm"></div><p class="note">Muốn sửa cách đọc một từ, thêm vào <b>Từ điển cách đọc</b> bên phải.</p></details>
    </div>
   </div><div>
    <div class="panel"><h3>2. Giọng đọc</h3>
     <div class="seg" id="pt-eng"><button type="button" data-e="vivibe" class="${c.eng==='vivibe'?'on':''}">🎙️ Giọng AI Vivibe <small>ra file MP3</small></button><button type="button" data-e="sys" class="${c.eng==='sys'?'on':''}">🔈 Giọng trên máy <small>miễn phí, nghe ngay</small></button></div>
     <div id="pt-vv"></div><div id="pt-sys"></div>
    </div>
    <div class="panel" id="pt-ophan"><h3>3. Phát loa truyền thanh</h3>
     <label class="ck"><input type="checkbox" id="pt-nhac" ${c.nhac?'checked':''}> Nhạc hiệu chuông ở đầu và cuối</label>
     <div class="g2">${TC.field('Đọc',`<select id="pt-lap">${[1,2,3].map(n=>`<option value="${n}" ${+c.lap===n?'selected':''}>${n===1?'1 lần':n+' lần (lặp lại)'}</option>`).join('')}</select>`)}${TC.field('Nghỉ giữa các lần',`<select id="pt-nghi">${[2,3,5,10].map(n=>`<option value="${n}" ${+c.nghi===n?'selected':''}>${n} giây</option>`).join('')}</select>`)}</div>
     ${TC.field('Định dạng file',`<select id="pt-fmt"><option value="mp3" ${c.fmt==='mp3'?'selected':''}>MP3 (nhẹ, hầu hết loa truyền thanh IP, cụm loa, điện thoại)</option><option value="wav" ${c.fmt==='wav'?'selected':''}>WAV (chất lượng gốc, file lớn)</option></select>`)}
    </div>
    <div class="panel"><div class="row"><button class="btn gold" type="button" id="pt-go">🎙️ Tạo giọng đọc</button><button class="btn alt" type="button" id="pt-stop" hidden>■ Dừng</button><span class="note" id="pt-st"></span></div><div class="outw"></div></div>
    <details class="panel"><summary><b>Từ điển cách đọc</b> — chữ viết tắt, tên riêng</summary><p class="note">Mỗi dòng: <code>viết = đọc</code>. Ví dụ <code>TTPVHCC = Trung tâm phục vụ hành chính công</code>, <code>Tư Chi = Tư Chi</code>. Phân biệt chữ hoa/thường. Đã có sẵn ${DICT0.length} chữ viết tắt hay gặp (UBND, HĐND, BHYT, Đ/c…).</p><textarea id="pt-dict" rows="5"></textarea><div class="row"><button class="btn alt sm" type="button" id="pt-dsave">Lưu từ điển</button><span class="note" id="pt-dst"></span></div></details>
    <details class="panel" id="pt-histp"><summary><b>Đã tạo gần đây</b></summary><div id="pt-hist"></div></details>
   </div></div></div>`;

  const inp=$('#pt-in',r),st=$('#pt-st',r);
  const res=TC.out($('.outw',r));res.tool='Phát thanh & đọc tin';
  const att=TC.aiAttach($('#pt-att',r),{onChange:()=>{const T=att.files.filter(f=>f.text).map(f=>f.text.trim()).join('\n\n');if(T&&!inp.value.trim()){inp.value=T;upd()}else if(T)$('#pt-cnt',r).textContent='Đã đọc file — bấm “Đưa vào nội dung” để thêm.';drawAttBtn()}});
  const drawAttBtn=()=>{let b=$('#pt-attin',r);const T=att.files.filter(f=>f.text);if(!T.length){b&&b.remove();return}if(!b){b=TC.el('<button class="btn alt sm" type="button" id="pt-attin">⤵ Đưa nội dung file vào ô trên</button>');$('#pt-att',r).append(b);b.onclick=()=>{inp.value=(inp.value.trim()?inp.value.trim()+'\n\n':'')+T.map(f=>f.text.trim()).join('\n\n');upd()}}};
  const kichBan=()=>{let t=inp.value.trim();if(!t)return '';const p=[];if($('#pt-mo',r).checked)p.push(loiMo());p.push(t);if($('#pt-ket',r).checked)p.push(loiKet());return p.join('\n\n')};
  const docRa=()=>chuanHoa(kichBan());
  const upd=()=>{const t=docRa();const sp=cfg().eng==='sys'?cfg().rate:cfg().speed;$('#pt-cnt',r).textContent=t?`${t.length.toLocaleString('vi')} ký tự · đọc khoảng ${thoiLuong(uocTinh(t,sp))}`:'';const nb=$('#pt-norm',r);if(nb.closest('details').open)nb.textContent=t||'(chưa có nội dung)'};
  let tmr;inp.oninput=()=>{clearTimeout(tmr);tmr=setTimeout(upd,250)};
  $('#pt-norm',r).closest('details').ontoggle=upd;
  ['pt-mo','pt-ket','pt-nhac'].forEach(id=>$('#'+id,r).onchange=e=>{saveCfg({[id.slice(3)]:e.target.checked});upd()});
  $('#pt-lap',r).onchange=e=>saveCfg({lap:+e.target.value});$('#pt-nghi',r).onchange=e=>saveCfg({nghi:+e.target.value});$('#pt-fmt',r).onchange=e=>saveCfg({fmt:e.target.value});
  $$('[data-mau]',r).forEach(b=>b.onclick=()=>{if(inp.value.trim()&&!confirm('Thay nội dung đang có bằng mẫu?'))return;inp.value=MAU.find(m=>m[0]===b.dataset.mau)[2]();upd();inp.focus()});
  // AI viết lại
  $('#pt-ai',r).onclick=()=>TC.busy($('#pt-ai',r),async()=>{const t=inp.value.trim()||att.files.filter(f=>f.text).map(f=>f.text).join('\n\n');if(!t){st.textContent='Hãy nhập hoặc đính kèm nội dung trước.';return}
    const ph=$('#pt-ailen',r).value;st.textContent='AI đang viết lại…';
    const q=`Viết lại nội dung sau thành bài phát thanh trên loa truyền thanh cấp xã (${noiPhat()}), đọc khoảng ${ph} phút (khoảng ${ph*200} chữ).
Yêu cầu: văn nói, câu ngắn, dễ nghe với người cao tuổi; giữ đúng mọi số liệu, ngày giờ, địa điểm, tên người, tên văn bản; không thêm thông tin không có trong nội dung gốc; mở bằng tiêu đề ngắn; kết bằng lời đề nghị bà con thực hiện (nếu phù hợp); không dùng ký hiệu markdown, không gạch đầu dòng, không bảng; không viết lời mở đầu "Đây là Đài truyền thanh" (app tự thêm).
NỘI DUNG GỐC:
${t.slice(0,24000)}`;
    try{const x=await TC.ai(q,{modelTier:'quick'});inp.value=x.text.trim().replace(/\*\*/g,'');upd();st.textContent='Đã viết lại ✓ — đọc soát số liệu trước khi phát.'}catch(e){st.textContent=TC.aiErr(e)}});

  /* ---------- Vivibe ---------- */
  let VL=null,MY=[],loc='tin';
  const drawVV=async()=>{const h=$('#pt-vv',r);const k=vKey();const cc=cfg();
    h.innerHTML=`<div class="pt-key">${k?`<span class="ok">✓ Đang dùng ${esc(vKeyNguon())}</span> <button class="btn alt sm" type="button" id="pt-kchg">Đổi khoá</button>`:`<p class="note"><b>Cần khoá API Vivibe.</b> Đăng nhập <a href="https://lucylab.io/docs/api-keys" target="_blank" rel="noopener">lucylab.io/docs/api-keys</a> bằng tài khoản Vivibe → tạo khoá → dán vào đây. Ký tự đọc trừ vào tài khoản Vivibe của chủ khoá.</p>`}
      <div class="row" id="pt-kbox" ${k?'hidden':''}><input type="password" id="pt-key" placeholder="Dán khoá API Vivibe" autocomplete="off" style="flex:1;min-width:200px"><button class="btn sm" type="button" id="pt-ksave">Lưu khoá</button>${TC.C.vivibeKey?'<button class="btn alt sm" type="button" id="pt-kdel">Xoá khoá</button>':''}</div></div>
      <div class="pt-cur">Giọng: <b id="pt-vname">${esc(cc.voiceName||'')}</b> · Tốc độ <input type="range" id="pt-sp" min="0.7" max="1.4" step="0.05" value="${cc.speed}"> <span id="pt-spv">${(+cc.speed).toFixed(2)}×</span></div>
      <div class="row pt-filt">${[['tin','📰 Tin tức, thời sự'],['all','Tất cả'],['nam','Nam'],['nu','Nữ'],['bac','Miền Bắc'],['nam-mien','Miền Nam'],['my','Giọng của tôi']].map(([k2,t])=>`<button type="button" class="chip ${loc===k2?'on':''}" data-loc="${k2}">${t}</button>`).join('')}<input type="search" id="pt-vq" placeholder="Tìm giọng…" style="flex:1;min-width:120px"></div>
      <div class="pt-vlist" id="pt-vlist"><p class="note">Đang tải danh sách giọng…</p></div>`;
    $('#pt-sp',h).oninput=e=>{$('#pt-spv',h).textContent=(+e.target.value).toFixed(2)+'×';saveCfg({speed:+e.target.value});upd()};
    const kc=$('#pt-kchg',h);if(kc)kc.onclick=()=>{$('#pt-kbox',h).hidden=false};
    $('#pt-ksave',h).onclick=async()=>{const v=$('#pt-key',h).value.replace(/[\s\u200b\u00a0"'`]+/g,'').replace(/^Bearer/i,'');if(v.length<16){alert('Khoá chưa đúng — hãy chép đủ.');return}
      TC.saveCfg({vivibeKey:v});try{MY=await myVoices(v)}catch(e){alert(e.message);}drawVV()};
    const kd=$('#pt-kdel',h);if(kd)kd.onclick=()=>{if(confirm('Xoá khoá Vivibe trên máy này?')){TC.saveCfg({vivibeKey:''});MY=[];drawVV()}};
    $$('[data-loc]',h).forEach(b=>b.onclick=()=>{loc=b.dataset.loc;$$('[data-loc]',h).forEach(x=>x.classList.toggle('on',x===b));list()});
    $('#pt-vq',h).oninput=list;
    try{if(!VL)VL=await voices();if(k&&!MY.length)myVoices(k).then(v=>{MY=v;if(loc==='my')list()}).catch(()=>{})}catch(e){$('#pt-vlist',h).innerHTML=`<p class="note bad">${esc(e.message)}</p>`;return}
    list()};
  let audio=null;
  const list=()=>{const h=$('#pt-vlist',r);if(!h)return;const q=($('#pt-vq',r).value||'').toLowerCase();const cur=cfg().voice;
    const has=(v,re)=>re.test((v.tags||[]).join(' ')+' '+v.desc);
    let L=(loc==='my'?MY:VL||[]).filter(v=>v.active);
    if(loc==='tin')L=L.filter(v=>has(v,/tin tức|thời sự|bản tin|phát thanh|dẫn chương trình|thuyết minh|đọc báo|chuẩn mực/i));
    if(loc==='nam')L=L.filter(v=>(v.tags||[]).includes('nam')||/giọng nam/i.test(v.desc));
    if(loc==='nu')L=L.filter(v=>(v.tags||[]).includes('nữ')||/giọng nữ/i.test(v.desc));
    if(loc==='bac')L=L.filter(v=>has(v,/miền bắc/i));if(loc==='nam-mien')L=L.filter(v=>has(v,/miền nam/i));
    if(q)L=L.filter(v=>(v.name+' '+v.desc+' '+v.tags.join(' ')).toLowerCase().includes(q));
    if(loc==='tin')L.sort((a,b)=>(/thời sự|tin tức/i.test(b.desc+b.tags)?1:0)-(/thời sự|tin tức/i.test(a.desc+a.tags)?1:0)||b.score-a.score);
    h.innerHTML=L.length?L.slice(0,60).map(v=>`<div class="pt-v ${v.id===cur?'on':''}" data-v="${esc(v.id)}"><button type="button" class="pt-play" data-s="${esc(v.sample)}" title="Nghe thử" ${v.sample?'':'disabled'}>▶</button><span class="n"><b>${esc(v.name)}</b><small>${esc(v.desc.slice(0,110))}</small></span><button type="button" class="btn ${v.id===cur?'':'alt'} sm" data-pick="${esc(v.id)}">${v.id===cur?'Đang chọn':'Chọn'}</button></div>`).join(''):`<p class="note">${loc==='my'?(vKey()?'Tài khoản chưa có giọng riêng (giọng tự nhân bản). Dùng các giọng cộng đồng ở các mục khác.':'Lưu khoá API để xem giọng riêng của tài khoản.'):'Không có giọng phù hợp.'}</p>`;
    $$('[data-pick]',h).forEach(b=>b.onclick=()=>{const v=[...(VL||[]),...MY].find(x=>x.id===b.dataset.pick);saveCfg({voice:v.id,voiceName:v.name});$('#pt-vname',r).textContent=v.name;list()});
    $$('.pt-play',h).forEach(b=>b.onclick=()=>{if(audio){audio.pause();if(audio._b===b){audio=null;b.textContent='▶';return}audio._b.textContent='▶'}audio=new Audio(b.dataset.s);audio._b=b;b.textContent='❚❚';audio.onended=()=>{b.textContent='▶';audio=null};audio.play().catch(()=>{b.textContent='▶'})})};

  /* ---------- Giọng trên máy ---------- */
  let speaking=false;
  const drawSys=()=>{const h=$('#pt-sys',r);const cc=cfg();
    if(!hasSys()){h.innerHTML='<p class="note">Trình duyệt này không có chức năng đọc. Dùng Chrome, Edge hoặc Safari.</p>';return}
    const V=sysVoices();
    h.innerHTML=V.length?`${TC.field('Giọng',`<select id="pt-sv">${V.map(v=>`<option value="${esc(v.voiceURI)}" ${v.voiceURI===cc.sys?'selected':''}>${esc(v.name)}${/natural|online/i.test(v.name)?' ★ tự nhiên':''}</option>`).join('')}</select>`)}
      <div class="g2">${TC.field('Tốc độ',`<input type="range" id="pt-rate" min="0.6" max="1.6" step="0.05" value="${cc.rate}">`)}${TC.field('Cao độ',`<input type="range" id="pt-pitch" min="0.6" max="1.4" step="0.05" value="${cc.pitch}">`)}</div>
      <p class="note">Giọng trên máy đọc trực tiếp ra loa của máy (cắm dây vào âm-ly truyền thanh được), <b>không tạo file</b>. Hay nhất là trình duyệt <b>Edge</b> với giọng “HoaiMy / NamMinh Online (Natural)”.</p>`
      :`<p class="note"><b>Máy này chưa có giọng tiếng Việt.</b> Cách có giọng miễn phí: mở Tân Chi Số bằng <b>Microsoft Edge</b> (có sẵn giọng HoaiMy, NamMinh rất tự nhiên); hoặc Windows: Cài đặt → Thời gian và ngôn ngữ → Giọng nói → Thêm giọng → Tiếng Việt; điện thoại Android: Cài đặt → Chuyển văn bản thành giọng nói → tải gói tiếng Việt của Google.</p>`;
    const sv=$('#pt-sv',h);if(sv){if(!cc.sys){const best=V.find(v=>/natural|online/i.test(v.name))||V[0];sv.value=best.voiceURI;saveCfg({sys:best.voiceURI})}sv.onchange=e=>saveCfg({sys:e.target.value});$('#pt-rate',h).oninput=e=>{saveCfg({rate:+e.target.value});upd()};$('#pt-pitch',h).oninput=e=>saveCfg({pitch:+e.target.value})}};
  if(hasSys())speechSynthesis.onvoiceschanged=()=>{if(cfg().eng==='sys'&&document.body.contains(r))drawSys()};

  const showEng=()=>{const e=cfg().eng;$$('#pt-eng button',r).forEach(b=>b.classList.toggle('on',b.dataset.e===e));$('#pt-vv',r).hidden=e!=='vivibe';$('#pt-sys',r).hidden=e!=='sys';$('#pt-ophan',r).hidden=e!=='vivibe';$('#pt-go',r).textContent=e==='vivibe'?'🎙️ Tạo file giọng đọc':'▶ Đọc ngay';if(e==='vivibe'&&!$('#pt-vv',r).innerHTML)drawVV();if(e==='sys')drawSys();upd()};
  $$('#pt-eng button',r).forEach(b=>b.onclick=()=>{saveCfg({eng:b.dataset.e});showEng()});
  showEng();

  /* ---------- Tạo / đọc ---------- */
  let ab=null;
  const stopBtn=$('#pt-stop',r);
  stopBtn.onclick=()=>{if(ab)ab.abort();if(hasSys())speechSynthesis.cancel();speaking=false;stopBtn.hidden=true;st.textContent='Đã dừng.'};
  $('#pt-go',r).onclick=async()=>{
    const text=docRa();if(!text){st.textContent='Hãy nhập nội dung cần đọc.';inp.focus();return}
    const cc=cfg();res.clear();
    if(cc.eng==='sys'){
      if(!hasSys()||!sysVoices().length){st.textContent='Máy chưa có giọng tiếng Việt — xem hướng dẫn ở mục Giọng đọc.';return}
      speechSynthesis.cancel();const v=sysVoices().find(x=>x.voiceURI===cc.sys)||sysVoices()[0];const C=cauRa(text);let i=0;speaking=true;stopBtn.hidden=false;
      const box=res.node(TC.el('<div class="pt-read"></div>'));box.innerHTML=C.map((x,j)=>`<span data-i="${j}">${esc(x)} </span>`).join('');
      const next=()=>{if(!speaking)return;if(i>=C.length){speaking=false;stopBtn.hidden=true;st.textContent='Đọc xong ✓';$$('span',box).forEach(s=>s.classList.remove('on'));return}
        $$('span',box).forEach(s=>s.classList.toggle('on',+s.dataset.i===i));const u=new SpeechSynthesisUtterance(C[i]);u.voice=v;u.lang=v.lang;u.rate=cc.rate;u.pitch=cc.pitch;u.onend=()=>{i++;next()};u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled'){i++;next()}};speechSynthesis.speak(u);st.textContent=`Đang đọc ${i+1}/${C.length}…`};
      next();return}
    const key=vKey();if(!key){st.textContent='Chưa có khoá API Vivibe — dán khoá ở mục Giọng đọc.';$('#pt-kbox',r)&&($('#pt-kbox',r).hidden=false);return}
    if(text.length>20000&&!confirm(`Văn bản dài ${text.length.toLocaleString('vi')} ký tự, sẽ trừ tương ứng vào tài khoản Vivibe. Tiếp tục?`))return;
    const go=$('#pt-go',r);go.disabled=true;stopBtn.hidden=false;ab=new AbortController();
    const t0=Date.now();const ST={queued:'Đang xếp hàng',waiting:'Đang chờ',processing:'Đang tạo giọng',active:'Đang tạo giọng',running:'Đang tạo giọng'};
    try{
      st.textContent='Đang gửi tới Vivibe…';
      const out=await vivibeTTS(text,cc.voice,cc.speed,key,(s,x)=>{st.textContent=`${ST[s]||'Đang xử lý'}${x&&x.progress!=null?' '+Math.round(x.progress*(x.progress<=1?100:1))+'%':''}… (${Math.round((Date.now()-t0)/1000)} giây)`},ab.signal);
      const ten=(inp.value.trim().split('\n')[0]||'Phat-thanh').slice(0,50);
      const hist=lsj(HK,[]);hist.unshift({t:Date.now(),ten,voice:cc.voiceName,url:out.url,srt:out.srt,n:text.length});lss(HK,hist.slice(0,30));drawHist();
      st.textContent='Đang hoàn thiện file…';
      let blob=null,dur=0;
      try{const ar=await fetch(out.url);if(!ar.ok)throw 0;const raw=await ar.arrayBuffer();const vb=await ac().decodeAudioData(raw.slice(0));
        const fin=await ghep(vb,{nhac:cc.nhac,lap:cc.lap,nghi:cc.nghi});dur=fin.duration;blob=cc.fmt==='wav'?wav(fin):await mp3(fin)}
      catch(e){console.warn('ghep',e)}
      const fname=TC.slug?TC.slug(ten):ten.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'');
      if(blob){const u=URL.createObjectURL(blob);const pl=TC.el(`<div class="pt-player"><audio controls src="${u}"></audio></div>`);res.node(pl);res.file(`${fname||'phat-thanh'}.${cc.fmt}`,blob,`${thoiLuong(dur)} · giọng ${cc.voiceName}${cc.nhac?' · có nhạc hiệu':''}${cc.lap>1?' · đọc '+cc.lap+' lần':''}`);st.textContent=`Xong ✓ (${Math.round((Date.now()-t0)/1000)} giây) — nghe thử rồi bấm Tải về.`}
      else{const pl=TC.el(`<div class="pt-player"><audio controls src="${esc(out.url)}"></audio><p class="note">Chưa ghép được nhạc hiệu/lặp lại trên máy này — tải file gốc: <a href="${esc(out.url)}" target="_blank" rel="noopener" download>Tải âm thanh</a>${out.srt?` · <a href="${esc(out.srt)}" target="_blank" rel="noopener">phụ đề .srt</a>`:''}</p></div>`);res.node(pl);st.textContent='Xong ✓'}
      if(out.srt&&blob)res.node(TC.el(`<p class="note">Phụ đề theo thời gian (.srt) để làm video: <a href="${esc(out.srt)}" target="_blank" rel="noopener">tải phụ đề</a></p>`));
    }catch(e){st.textContent=e.name==='AbortError'?'Đã dừng.':e.message}
    finally{go.disabled=false;stopBtn.hidden=true;ab=null}
  };

  /* ---------- Từ điển, lịch sử ---------- */
  $('#pt-dict',r).value=lsj(DK,[]).map(([a,b])=>a+' = '+b).join('\n');
  $('#pt-dsave',r).onclick=()=>{const L=$('#pt-dict',r).value.split('\n').map(l=>l.split('=')).filter(x=>x.length>=2&&x[0].trim()).map(x=>[x[0].trim(),x.slice(1).join('=').trim()]);lss(DK,L);$('#pt-dst',r).textContent=`Đã lưu ${L.length} mục ✓`;upd()};
  const drawHist=()=>{const H=lsj(HK,[]);const h=$('#pt-hist',r);h.innerHTML=H.length?H.map((x,i)=>`<div class="pt-h"><span><b>${esc(x.ten)}</b><small>${new Date(x.t).toLocaleString('vi')} · ${esc(x.voice||'')} · ${(x.n||0).toLocaleString('vi')} ký tự</small></span><a class="btn alt sm" href="${esc(x.url)}" target="_blank" rel="noopener">Nghe / tải</a><button class="btn alt sm" type="button" data-hx="${i}" title="Xoá khỏi danh sách">✕</button></div>`).join('')+'<p class="note">Liên kết file do Vivibe lưu trữ, có thể hết hạn sau một thời gian — nên tải về máy.</p>':'<p class="note">Chưa có.</p>';
    $$('[data-hx]',h).forEach(b=>b.onclick=()=>{const H2=lsj(HK,[]);H2.splice(+b.dataset.hx,1);lss(HK,H2);drawHist()})};
  drawHist();
  if(TC.aiSeedTTS){inp.value=TC.aiSeedTTS;TC.aiSeedTTS=null}
  upd();
}});

/* CSS */
const css=document.createElement('style');css.textContent=`
.pt #pt-ailen{width:auto;flex:none}
.pt textarea#pt-in{width:100%;font-size:15px;line-height:1.55}
.pt .pt-mau{flex-wrap:wrap;gap:6px;margin-bottom:8px}
.pt .seg{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}
.pt .seg button{flex:1;min-width:150px;border:1px solid var(--line,#ccd);background:var(--card,#fff);color:inherit;border-radius:10px;padding:9px 10px;cursor:pointer;font:inherit;font-weight:600;text-align:left}
.pt .seg button small{display:block;font-weight:400;opacity:.7;font-size:12px}
.pt .seg button.on{border-color:var(--pri,#b3261e);box-shadow:0 0 0 2px color-mix(in srgb,var(--pri,#b3261e) 25%,transparent)}
.pt .pt-key{margin-bottom:8px}.pt .pt-key .ok{color:#1b7f3b;font-weight:600}
.pt .pt-cur{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}
.pt .pt-filt{flex-wrap:wrap;gap:6px;margin:6px 0}
.pt .chip{border:1px solid var(--line,#ccd);background:transparent;color:inherit;border-radius:999px;padding:4px 10px;cursor:pointer;font:inherit;font-size:13px}
.pt .chip.on{background:var(--pri,#b3261e);color:#fff;border-color:transparent}
.pt .pt-vlist{max-height:330px;overflow:auto;border:1px solid var(--line,#dde);border-radius:10px}
.pt .pt-v{display:flex;align-items:center;gap:8px;padding:7px 9px;border-bottom:1px solid var(--line,#eee)}
.pt .pt-v:last-child{border-bottom:0}.pt .pt-v.on{background:color-mix(in srgb,var(--pri,#b3261e) 9%,transparent)}
.pt .pt-v .n{flex:1;min-width:0}.pt .pt-v .n b{display:block}.pt .pt-v .n small{opacity:.75;font-size:12px;line-height:1.35;display:block}
.pt .pt-play{width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#ccd);background:transparent;color:inherit;cursor:pointer;flex:none}
.pt .pt-norm{white-space:pre-wrap;font-size:14px;line-height:1.6;background:color-mix(in srgb,currentColor 5%,transparent);border-radius:8px;padding:10px;max-height:300px;overflow:auto}
.pt .pt-read{line-height:1.8;font-size:16px;max-height:280px;overflow:auto;padding:8px}
.pt .pt-read span.on{background:#ffe58a;color:#222;border-radius:4px}
.pt .pt-player audio{width:100%;margin:6px 0}
.pt .pt-h{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line,#eee)}.pt .pt-h span{flex:1;min-width:0}.pt .pt-h small{display:block;opacity:.7;font-size:12px}
.pt details.panel>summary{cursor:pointer}
`;document.head.append(css);
})();
