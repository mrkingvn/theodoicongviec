/* Tân Chi Số — thư viện dùng chung */
(function(){
'use strict';
const TC=window.TC={tools:[],cats:{}};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
TC.$=$;TC.$$=$$;TC.esc=esc;
TC.el=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
TC.add=t=>{TC.tools.push(t)};
TC.cat=(id,name,icon,desc)=>{TC.cats[id]={id,name,icon,desc}};
TC.kb=n=>n>1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
TC.base=n=>String(n||'tep').replace(/\.[^.]+$/,'');
TC.clean=s=>(String(s||'').trim().replace(/[\\/:*?"<>|\n\r\t]+/g,'-').slice(0,120))||'ket-qua';
TC.today=()=>{const d=new Date();return d.toISOString().slice(0,10)};
TC.vnDate=(d=new Date())=>`ngày ${String(d.getDate()).padStart(2,'0')} tháng ${String(d.getMonth()+1).padStart(2,'0')} năm ${d.getFullYear()}`;
TC.money=n=>Math.round(+n||0).toLocaleString('vi-VN');
TC.num=s=>+String(s??'').replace(/\./g,'').replace(/,/g,'.').replace(/[^\d.\-]/g,'')||0;

/* ---------- cấu hình: nhiều cơ quan, tổ chức (đổi trong Cài đặt) ---------- */
const G_DEF={appName:'Tân Chi Số',tagline:'Văn phòng số xã Tân Chi',diadanh:'Tân Chi',address:'xã Tân Chi, thành phố Bắc Ninh',hall:'Hội trường UBND xã Tân Chi',subunit:'thôn',context:'Bắc Ninh là thành phố trực thuộc Trung ương; chính quyền địa phương 2 cấp; cấp trên trực tiếp của xã là UBND thành phố, Thành ủy Bắc Ninh',apiKey:'',model:'claude-sonnet-5-5',setup:false,cur:'ubnd',workUrl:'https://mrkingvn.github.io/theodoicongviec/'};
const P_KEYS=['name','kind','style','unitFull','unitShort','chuquan','coquan','kyhieu','bophan','authority','signerTitle','signer','noinhan','units','role','rightTitle','mark','superior','khoa','on'];
const P_DEF=[
 {id:'ubnd',name:'UBND xã',kind:'cq',style:'nn',unitFull:'Ủy ban nhân dân xã Tân Chi',unitShort:'UBND xã Tân Chi',chuquan:'',coquan:'ỦY BAN NHÂN DÂN\nXÃ TÂN CHI',kyhieu:'UBND',bophan:'KT',authority:'TM. ỦY BAN NHÂN DÂN\nKT. CHỦ TỊCH|TM. ỦY BAN NHÂN DÂN\nCHỦ TỊCH|KT. CHỦ TỊCH',signerTitle:'PHÓ CHỦ TỊCH',signer:'',noinhan:'Như trên\nLưu: VT',units:'Văn phòng HĐND - UBND\nPhòng Kinh tế\nPhòng Văn hóa - Xã hội\nTrung tâm phục vụ hành chính công\nTrung tâm cung ứng dịch vụ sự nghiệp công',role:'Phó Chủ tịch UBND xã phụ trách lĩnh vực Kinh tế (tài chính, xây dựng, giao thông, công thương, nông nghiệp, đất đai, môi trường, tư pháp)',superior:'Ủy ban nhân dân thành phố Bắc Ninh',rightTitle:'',mark:'',on:true},
 {id:'hdnd',name:'HĐND xã',kind:'hd',style:'nn',unitFull:'Hội đồng nhân dân xã Tân Chi',unitShort:'HĐND xã Tân Chi',chuquan:'',coquan:'HỘI ĐỒNG NHÂN DÂN\nXÃ TÂN CHI',kyhieu:'HĐND',bophan:'',authority:'TM. THƯỜNG TRỰC HĐND|KT. CHỦ TỊCH',signerTitle:'CHỦ TỊCH',signer:'',noinhan:'Như trên\nLưu: VT',units:'Thường trực HĐND\nBan Kinh tế - Ngân sách\nBan Văn hóa - Xã hội\nCác Tổ đại biểu HĐND',role:'cán bộ giúp việc Thường trực và các Ban của HĐND xã',superior:'Thường trực HĐND thành phố Bắc Ninh',rightTitle:'',mark:'',khoa:'...',on:true},
 {id:'dang',name:'Đảng ủy xã',kind:'dang',style:'dang',unitFull:'Đảng ủy xã Tân Chi',unitShort:'Đảng ủy xã Tân Chi',chuquan:'ĐẢNG BỘ THÀNH PHỐ BẮC NINH',coquan:'ĐẢNG ỦY XÃ TÂN CHI',kyhieu:'ĐU',bophan:'',authority:'T/M ĐẢNG ỦY|T/M BAN THƯỜNG VỤ|K/T BÍ THƯ\nPHÓ BÍ THƯ|T/L BAN THƯỜNG VỤ',signerTitle:'BÍ THƯ',signer:'',noinhan:'Như trên\nLưu Văn phòng Đảng ủy',units:'Văn phòng Đảng ủy\nBan Xây dựng Đảng\nỦy ban Kiểm tra Đảng ủy\nCác chi bộ trực thuộc',role:'cán bộ tham mưu, giúp việc Đảng ủy xã',superior:'Ban Thường vụ Thành ủy Bắc Ninh',rightTitle:'ĐẢNG CỘNG SẢN VIỆT NAM',mark:'*',on:true},
 {id:'mttq',name:'Mặt trận Tổ quốc xã',kind:'mt',style:'nn',unitFull:'Ủy ban Mặt trận Tổ quốc Việt Nam xã Tân Chi',unitShort:'Ủy ban MTTQ Việt Nam xã Tân Chi',chuquan:'',coquan:'ỦY BAN MTTQ VIỆT NAM\nXÃ TÂN CHI\nBAN THƯỜNG TRỰC',kyhieu:'MTTQ-BTT',bophan:'',authority:'TM. BAN THƯỜNG TRỰC|TM. ỦY BAN MẶT TRẬN TỔ QUỐC|KT. CHỦ TỊCH',signerTitle:'CHỦ TỊCH',signer:'',noinhan:'Như trên\nLưu: VT',units:'Hội Nông dân\nHội Liên hiệp Phụ nữ\nĐoàn Thanh niên\nHội Cựu chiến binh\nBan Công tác Mặt trận các thôn',role:'cán bộ Ủy ban MTTQ Việt Nam xã, phụ trách công tác Mặt trận và các tổ chức chính trị - xã hội',superior:'Ban Thường trực Ủy ban MTTQ Việt Nam thành phố Bắc Ninh',rightTitle:'',mark:'',on:true},
 {id:'doan',name:'Đoàn Thanh niên',kind:'mt',style:'dang',unitFull:'Đoàn Thanh niên Cộng sản Hồ Chí Minh xã Tân Chi',unitShort:'Đoàn xã Tân Chi',chuquan:'',coquan:'BCH ĐOÀN XÃ TÂN CHI',kyhieu:'ĐTN',bophan:'',authority:'TM. BAN CHẤP HÀNH|TM. BAN THƯỜNG VỤ',signerTitle:'BÍ THƯ',signer:'',noinhan:'Như trên\nLưu VP',units:'Các chi đoàn trực thuộc',role:'cán bộ Đoàn xã',superior:'',rightTitle:'ĐOÀN TNCS HỒ CHÍ MINH',mark:'***',on:false},
 {id:'hoi',name:'Hội, đoàn thể khác',kind:'mt',style:'nn',unitFull:'Hội Nông dân xã Tân Chi',unitShort:'Hội Nông dân xã Tân Chi',chuquan:'',coquan:'HỘI NÔNG DÂN\nXÃ TÂN CHI',kyhieu:'HND',bophan:'',authority:'TM. BAN THƯỜNG VỤ|TM. BAN CHẤP HÀNH',signerTitle:'CHỦ TỊCH',signer:'',noinhan:'Như trên\nLưu: VT',units:'Các chi hội trực thuộc',role:'cán bộ hội',superior:'',rightTitle:'',mark:'',on:false}];
TC.P_DEF=P_DEF;TC.P_KEYS=P_KEYS;TC.G_DEF=G_DEF;
const clone=o=>JSON.parse(JSON.stringify(o));
const loadG=()=>{let raw={};try{raw=JSON.parse(localStorage.getItem('tanchi-cfg')||'{}')}catch(e){}
  const g=Object.assign({},clone(G_DEF),raw);
  if(!Array.isArray(g.profiles)||!g.profiles.length){g.profiles=clone(P_DEF);
    if(raw.unitFull){const u=g.profiles[0];['unitFull','unitShort','coquan','chuquan','authority','signerTitle','signer','units','role','superior'].forEach(k=>{if(raw[k]!=null)u[k]=raw[k]});if(raw.kyhieu){const[a,...b]=String(raw.kyhieu).split('-');u.kyhieu=a;u.bophan=b.join('-')}}}
  const del=g.del||[];P_DEF.forEach((d,i)=>{if(!g.profiles.some(p=>p.id===d.id)&&!del.includes(d.id)){const at=Math.min(i,g.profiles.length);g.profiles.splice(at,0,clone(d))}});
  g.profiles.forEach(p=>{const d=P_DEF.find(x=>x.id===p.id)||P_DEF.find(x=>x.id==='hoi');for(const k of P_KEYS)if(p[k]==null)p[k]=d[k]});
  P_KEYS.forEach(k=>{if(k in g&&k!=='name')delete g[k]});return g};
let G=loadG();
const SK='tanchi-skey',KK=['apiKey','geminiKey','groqKey','vivibeKey'];try{if(G.keySession){const o=JSON.parse(sessionStorage.getItem(SK)||'null');if(o&&typeof o==='object')KK.forEach(k=>{if(!G[k])G[k]=o[k]||''});else if(!G.apiKey)G.apiKey=sessionStorage.getItem(SK)||''}}catch(e){}
const persist=()=>{try{if(G.keySession){const o={},c={...G};KK.forEach(k=>{o[k]=G[k]||'';c[k]=''});sessionStorage.setItem(SK,JSON.stringify(o));localStorage.setItem('tanchi-cfg',JSON.stringify(c))}else{sessionStorage.removeItem(SK);localStorage.setItem('tanchi-cfg',JSON.stringify(G))}}catch(e){}};
TC.P=()=>G.profiles.find(p=>p.id===G.cur&&p.on!==false)||G.profiles.find(p=>p.on!==false)||G.profiles[0];
const KORD={dang:0,hd:1,cq:2,mt:3};const kSort=l=>l.map((p,i)=>[p,i]).sort((a,b)=>((KORD[a[0].kind]??9)-(KORD[b[0].kind]??9))||(a[1]-b[1])).map(x=>x[0]);TC.KORD=KORD;
TC.profiles=(all)=>kSort(all?G.profiles:G.profiles.filter(p=>p.on!==false));
TC.profile=id=>G.profiles.find(p=>p.id===id);
TC.C=new Proxy({},{get:(_,k)=>{const p=TC.P();if(typeof k==='string'&&P_KEYS.includes(k)&&p)return p[k];return G[k]},set:()=>false,has:(_,k)=>k in G||P_KEYS.includes(k)});
TC.saveCfg=o=>{const p=TC.P();for(const[k,v]of Object.entries(o)){if(P_KEYS.includes(k)&&k!=='name')p[k]=v;else if(k!=='profiles')G[k]=v}persist()};
TC.saveProfile=(id,o)=>{let p=TC.profile(id);if(!p){p={...clone(P_DEF.find(x=>x.id==='hoi')),id};G.profiles.push(p)}Object.assign(p,o);persist();return p};
TC.delProfile=id=>{G.profiles=G.profiles.filter(p=>p.id!==id);G.del=[...(G.del||[]),id];if(G.cur===id)G.cur=(G.profiles[0]||{}).id;persist()};
TC.setCur=id=>{G.cur=id;persist();document.dispatchEvent(new Event('tc-cfg'))};
TC.place=()=>{const u=G.profiles.find(p=>p.kind==='cq')||TC.P();return u.unitFull.replace(/^(Ủy|Uỷ) ban nhân dân\s+/i,'').replace(/^Đảng ủy\s+/i,'')};
TC.standalone=!(window.claude&&window.claude.use);
TC.desktop=/Electron/.test(navigator.userAgent);
Object.defineProperty(TC,'CTX',{get(){const p=TC.P();const st=p.style==='dang'&&p.kind==='dang'?'Đây là cơ quan, tổ chức của Đảng: văn bản theo Hướng dẫn số 05-HD/VPTW ngày 27/5/2026 của Văn phòng Trung ương Đảng; dùng văn phong của Đảng (cấp ủy, đồng chí, chi bộ, đảng viên, lãnh đạo, chỉ đạo), không dùng quốc hiệu, tiêu ngữ.':p.kind==='hd'?'Đây là Hội đồng nhân dân (cơ quan quyền lực nhà nước ở địa phương, có Thường trực HĐND, Ban Kinh tế - Ngân sách, Ban Văn hóa - Xã hội): văn bản theo Nghị định 30/2020/NĐ-CP; nghị quyết HĐND có dòng tên HĐND, khóa, kỳ họp, phần "QUYẾT NGHỊ:" và câu kết "Nghị quyết này đã được Hội đồng nhân dân ... thông qua ngày ..."; dùng "đại biểu HĐND", "cử tri", "giám sát", "thẩm tra".':p.kind==='mt'?'Đây là Mặt trận Tổ quốc hoặc tổ chức chính trị - xã hội: văn phong tuyên truyền, vận động, đoàn kết, giám sát và phản biện xã hội; gọi hội viên, đoàn viên, nhân dân.':'Đây là cơ quan hành chính nhà nước: văn bản theo Nghị định 30/2020/NĐ-CP.';
  return `Bối cảnh: ${p.unitFull} (${G.address})${G.context?'; '+G.context:''}. ${st} Người dùng: ${p.role||'cán bộ của cơ quan'}. Các đơn vị liên quan: ${String(p.units||'').split('\n').filter(Boolean).join(', ')}. Không bịa số liệu, họ tên, số hiệu văn bản hay điều khoản không chắc chắn: chỗ chưa biết để "..." cho người dùng điền.`}});
TC.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
TC.sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- nạp thư viện ---------- */
const LIBS={fontkit:'lib/fontkit.min.js',pdfjs:'lib/pdf.min.js',zip:'lib/jszip.min.js',xlsx:'lib/xlsx.full.min.js',mammoth:'lib/mammoth.browser.min.js',qr:'lib/qrcode.js',jsqr:'lib/jsQR.js',barcode:'lib/JsBarcode.all.min.js',heic:'lib/heic2any.min.js',lame:'lib/lame/lame.min.js'};
const loaded={};
TC.lib=(...names)=>Promise.all(names.map(n=>loaded[n]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIBS[n];s.onload=ok;s.onerror=()=>{delete loaded[n];no(new Error('Không tải được thư viện '+n))};document.head.append(s)})));
TC.pdfjs=async()=>{await TC.lib('pdfjs');const p=window.pdfjsLib;if(!p.__set){p.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';p.__set=1}return p};
TC.openPdf=async(src)=>{const p=await TC.pdfjs();const buf=src instanceof Blob?await src.arrayBuffer():src;return p.getDocument({data:new Uint8Array(buf.slice?buf.slice(0):buf),isEvalSupported:false}).promise};
TC.loadPdf=async(src)=>{const buf=src instanceof Blob?await src.arrayBuffer():src;return PDFLib.PDFDocument.load(buf,{ignoreEncryption:true,throwOnInvalidObject:false})};
const fontCache={};
const FONTS={r:'fonts/Tinos-Regular.ttf',b:'fonts/Tinos-Bold.ttf',i:'fonts/Tinos-Italic.ttf',s:'fonts/BeVietnam-Bold.ttf'};
TC.fontBytes=k=>fontCache[k]||=fetch(FONTS[k]).then(r=>{if(!r.ok)throw new Error('Không tải được phông chữ');return r.arrayBuffer()});
TC.fonts=async(doc,keys='rbi')=>{await TC.lib('fontkit');doc.registerFontkit(window.fontkit);const o={};for(const k of keys)o[k]=await doc.embedFont(await TC.fontBytes(k),{subset:false});o.bi=o.b;return o};

/* ---------- trang & số trang ---------- */
TC.pages=(str,n)=>{const out=[];for(const p of String(str||'').split(/[,;]/).map(s=>s.trim()).filter(Boolean)){
  const m=p.match(/^(\d+)\s*-\s*(\d+|cuối|n)$/i);
  if(m){const a=+m[1],b=/\d/.test(m[2])?+m[2]:n;const s=a<=b?1:-1;for(let k=a;s>0?k<=b:k>=b;k+=s)if(k>=1&&k<=n)out.push(k-1)}
  else if(/^\d+$/.test(p)&&+p>=1&&+p<=n)out.push(+p-1)}return out};
TC.PAPER={A3:[841.89,1190.55],A4:[595.28,841.89],A5:[419.53,595.28],B5:[498.9,708.66],Letter:[612,792],Legal:[612,1008]};
TC.mm=v=>v*72/25.4;
TC.paperName=(w,h)=>{const a=Math.min(w,h),b=Math.max(w,h);for(const[k,[x,y]]of Object.entries(TC.PAPER))if(Math.abs(a-x)<4&&Math.abs(b-y)<4)return k+(w>h?' ngang':'');return `${Math.round(w/72*25.4)}×${Math.round(h/72*25.4)} mm`};

/* ---------- lịch sử ---------- */
const HK='tanchi-recent';
TC.hist={get(){try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch(e){return[]}},
  add(name,tool,size){const r=TC.hist.get();r.unshift({name,tool,size,at:Date.now()});try{localStorage.setItem(HK,JSON.stringify(r.slice(0,80)))}catch(e){}document.dispatchEvent(new Event('tc-hist'))},
  clear(){try{localStorage.removeItem(HK)}catch(e){}document.dispatchEvent(new Event('tc-hist'))}};

/* ---------- khả năng của trang ---------- */
const caps={};

/* ---------- chạy độc lập: thay thế khả năng của claude.ai ---------- */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
const LOCAL={
 downloads:()=>({async save({filename,data}){const blob=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=filename;a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'}}}),
 sample:()=>TC.pickAI?TC.pickAI(()=>LOCAL.claudeS()):LOCAL.claudeS(),
 claudeS:()=>{if(!TC.C.apiKey)return null;const f=async(input,opt={})=>{
   const msgs=(typeof input==='string'?[{role:'user',content:input}]:input).map(m=>({role:m.role,content:m.content}));
   if(opt.images&&opt.images.length){const last=msgs[msgs.length-1];const ims=[];for(const b of opt.images)ims.push({type:'image',source:{type:'base64',media_type:b.type||'image/jpeg',data:await b64(b)}});last.content=[...ims,{type:'text',text:String(last.content)}]}
   const model=opt.modelTier==='quick'?'claude-haiku-5-5':(TC.C.model||'claude-sonnet-5-5');
   let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:opt.signal,headers:{'content-type':'application/json','x-api-key':TC.C.apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:8000,stream:true,messages:msgs})})}
   catch(e){if(e.name==='AbortError')throw e;throw Object.assign(new Error('Không kết nối được dịch vụ AI — kiểm tra mạng.'),{code:'network'})}
   if(!r.ok){let m='';try{m=(await r.json()).error.message}catch(e){}throw Object.assign(new Error(r.status===401?'Khoá API không đúng — kiểm tra lại trong Cài đặt.':r.status===429?'Vượt giới hạn sử dụng, thử lại sau ít phút.':r.status===529?'Dịch vụ AI đang quá tải, thử lại sau.':'Lỗi dịch vụ AI: '+(m||r.status)),{code:r.status===429||r.status===529?'rate_limited':'api'})}
   const rd=r.body.getReader(),dec=new TextDecoder();let buf='',text='',trunc=false;
   for(;;){const {value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith('data:'))continue;let ev;try{ev=JSON.parse(line.slice(5))}catch(e){continue}
     if(ev.type==='content_block_delta'&&ev.delta&&ev.delta.text){text+=ev.delta.text;opt.onText&&opt.onText({text,delta:ev.delta.text})}
     if(ev.type==='message_delta'&&ev.delta&&ev.delta.stop_reason==='max_tokens')trunc=true;
     if(ev.type==='error')throw Object.assign(new Error('Lỗi dịch vụ AI: '+(ev.error&&ev.error.message)),{code:'api'})}}
   return{text,truncated:trunc}};f.limits=async()=>({images:true});f.nguon='Claude';return f},
 dictation:()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR||/Electron/.test(navigator.userAgent))return null;const H={p:[],f:[],s:[]};let rec=null;const st=(state,reason)=>H.s.forEach(h=>h({state,reason}));
   return{start(){rec=new SR();rec.lang='vi-VN';rec.continuous=true;rec.interimResults=true;rec.onresult=e=>{let part='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)H.f.forEach(h=>h({text:t.trim()}));else part+=t}if(part)H.p.forEach(h=>h({text:part}))};rec.onend=()=>st('idle','stopped');rec.onerror=ev=>st('idle',ev.error);rec.start();st('listening');return Promise.resolve()},
     stop(){if(rec)rec.stop();return Promise.resolve()},onPartial(h){H.p.push(h)},onFinal(h){H.f.push(h)},onState(h){H.s.push(h)}}},
 tts:()=>window.speechSynthesis?{speak:t=>new Promise(ok=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='vi-VN';u.onend=ok;u.onerror=ok;speechSynthesis.speak(u)})}:null};
TC.cap=name=>{if(name==='sample'&&TC.standalone)return Promise.resolve(LOCAL.sample());return caps[name]||=(async()=>{let v=null;try{if(window.claude&&window.claude.use)v=await window.claude.use(name)}catch(e){}if(!v&&TC.standalone&&LOCAL[name])v=LOCAL[name]();return v})()};

TC.save=async(name,data,btn)=>{
  const dl=await TC.cap('downloads');
  const set=t=>{if(btn)btn.textContent=t};
  if(!dl){set('Không tải được ở đây');return false}
  try{await dl.save({filename:name,data});set('Đã lưu ✓');return true}
  catch(e){const c=e&&e.code;set(c==='declined'?'Đã huỷ':c==='rate_limited'?'Thử lại sau giây lát':c==='host_unavailable'?'Mở trên máy tính để tải':c==='rejected_extension'?'Định dạng không được phép':'Không lưu được');return false}
};
TC.copy=async(text,btn)=>{const o=btn&&btn.textContent;try{await navigator.clipboard.writeText(text);if(btn)btn.textContent='Đã chép ✓'}catch(e){if(btn)btn.textContent='Hãy bôi đen để chép'}if(btn)setTimeout(()=>btn.textContent=o,1800)};

/* ---------- AI ---------- */
TC.ai=async(input,opt={})=>{const s=await TC.cap('sample');if(!s)throw Object.assign(new Error(TC.standalone?(TC.aiChuaCo||'Chưa có khoá AI: vào Cài đặt để nhập khoá.'):'Trợ lý AI chưa sẵn sàng.'),{code:'unavailable'});return s(input,opt)};
TC.aiJson=async(prompt,opt={})=>{const s=await TC.cap('sample');if(!s)throw new Error(TC.standalone?(TC.aiChuaCo||'Chưa có khoá AI: vào Cài đặt để nhập khoá.'):'Trợ lý AI chưa sẵn sàng.');
  const r=await s(prompt+'\n\nChỉ trả về JSON hợp lệ, không giải thích, không bọc trong ```.',opt);let t=r.text.trim().replace(/^```(json)?/i,'').replace(/```$/,'').trim();
  const a=t.search(/[\[{]/);if(a>0)t=t.slice(a);const b=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));if(b>0)t=t.slice(0,b+1);return JSON.parse(t)};
TC.aiErr=e=>e&&e.code==='not_granted'?'Chưa được cấp quyền dùng trợ lý AI.':e&&e.code==='rate_limited'?(e.message||'Trợ lý đang quá tải, thử lại sau ít phút.'):e&&e.name==='AbortError'?'Đã dừng.':(e&&e.message)||'Có lỗi khi gọi trợ lý.';

/* ---------- lưu trữ cá nhân (db, dự phòng localStorage) ---------- */
let dbP=null;
const dbReady=()=>dbP||=(async()=>{const db=await TC.cap('db'),u=await TC.cap('user');if(!db||!u)return null;try{const id=await u.id();if(!id)return null;return{db,base:'data/users/'+id+'/'}}catch(e){return null}})();
const lsGet=k=>{try{return JSON.parse(localStorage.getItem('tanchi-'+k)||'[]')}catch(e){return[]}};
const lsSet=(k,v)=>{try{localStorage.setItem('tanchi-'+k,JSON.stringify(v))}catch(e){}};
TC.store={
  async mode(){return (await dbReady())?'db':'local'},
  async list(coll){const d=await dbReady();if(d){try{const snap=await d.db.collection(d.base+coll).get();const arr=(snap.docs||snap).map(x=>{const v=x.data?x.data():x;return{...v,id:x.id||v.id}});return arr}catch(e){console.warn(e)}}return lsGet(coll)},
  async put(coll,obj){if(!obj.id)obj.id=TC.uid();obj.upd=Date.now();const d=await dbReady();if(d){try{await d.db.collection(d.base+coll).doc(obj.id).set(obj);return obj}catch(e){console.warn(e)}}
    const a=lsGet(coll);const i=a.findIndex(x=>x.id===obj.id);if(i>=0)a[i]=obj;else a.push(obj);lsSet(coll,a);return obj},
  async del(coll,id){const d=await dbReady();if(d){try{await d.db.collection(d.base+coll).doc(id).delete();return}catch(e){console.warn(e)}}lsSet(coll,lsGet(coll).filter(x=>x.id!==id))}
};

/* ---------- giao diện công cụ ---------- */
TC.fileBox=(parent,o={})=>{
  const box=TC.el(`<div class="fbox"><div class="drop" tabindex="0" role="button"><b>${esc(o.label||'Chọn hoặc kéo thả file vào đây')}</b><p>${esc(o.hint||'')}</p></div><input type="file" hidden><ul class="list files"></ul></div>`);
  const inp=$('input',box),drop=$('.drop',box),ul=$('ul',box);
  inp.accept=o.accept||'';inp.multiple=!!o.multi;if(o.capture)inp.setAttribute('capture','environment');
  let files=[];
  const render=()=>{ul.innerHTML=files.map((f,i)=>`<li><span class="n"><span class="fn"></span><br><small>${TC.kb(f.size)}${f.info?' · '+esc(f.info):''}</small></span><span class="mv">${o.multi?`<button type="button" data-a="u" data-i="${i}" aria-label="Lên">↑</button><button type="button" data-a="d" data-i="${i}" aria-label="Xuống">↓</button>`:''}<button type="button" data-a="x" data-i="${i}" aria-label="Bỏ">✕</button></span></li>`).join('');
    $$('.fn',ul).forEach((s,i)=>s.textContent=files[i].name);o.onChange&&o.onChange(files)};
  const add=async list=>{let arr=[...list];if(!o.multi){files=[];arr=arr.slice(0,1)}
    for(const f of arr){const it={name:f.name,size:f.size,file:f,type:f.type};
      if(o.pdfInfo&&/pdf$/i.test(f.name)){try{const d=await TC.loadPdf(f);it.pages=d.getPageCount();it.info=it.pages+' trang'}catch(e){it.info='không đọc được';it.bad=1}}
      files.push(it)}render()};
  drop.onclick=()=>inp.click();drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}};
  inp.onchange=()=>{add(inp.files);inp.value=''};
  ['dragover','dragenter'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('over')}));
  ['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('over')}));
  drop.addEventListener('drop',e=>add(e.dataTransfer.files));
  ul.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;
    if(b.dataset.a==='x')files.splice(i,1);else{const j=b.dataset.a==='u'?i-1:i+1;if(j<0||j>=files.length)return;[files[i],files[j]]=[files[j],files[i]]}render()};
  parent.append(box);
  return{get files(){return files.filter(f=>!f.bad)},all:()=>files,add,clear(){files=[];render()},el:box};
};
TC.out=(parent)=>{
  const box=TC.el('<div class="res"></div>');parent.append(box);
  const made=[];
  const api={el:box,
    clear(){box.innerHTML='';made.length=0},
    file(name,data,meta=''){const blob=data instanceof Blob?data:new Blob([data]);made.push({name,blob});
      const it=TC.el(`<div class="it"><span><b></b><br><small class="note"></small></span><span class="row"></span></div>`);
      $('b',it).textContent=name;$('small',it).textContent=(meta?meta+' · ':'')+TC.kb(blob.size);
      const b=TC.el('<button class="btn gold" type="button">Tải về</button>');b.onclick=()=>TC.save(name,blob,b);$('.row',it).append(b);if(TC.standalone&&/\.(pdf|png|jpe?g|webp|html|txt)$/i.test(name)){const o=TC.el('<button class="btn alt" type="button">Mở / In</button>');o.onclick=()=>{const u=URL.createObjectURL(new Blob([blob],{type:/pdf$/i.test(name)?'application/pdf':/html$/i.test(name)?'text/html':/txt$/i.test(name)?'text/plain;charset=utf-8':'image/'+name.split('.').pop().replace('jpg','jpeg')}));window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),120000)};$('.row',it).append(o)}
      box.append(it);TC.hist.add(name,api.tool||'',blob.size);
      if(made.length===3){const z=TC.el('<button class="btn alt" type="button">Tải tất cả (.zip)</button>');z.onclick=async()=>{await TC.lib('zip');const zip=new JSZip();const seen={};for(const m of made){let n=m.name;if(seen[n])n=TC.base(n)+'-'+(++seen[n])+n.slice(TC.base(n).length);else seen[n]=1;zip.file(n,m.blob)}TC.save('tan-chi-ket-qua.zip',await zip.generateAsync({type:'blob'}),z)};box.prepend(z)}
      return it},
    text(t,cls='note'){const p=document.createElement('p');p.className=cls;p.textContent=t;box.append(p);return p},
    node(n){box.append(n);return n},
    err(m){const p=api.text('Lỗi: '+m,'note bad');return p},
    made};
  return api;
};
TC.busy=async(btn,fn,res)=>{const t=btn.textContent;btn.disabled=true;btn.textContent='Đang xử lý…';
  try{await fn()}catch(e){console.error(e);res?res.err(e.message||String(e)):alert(e.message)}finally{btn.disabled=false;btn.textContent=t}};
/* công cụ chuẩn: chọn file bên trái, tuỳ chọn + chạy bên phải */
TC.simple=(root,o)=>{
  root.innerHTML='';const g=TC.el('<div class="two"><div class="panel L"></div><div class="panel R"></div></div>');root.append(g);
  const L=$('.L',g),R=$('.R',g);
  const fb=o.noFile?null:TC.fileBox(L,{accept:o.accept,multi:o.multi,hint:o.hint,label:o.label,pdfInfo:/pdf/.test(o.accept||''),capture:o.capture,onChange:fs=>{run.disabled=fs.filter(f=>!f.bad).length<(o.min??1);o.onFiles&&o.onFiles(fs,R)}});
  if(o.left)L.append(TC.el(`<div>${o.left}</div>`));
  if(o.opts){const d=TC.el(`<div class="opts">${o.opts}</div>`);R.append(d)}
  const run=TC.el(`<button class="btn" type="button">${esc(o.btn||'Thực hiện')}</button>`);if(!o.noFile&&(o.min??1)>0)run.disabled=true;R.append(run);
  const res=TC.out(R);res.tool=o.name||'';
  const q=s=>$(s,R)||$(s,L);
  run.onclick=()=>TC.busy(run,async()=>{res.clear();await o.run(fb?fb.files:[],res,q,{L,R,fb})},res);
  o.init&&o.init(q,{L,R,fb,res,run});
  return{L,R,fb,res,run,q};
};
TC.field=(label,inner,cls='')=>`<label class="f ${cls}">${label}${inner}</label>`;

/* ---------- render trang PDF ---------- */
TC.renderPage=async(pdoc,i,scale=1.5,canvas)=>{const pg=await pdoc.getPage(i+1);const vp=pg.getViewport({scale});const c=canvas||document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;c._vp=pg.getViewport({scale:1});return c};
TC.canvasBlob=(c,type='image/jpeg',q=.85)=>new Promise(r=>c.toBlob(r,type,q));
TC.filter=(c,mode,thr=160)=>{if(!mode||mode==='none')return c;const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(let k=0;k<p.length;k+=4){const g=.299*p[k]+.587*p[k+1]+.114*p[k+2];
    if(mode==='gray'){p[k]=p[k+1]=p[k+2]=g}
    else if(mode==='bw'){const v=g>thr?255:0;p[k]=p[k+1]=p[k+2]=v}
    else if(mode==='invert'){p[k]=255-p[k];p[k+1]=255-p[k+1];p[k+2]=255-p[k+2]}
    else if(mode==='enhance'){for(let j=0;j<3;j++){let v=(p[k+j]-128)*1.35+128+18;p[k+j]=v<0?0:v>255?255:v}}
    else if(mode==='doc'){let v=(g-40)*1.6;v=v>235?255:v<0?0:v;p[k]=p[k+1]=p[k+2]=v}}
  x.putImageData(d,0,0);return c};
/* dựng lại PDF bằng ảnh (nén, thang xám, đảo màu, raster) */
TC.rasterize=async(file,o={},prog)=>{
  const pj=await TC.openPdf(file);const out=await PDFLib.PDFDocument.create();const n=pj.numPages;const only=o.pages?new Set(o.pages):null;
  const src=only?await TC.loadPdf(file):null;
  for(let i=0;i<n;i++){prog&&prog(i+1,n);
    if(only&&!only.has(i)){const [p]=await out.copyPages(src,[i]);out.addPage(p);continue}
    const pg=await pj.getPage(i+1);const v1=pg.getViewport({scale:1});const sc=(o.dpi||150)/72;
    const c=await TC.renderPage(pj,i,sc);if(o.draw)o.draw(c,i,sc);TC.filter(c,o.mode);
    const blob=await TC.canvasBlob(c,o.png?'image/png':'image/jpeg',o.q||.75);const b=await blob.arrayBuffer();
    const im=o.png?await out.embedPng(b):await out.embedJpg(b);const p=out.addPage([v1.width,v1.height]);p.drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});c.width=c.height=0}
  return out};
TC.pdfText=async(file,max=500)=>{const pj=await TC.openPdf(file);const pages=[];
  for(let i=1;i<=Math.min(pj.numPages,max);i++){const pg=await pj.getPage(i);const tc=await pg.getTextContent();pages.push(TC.itemsToText(tc.items))}return pages};
TC.itemsToText=items=>{let s='',lastY=null;for(const it of items){const y=it.transform?Math.round(it.transform[5]):0;if(lastY!==null&&Math.abs(y-lastY)>2&&!s.endsWith('\n'))s+='\n';s+=it.str;if(it.hasEOL)s+='\n';lastY=y}return s.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()};
/* lấy chữ từ mọi loại file văn bản */
TC.fileText=async(f)=>{const n=f.name.toLowerCase();
  if(n.endsWith('.pdf'))return(await TC.pdfText(f.file||f,200)).map((t,i)=>`[Trang ${i+1}]\n${t}`).join('\n\n');
  if(n.endsWith('.docx')){await TC.lib('mammoth');return(await mammoth.extractRawText({arrayBuffer:await(f.file||f).arrayBuffer()})).value}
  if(/\.(xlsx|xls|ods|csv)$/.test(n)){await TC.lib('xlsx');const wb=XLSX.read(await(f.file||f).arrayBuffer());return wb.SheetNames.map(s=>`[${s}]\n`+XLSX.utils.sheet_to_csv(wb.Sheets[s])).join('\n\n')}
  if(/\.(html?|xhtml)$/.test(n)){const d=new DOMParser().parseFromString(await(f.file||f).text(),'text/html');return d.body.innerText||d.body.textContent}
  return (f.file||f).text()};

/* ---------- ảnh ---------- */
TC.loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Không đọc được ảnh'));i.src=typeof src==='string'?src:URL.createObjectURL(src)});
TC.imgCanvas=async(file,maxDim=0)=>{let blob=file.file||file;
  if(/hei[cf]$/i.test(file.name||'')||/heic|heif/.test(blob.type)){await TC.lib('heic');blob=await heic2any({blob,toType:'image/jpeg',quality:.92})}
  const im=await TC.loadImg(blob);let w=im.naturalWidth,h=im.naturalHeight;if(maxDim&&Math.max(w,h)>maxDim){const s=maxDim/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s)}
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(im.src);return c};
TC.embedCanvas=async(doc,c,png=false,q=.88)=>{const b=await(await TC.canvasBlob(c,png?'image/png':'image/jpeg',q)).arrayBuffer();return png?doc.embedPng(b):doc.embedJpg(b)};

/* ---------- dàn trang chữ (PDF có chữ thật, tiếng Việt) ---------- */
/* block: {t:'p',runs|text,size,align,indent,before,after,lh,b,i} {t:'cols',cols:[{w,blocks}]} {t:'table',rows,head,widths,size} {t:'img',bytes,png,w,align} {t:'hr',w,align} {t:'pb'} */
const NB=s=>String(s??'').normalize('NFC');
const runsOf=b=>b.runs?b.runs.map(r=>({...r,text:NB(r.text)})):[{text:NB(b.text),b:b.b,i:b.i}];
function breakLines(runs,maxW,size,F){
  const lines=[];let cur=[],w=0;
  const fontOf=r=>r.b?F.b:r.i?F.i:F.r;
  const push=(last)=>{while(cur.length&&cur[cur.length-1].sp){w-=cur.pop().w}lines.push({items:cur,w,last});cur=[];w=0};
  for(const r of runs){const f=fontOf(r);const parts=r.text.split(/(\n|[ \t]+)/);
    for(const p of parts){if(!p)continue;if(p==='\n'){push(true);continue}
      const sp=/^[ \t]+$/.test(p);const t=sp?' ':p;let tw=f.widthOfTextAtSize(t,size);
      if(sp){if(!cur.length)continue;cur.push({t,f,w:tw,sp:1,u:r.u});w+=tw;continue}
      if(w+tw>maxW&&cur.length){push(false)}
      if(tw>maxW){let chunk='';for(const ch of t){const cw=f.widthOfTextAtSize(chunk+ch,size);if(cw>maxW&&chunk){cur.push({t:chunk,f,w:f.widthOfTextAtSize(chunk,size),u:r.u});w+=cur[cur.length-1].w;push(false);chunk=ch}else chunk+=ch}
        if(chunk){const cw=f.widthOfTextAtSize(chunk,size);cur.push({t:chunk,f,w:cw,u:r.u});w+=cw}continue}
      cur.push({t,f,w:tw,u:r.u});w+=tw}}
  push(true);return lines}
TC.layout=async(blocks,o={})=>{
  const {PDFDocument,rgb}=PDFLib;const doc=o.doc||await PDFDocument.create();const F=o.F||await TC.fonts(doc);
  const size=o.size||TC.PAPER.A4;const M=Object.assign({t:TC.mm(20),b:TC.mm(20),l:TC.mm(30),r:TC.mm(15)},o.margin||{});
  const PW=size[0],PH=size[1];let page,y;
  const newPage=()=>{page=doc.addPage([PW,PH]);y=PH-M.t};newPage();
  const ink=rgb(0,0,0);
  const drawPara=(b,x0,width,dry)=>{const sz=b.size||o.fs||13,lh=sz*(b.lh||1.3),ind=b.indent||0;
    const lines=breakLines(runsOf(b),width-ind,sz,F);let h=(b.before||0);
    if(dry)return h+lines.length*lh+(b.after??sz*.4);
    y-=b.before||0;
    lines.forEach((ln,li)=>{if(!dry&&y-lh<M.b&&!b.keep){newPage()}
      const avail=width-(li===0?ind:0);let x=x0+(li===0?ind:0),gap=0;
      const al=b.align||'left';
      if(al==='center')x+=(avail-ln.w)/2;else if(al==='right')x+=avail-ln.w;
      else if(al==='justify'&&!ln.last){const sps=ln.items.filter(i=>i.sp).length;if(sps)gap=(avail-ln.w)/sps}
      y-=lh;const base=y+(lh-sz)*.5+sz*.22;
      for(const it of ln.items){if(!it.sp){page.drawText(it.t,{x,y:base,size:sz,font:it.f,color:b.color||ink});if(it.u)page.drawLine({start:{x,y:base-1.5},end:{x:x+it.w,y:base-1.5},thickness:.6,color:ink})}
        else if(it.u){page.drawLine({start:{x,y:base-1.5},end:{x:x+it.w+gap,y:base-1.5},thickness:.6,color:ink})}
        x+=it.w+(it.sp?gap:0)}});
    y-=b.after??sz*.4};
  const blockH=(b,width)=>{if(b.t==='p'||!b.t)return drawPara(b,0,width,true);if(b.t==='hr')return 6;if(b.t==='cols')return Math.max(...b.cols.map(c=>c.blocks.reduce((s,x)=>s+blockH(x,width*c.w),0)));if(b.t==='img')return b._h||0;return 0};
  const drawBlock=(b,x0,width)=>{
    if(!b.t||b.t==='p')return drawPara(b,x0,width);
    if(b.t==='pb'){newPage();return}
    if(b.t==='hr'){const w=b.fit?Math.min(width,(b.fit.b?F.b:F.r).widthOfTextAtSize(NB(b.fit.text),b.fit.size)):width*(b.w||1);let x=x0;if((b.align||'center')==='center')x+=(width-w)/2;y-=b.before||1;page.drawLine({start:{x,y},end:{x:x+w,y},thickness:b.th||.7,color:ink});y-=b.after??5;return}
    if(b.t==='cols'){const need=blockH(b,width);if(y-need<M.b)newPage();const y0=y;let minY=y;const p0=page;let x=x0;
      for(const c of b.cols){y=y0;page=p0;const cw=width*c.w;for(const bb of c.blocks)drawBlock(bb,x,cw);minY=Math.min(minY,y);x+=cw}y=minY-(b.after||0);return}
    if(b.t==='img'){const im=b.im;let w=Math.min(b.w||im.width,width),h=w*im.height/im.width;if(h>PH-M.t-M.b){h=PH-M.t-M.b;w=h*im.width/im.height}
      if(y-h<M.b)newPage();let x=x0;if(b.align==='center')x+=(width-w)/2;else if(b.align==='right')x+=width-w;y-=h;page.drawImage(im,{x,y,width:w,height:h});y-=b.after??6;return}
    if(b.t==='table'){const rows=b.rows||[];if(!rows.length)return;const nc=Math.max(...rows.map(r=>r.length));const sz=b.size||Math.max(7,(o.fs||13)-2);
      let ws=b.widths;if(!ws){const len=Array(nc).fill(1);rows.slice(0,60).forEach(r=>r.forEach((c,i)=>len[i]=Math.max(len[i],Math.min(40,String(c??'').length))));const t=len.reduce((a,c)=>a+Math.sqrt(c),0);ws=len.map(c=>Math.sqrt(c)/t)}
      const pad=3,lh=sz*1.25;
      const rowH=r=>Math.max(...Array.from({length:nc},(_,i)=>breakLines([{text:NB(r[i]??''),b:r._b}],width*ws[i]-2*pad,sz,F).length))*lh+2*pad;
      const drawRow=(r,bold,fill)=>{const h=rowH(r);if(y-h<M.b){newPage();if(b.head&&rows[0]!==r)drawRow(rows[0],true,true)}
        let x=x0;for(let i=0;i<nc;i++){const cw=width*ws[i];if(fill)page.drawRectangle({x,y:y-h,width:cw,height:h,color:rgb(.93,.93,.93)});
          page.drawRectangle({x,y:y-h,width:cw,height:h,borderColor:ink,borderWidth:.5});
          const lines=breakLines([{text:NB(r[i]??''),b:bold||r._b}],cw-2*pad,sz,F);let yy=y-pad;
          const num=/^[\d.,\-\s%]+$/.test(String(r[i]??''))&&!bold;
          for(const ln of lines){yy-=lh;let xx=x+pad;if(num)xx=x+cw-pad-ln.w;else if(bold||b.center)xx=x+(cw-ln.w)/2;for(const it of ln.items){if(!it.sp)page.drawText(it.t,{x:xx,y:yy+lh*.25,size:sz,font:it.f,color:ink});xx+=it.w}}
          x+=cw}y-=h};
      rows.forEach((r,ri)=>drawRow(r,b.head&&ri===0,b.head&&ri===0));y-=b.after??8;return}
  };
  for(const b of blocks){if(b.t==='img'&&!b.im){b.im=b.png?await doc.embedPng(b.bytes):await doc.embedJpg(b.bytes)}drawBlock(b,M.l,PW-M.l-M.r)}
  if(o.pageNum){const ps=doc.getPages();ps.forEach((p,i)=>{if(i===0&&o.pageNum==='skip1')return;const s=String(i+1),w=F.r.widthOfTextAtSize(s,12);p.drawText(s,{x:(PW-w)/2,y:PH-TC.mm(12),size:12,font:F.r})})}
  return doc};
TC.blocksPdf=async(blocks,o={})=>{const d=await TC.layout(blocks,o);if(o.title)d.setTitle(o.title);d.setCreator(TC.C.appName);return new Blob([await d.save()],{type:'application/pdf'})};

/* ---------- HTML → khối ---------- */
TC.htmlBlocks=async(html,o={})=>{
  const doc=typeof html==='string'?new DOMParser().parseFromString(html,'text/html'):html;
  doc.querySelectorAll('script,style,noscript,iframe,object,embed,head').forEach(e=>e.remove());
  const out=[];const fs=o.fs||13;
  const inl=(node,st={},acc=[])=>{for(const c of node.childNodes){if(c.nodeType===3){const t=c.textContent.replace(/\s+/g,' ');if(t)acc.push({text:t,...st})}
    else if(c.nodeType===1){const tg=c.tagName;if(tg==='BR'){acc.push({text:'\n',...st});continue}if(tg==='IMG'||tg==='TABLE')continue;
      const s2={...st};if(/^(B|STRONG|TH)$/.test(tg))s2.b=1;if(/^(I|EM)$/.test(tg))s2.i=1;if(tg==='U')s2.u=1;inl(c,s2,acc)}}return acc};
  const trim=runs=>{if(runs.length){runs[0].text=runs[0].text.replace(/^\s+/,'');const l=runs[runs.length-1];l.text=l.text.replace(/\s+$/,'')}return runs.filter(r=>r.text)};
  const imgs=[];
  const walk=(node,ctx={})=>{for(const c of node.children){const tg=c.tagName;
    if(/^H[1-6]$/.test(tg)){const lv=+tg[1];out.push({runs:trim(inl(c,{b:1})),size:fs+Math.max(0,(4-lv))*2+(lv<=2?2:0),before:fs*.6,after:fs*.3,align:c.style&&c.style.textAlign==='center'?'center':'left'})}
    else if(tg==='P'||(tg==='DIV'&&![...c.children].some(x=>/^(P|DIV|TABLE|UL|OL|H\d)$/.test(x.tagName)))){const r=trim(inl(c));const al=(c.getAttribute('align')||c.style.textAlign||'').toLowerCase();if(r.length)out.push({runs:r,align:/center|right|justify/.test(al)?al:(o.justify?'justify':'left'),indent:ctx.ind||0});c.querySelectorAll('img').forEach(i=>imgs.push(out.push({t:'img',src:i.getAttribute('src'),align:'center'})-1))}
    else if(tg==='UL'||tg==='OL'){let k=+(c.getAttribute('start')||1);for(const li of c.children){if(li.tagName!=='LI')continue;const r=trim(inl(li));r.unshift({text:(tg==='OL'?(k++)+'. ':'• ')});out.push({runs:r,indent:0,size:fs,after:fs*.2});const sub=li.querySelector('ul,ol');if(sub)walk({children:[sub]},{ind:20})}}
    else if(tg==='TABLE'){const rows=[...c.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>td.innerText!==undefined&&td.innerText!==''?td.innerText.trim():td.textContent.replace(/\s+/g,' ').trim()));if(rows.length)out.push({t:'table',rows,head:!!c.querySelector('th')})}
    else if(tg==='HR'){out.push({t:'hr',w:1})}
    else if(tg==='IMG'){imgs.push(out.push({t:'img',src:c.getAttribute('src'),align:'center'})-1)}
    else if(tg==='PRE'){out.push({text:c.textContent,size:fs-2})}
    else if(tg==='BLOCKQUOTE'){out.push({runs:trim(inl(c,{i:1})),indent:0})}
    else if(c.children.length)walk(c,ctx);else{const r=trim(inl(c));if(r.length)out.push({runs:r})}}};
  walk(doc.body);
  for(const i of imgs){const b=out[i];try{if(!b.src||!/^(data:|blob:)/.test(b.src)&&!o.resolve)throw 0;const src=o.resolve&&!/^(data:|blob:)/.test(b.src)?await o.resolve(b.src):b.src;if(!src)throw 0;
    const im=await TC.loadImg(src);const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);
    b.bytes=await(await TC.canvasBlob(c,'image/jpeg',.85)).arrayBuffer();b.w=Math.min(im.naturalWidth*.75,450)}catch(e){b.skip=1}}
  return out.filter(b=>!b.skip)};
/* Markdown đơn giản → HTML */
TC.md=src=>{const e=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g,'$1<i>$2</i>').replace(/`(.+?)`/g,'<code>$1</code>');
  const L=String(src).replace(/\r/g,'').split('\n');let h='',i=0;
  while(i<L.length){const l=L[i];
    if(/^#{1,6}\s/.test(l)){const n=l.match(/^#+/)[0].length;h+=`<h${n}>${e(l.slice(n).trim())}</h${n}>`;i++}
    else if(/^\s*[-*+]\s/.test(l)){h+='<ul>';while(i<L.length&&/^\s*[-*+]\s/.test(L[i]))h+=`<li>${e(L[i++].replace(/^\s*[-*+]\s/,''))}</li>`;h+='</ul>'}
    else if(/^\s*\d+[.)]\s/.test(l)){h+='<ol>';while(i<L.length&&/^\s*\d+[.)]\s/.test(L[i]))h+=`<li>${e(L[i++].replace(/^\s*\d+[.)]\s/,''))}</li>`;h+='</ol>'}
    else if(/^\|/.test(l)){const rows=[];while(i<L.length&&/^\|/.test(L[i])){if(!/^\|[\s:|-]+\|?\s*$/.test(L[i]))rows.push(L[i].replace(/^\||\|\s*$/g,'').split('|').map(x=>x.trim()));i++}
      h+='<table>'+rows.map((r,k)=>'<tr>'+r.map(c=>k?`<td>${e(c)}</td>`:`<th>${e(c)}</th>`).join('')+'</tr>').join('')+'</table>'}
    else if(/^```/.test(l)){i++;let c='';while(i<L.length&&!/^```/.test(L[i]))c+=L[i++]+'\n';i++;h+=`<pre>${esc(c)}</pre>`}
    else if(/^(-{3,}|\*{3,})\s*$/.test(l)){h+='<hr>';i++}
    else if(/^>\s?/.test(l)){h+=`<blockquote>${e(l.replace(/^>\s?/,''))}</blockquote>`;i++}
    else if(!l.trim()){i++}
    else{let p=l;i++;while(i<L.length&&L[i].trim()&&!/^(#|\s*[-*+]\s|\s*\d+[.)]\s|\||```|>)/.test(L[i]))p+='\n'+L[i++];h+=`<p>${e(p).replace(/\n/g,'<br>')}</p>`}}
  return h};
/* văn bản thuần → khối */
TC.textBlocks=(t,o={})=>String(t).replace(/\r/g,'').split(/\n/).map(l=>({text:l||' ',align:o.justify&&l.length>60?'justify':'left',after:2,indent:o.indent&&l.trim()?o.indent:0}));

/* ---------- ghi file Word (.docx) ---------- */
const xe=s=>String(s??'').normalize('NFC').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
TC.docx=async(blocks,o={})=>{await TC.lib('zip');const zip=new JSZip();const media=[];const fs=o.fs||13;
  const W=o.landscape?16838:11906,H=o.landscape?11906:16838;const mg=Object.assign({t:20,b:20,l:30,r:15},o.margin||{});const tw=mm=>Math.round(mm*56.7);
  const textW=W-tw(mg.l)-tw(mg.r);
  const run=(r,sz)=>{const parts=String(r.text??'').split('\n');return parts.map((p,k)=>`<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${r.b?'<w:b/>':''}${r.i?'<w:i/>':''}${r.u?'<w:u w:val="single"/>':''}<w:sz w:val="${Math.round(sz*2)}"/><w:szCs w:val="${Math.round(sz*2)}"/></w:rPr>${k?'<w:br/>':''}<w:t xml:space="preserve">${xe(p)}</w:t></w:r>`).join('')};
  const para=(b,cw)=>{const sz=b.size||fs;const jc={center:'center',right:'right',justify:'both',left:'left'}[b.align||'left'];
    return `<w:p><w:pPr><w:spacing w:before="${Math.round((b.before||0)*20)}" w:after="${Math.round((b.after??sz*.4)*20)}" w:line="${Math.round(240*(b.lh||1.15))}" w:lineRule="auto"/>${b.indent?`<w:ind w:firstLine="${Math.round(b.indent*20)}"/>`:''}<w:jc w:val="${jc}"/></w:pPr>${runsOf(b).map(r=>run(r,sz)).join('')}</w:p>`};
  const hr=(b,cw)=>{const w=b.fit?Math.min(cw,String(b.fit.text).length*b.fit.size*(b.fit.b?11.8:11)):cw*(b.w||1);const side=Math.max(0,Math.round((cw-w)/2));return `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="0" w:after="${Math.round((b.after??4)*20)}" w:line="120" w:lineRule="exact"/><w:ind w:left="${side}" w:right="${side}"/></w:pPr></w:p>`};
  const img=async(b,cw)=>{const id='rIdImg'+(media.length+1);const ext=b.png?'png':'jpeg';media.push({id,name:`image${media.length+1}.${ext}`,bytes:b.bytes,ext});
    let wpt=b.w||300,hpt=b.h||(b.ratio?wpt*b.ratio:wpt*.75);if(wpt*20>cw){const s=cw/20/wpt;wpt*=s;hpt*=s}const cx=Math.round(wpt*12700),cy=Math.round(hpt*12700);const n=media.length;
    return `<w:p><w:pPr><w:jc w:val="${b.align==='left'?'left':b.align==='right'?'right':'center'}"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Hinh ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="Hinh ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`};
  const blk=async(b,cw)=>{if(!b.t||b.t==='p')return para(b,cw);if(b.t==='hr')return hr(b,cw);if(b.t==='pb')return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';if(b.t==='img'){if(b.im&&!b.w){b.w=b.im.width;b.h=b.im.height}return img(b,cw)}
    if(b.t==='cols'){const ws=b.cols.map(c=>Math.round(cw*c.w));let x=`<w:tbl><w:tblPr><w:tblW w:w="${cw}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid><w:tr>`;
      for(let i=0;i<b.cols.length;i++){let inner='';for(const bb of b.cols[i].blocks)inner+=await blk(bb,ws[i]);x+=`<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/></w:tcPr>${inner||'<w:p/>'}</w:tc>`}return x+'</w:tr></w:tbl><w:p><w:pPr><w:spacing w:after="0" w:line="120" w:lineRule="exact"/></w:pPr></w:p>'}
    if(b.t==='table'){const rows=b.rows||[];const nc=Math.max(1,...rows.map(r=>r.length));const ws=(b.widths||Array(nc).fill(1/nc)).map(w=>Math.round(cw*w));const sz=b.size||fs-1;
      const bd='<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>`<w:${s} w:val="single" w:sz="4" w:color="000000"/>`).join('')+'</w:tblBorders>';
      return `<w:tbl><w:tblPr><w:tblW w:w="${cw}" w:type="dxa"/><w:tblLayout w:type="fixed"/>${bd}</w:tblPr><w:tblGrid>${ws.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`+rows.map((r,ri)=>`<w:tr>${ri===0&&b.head?'<w:trPr><w:tblHeader/></w:trPr>':''}`+Array.from({length:nc},(_,i)=>{const v=r[i]??'';const num=/^[\d.,\-\s%]+$/.test(String(v))&&!(ri===0&&b.head);return `<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/>${ri===0&&b.head?'<w:shd w:val="clear" w:color="auto" w:fill="EDEDED"/>':''}</w:tcPr>${para({text:String(v),b:(ri===0&&b.head)||r._b,size:sz,after:0,align:ri===0&&b.head?'center':num?'right':'left'},ws[i])}</w:tc>`}).join('')+'</w:tr>').join('')+'</w:tbl><w:p/>'}
    return ''};
  let body='';for(const b of blocks)body+=await blk(b,textW);
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="${W}" w:h="${H}"${o.landscape?' w:orient="landscape"':''}/><w:pgMar w:top="${tw(mg.t)}" w:right="${tw(mg.r)}" w:bottom="${tw(mg.b)}" w:left="${tw(mg.l)}" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  zip.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`);
  zip.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  zip.file('docProps/core.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(o.title||'')}</dc:title><dc:creator>${xe(TC.C.unitShort)}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0,19)}Z</dcterms:created></cp:coreProperties>`);
  zip.file('word/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:eastAsia="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="${fs*2}"/><w:szCs w:val="${fs*2}"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`);
  zip.file('word/_rels/document.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdSt" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${media.map(m=>`<Relationship Id="${m.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join('')}</Relationships>`);
  media.forEach(m=>zip.file('word/media/'+m.name,m.bytes));
  zip.file('word/document.xml',doc);
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})};

/* ---------- Excel ---------- */
TC.xlsxBlob=async(sheets)=>{await TC.lib('xlsx');const wb=XLSX.utils.book_new();for(const s of sheets){const ws=s.ws||XLSX.utils.aoa_to_sheet(s.rows);if(s.cols)ws['!cols']=s.cols.map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,ws,String(s.name||'Sheet').slice(0,31).replace(/[\\/?*\[\]:]/g,'-'))}
  return new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})};

/* ---------- so sánh chữ (diff theo từ) ---------- */
TC.diff=(a,b)=>{const A=a.split(/(\s+)/).filter(x=>x!==''),B=b.split(/(\s+)/).filter(x=>x!=='');
  const n=A.length,m=B.length,max=n+m;const v={1:0},trace=[];
  outer:for(let d=0;d<=max;d++){trace.push({...v});for(let k=-d;k<=d;k+=2){let x=(k===-d||(k!==d&&v[k-1]<v[k+1]))?v[k+1]:v[k-1]+1;let y=x-k;while(x<n&&y<m&&A[x]===B[y]){x++;y++}v[k]=x;if(x>=n&&y>=m)break outer}if(d>4000)return[{op:'-',t:a},{op:'+',t:b}]}
  const ops=[];let x=n,y=m;for(let d=trace.length-1;d>=0;d--){const vv=trace[d];const k=x-y;const pk=(k===-d||(k!==d&&vv[k-1]<vv[k+1]))?k+1:k-1;const px=vv[pk],py=px-pk;
    while(x>px&&y>py){ops.push({op:'=',t:A[--x]});y--}if(d>0){if(x===px)ops.push({op:'+',t:B[--y]});else ops.push({op:'-',t:A[--x]})}x=px;y=py}
  ops.reverse();const out=[];for(const o of ops){const l=out[out.length-1];if(l&&l.op===o.op)l.t+=o.t;else out.push({...o})}return out};
TC.diffHtml=ops=>ops.map(o=>o.op==='='?esc(o.t):o.op==='+'?`<ins>${esc(o.t)}</ins>`:`<del>${esc(o.t)}</del>`).join('');

/* ---------- số thành chữ ---------- */
TC.words=(num,unit='')=>{let n=Math.floor(Math.abs(+num||0));if(!n)return'Không'+(unit?' '+unit:'');
  const ch=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
  const three=(x,full)=>{const t=Math.floor(x/100),c=Math.floor(x%100/10),d=x%10;let s=[];
    if(full||t)s.push(ch[t]+' trăm');
    if(c===0){if(d&&(full||t))s.push('linh')}else if(c===1)s.push('mười');else s.push(ch[c]+' mươi');
    if(d){if(d===1&&c>1)s.push('mốt');else if(d===5&&c>0)s.push('lăm');else if(d===4&&c>1)s.push('tư');else s.push(ch[d])}return s.join(' ')};
  const units=['','nghìn','triệu','tỷ','nghìn tỷ','triệu tỷ','tỷ tỷ'];const groups=[];while(n>0){groups.push(n%1000);n=Math.floor(n/1000)}
  let parts=[];for(let i=groups.length-1;i>=0;i--){const g=groups[i];
    if(g){parts.push(three(g,i<groups.length-1)+(units[i]?' '+units[i]:''))}}
  let s=parts.join(' ').replace(/\s+/g,' ').trim();if(+num<0)s='âm '+s;s=s[0].toUpperCase()+s.slice(1);return s+(unit?' '+unit:'')};

/* ---------- vẽ chữ ký ---------- */
TC.pad=(parent,h=180)=>{const c=TC.el(`<canvas class="sigpad" height="${h}"></canvas>`);parent.append(c);const x=c.getContext('2d');let d=false,lx,ly,dirty=false;
  const fit=()=>{const w=c.clientWidth||400;if(c.width!==w){const tmp=dirty?c.toDataURL():null;c.width=w;c.height=h;x.lineWidth=2.4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0b2a8a';if(tmp)TC.loadImg(tmp).then(i=>x.drawImage(i,0,0))}};
  new ResizeObserver(fit).observe(c);
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  c.addEventListener('pointerdown',e=>{fit();d=true;[lx,ly]=pos(e);c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!d)return;const[px,py]=pos(e);x.beginPath();x.moveTo(lx,ly);x.lineTo(px,py);x.stroke();lx=px;ly=py;dirty=true});
  c.addEventListener('pointerup',()=>d=false);
  return{canvas:c,get dirty(){return dirty},clear(){x.clearRect(0,0,c.width,c.height);dirty=false},color(v){x.strokeStyle=v},
    png(){const b=TC.trimCanvas(c);return b}}};
TC.trimCanvas=(c)=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
  for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++){if(d[(y*c.width+xx)*4+3]>10){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<x0)return null;const o=document.createElement('canvas');o.width=x1-x0+8;o.height=y1-y0+8;o.getContext('2d').drawImage(c,x0-4,y0-4,o.width,o.height,0,0,o.width,o.height);return o};
/* tách nền trắng của ảnh chữ ký / con dấu */
TC.knockout=(c,thr=200,tint)=>{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(let k=0;k<p.length;k+=4){const r=p[k],g=p[k+1],b=p[k+2];const lum=.299*r+.587*g+.114*b;
    if(tint==='red'){const red=r-Math.max(g,b);if(red<40||lum>235){p[k+3]=0}else{p[k+3]=Math.min(255,red*2.2)}}
    else{if(lum>thr)p[k+3]=0;else p[k+3]=Math.min(255,(thr-lum)*3)}}
  x.putImageData(d,0,0);return TC.trimCanvas(c)||c};
TC.sigs={get(){try{return JSON.parse(localStorage.getItem('tanchi-sigs')||'[]')}catch(e){return[]}},set(a){try{localStorage.setItem('tanchi-sigs',JSON.stringify(a));return true}catch(e){return false}}};
TC.dataUrlBytes=async u=>(await(await fetch(u)).arrayBuffer());

/* ---------- mã QR ---------- */
TC.qrCanvas=async(text,px=8,margin=4,ecl='M')=>{await TC.lib('qr');const q=qrcode(0,ecl);q.addData(unescape(encodeURIComponent(text)));q.make();const n=q.getModuleCount();const c=document.createElement('canvas');c.width=c.height=(n+margin*2)*px;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+margin)*px,(r+margin)*px,px,px);return c};
})();
