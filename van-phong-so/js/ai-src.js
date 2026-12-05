/* Nguồn AI cho Tân Chi Số: Gemini (Google, có gói miễn phí), Groq (miễn phí, dự phòng), Claude (trả phí).
   Khoá riêng lưu trên máy; khoá dùng chung của xã do quản trị đặt, chỉ tài khoản đã duyệt đọc được. */
(function(){
'use strict';
const SRC={
  auto:{ten:'Tự động',mo:'Dùng nguồn có sẵn theo thứ tự: khoá riêng → khoá chung của xã'},
  gemini:{ten:'Gemini (Google) — miễn phí',mo:'Viết tiếng Việt tốt, đọc được ảnh. Gói miễn phí: Google được dùng nội dung để cải tiến sản phẩm — không gửi thông tin cá nhân, tài liệu mật.',link:'https://aistudio.google.com/apikey',dau:'AQ. / AIza'},
  groq:{ten:'Groq — miễn phí, dự phòng',mo:'Rất nhanh, không đọc ảnh, tiếng Việt khá. Dùng khi Gemini hết lượt.',link:'https://console.groq.com/keys',dau:'gsk_'},
  claude:{ten:'Claude (Anthropic) — trả phí',mo:'Viết văn bản hành chính tốt nhất; trả tiền theo lượng dùng; không dùng dữ liệu để huấn luyện.',link:'https://console.anthropic.com',dau:'sk-ant-'}};
TC.AISRC=SRC;
const err=(m,code)=>Object.assign(new Error(m),{code});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
const msgsOf=input=>(typeof input==='string'?[{role:'user',content:input}]:input).map(m=>({role:m.role,content:typeof m.content==='string'?m.content:Array.isArray(m.content)?m.content.map(x=>x.text||'').join('\n'):String(m.content)}));
async function sse(r,onLine,signal){const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
  for(;;){const {value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line.startsWith('data:'))continue;const d=line.slice(5).trim();if(d==='[DONE]')return;let ev;try{ev=JSON.parse(d)}catch(e){continue}onLine(ev)}}}
const net=async(url,o)=>{try{return await fetch(url,o)}catch(e){if(e.name==='AbortError')throw e;throw err('Không kết nối được dịch vụ AI — kiểm tra mạng'+(/groq/.test(url)?' (hoặc Groq không cho gọi từ trình duyệt trên máy này — hãy dùng Gemini).':'.'),'network')}};

/* ---------- Gemini ---------- */
const GM='https://generativelanguage.googleapis.com/v1beta/';
async function geminiModel(key,quick){
  const ck='vps-ai-gm';try{const c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&c.k===key.slice(-6)&&Date.now()-c.t<864e5)return quick?c.q:c.m}catch(e){}
  let L=[];try{const r=await fetch(GM+'models?pageSize=200&key='+encodeURIComponent(key));if(r.ok)L=(await r.json()).models||[]}catch(e){}
  const ok=L.filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace(/^models\//,'')).filter(n=>/^gemini-[\d.]+-flash(-lite)?(-latest)?$|^gemini-flash(-lite)?-latest$/.test(n));
  const ver=n=>{const m=/gemini-([\d.]+)/.exec(n);return m?parseFloat(m[1]):99};
  const pick=lite=>ok.filter(n=>/lite/.test(n)===lite).sort((a,b)=>ver(b)-ver(a))[0];
  const m=pick(false)||pick(true)||'gemini-flash-latest',q=pick(true)||m;
  try{localStorage.setItem(ck,JSON.stringify({k:key.slice(-6),t:Date.now(),m,q}))}catch(e){}
  return quick?q:m}
function gemini(key,label){const f=async(input,opt={})=>{
  const ms=msgsOf(input);const contents=ms.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  if(opt.images&&opt.images.length){const last=contents[contents.length-1];for(const b of opt.images)last.parts.unshift({inline_data:{mime_type:b.type||'image/jpeg',data:await b64(b)}})}
  /* Gói miễn phí: Flash-Lite ~500 lượt/ngày, Flash chỉ ~20 lượt/ngày → mặc định Flash-Lite; bật "Flash" trong Cài đặt thì hết lượt tự lùi về Flash-Lite */
  const lite=await geminiModel(key,true),full=await geminiModel(key,false);
  let model=(TC.C.gemFlash&&opt.modelTier!=='quick')?full:lite;
  const call=m=>net(GM+'models/'+m+':streamGenerateContent?alt=sse&key='+encodeURIComponent(key),{method:'POST',signal:opt.signal,headers:{'content-type':'application/json'},body:JSON.stringify({contents,generationConfig:{maxOutputTokens:8192}})});
  let r=await call(model);
  if(r.status===429&&model!==lite){model=lite;r=await call(model)}
  if(!r.ok){let m='';try{m=(await r.json()).error.message}catch(e){}
    if(r.status===429&&/limit:\s*0\b/.test(m))throw err('Khoá Gemini này chưa được cấp lượt miễn phí (limit: 0). Vào aistudio.google.com, tạo khoá trong một dự án (project) mới rồi dán lại; hoặc dùng Groq.','rate_limited');
    if(r.status===429)throw err(/per.?day|PerDay|RPD/i.test(m)?'Gemini đã hết lượt miễn phí của hôm nay (lượt mới có lại khoảng 15 giờ chiều, giờ Việt Nam) — tạm chọn nguồn Groq trong Cài đặt.':'Gemini đang giới hạn theo phút — chờ khoảng 1 phút rồi thử lại.','rate_limited');
    if(r.status===400&&/API key/i.test(m)||r.status===401||r.status===403)throw err('Khoá Gemini không dùng được ('+(m||r.status)+'). Hãy chép lại khoá cho đủ; nếu vẫn lỗi, vào aistudio.google.com/apikey tạo khoá mới rồi dán lại.','api');
    if(r.status===404){try{localStorage.removeItem('vps-ai-gm')}catch(e){}}
    throw err('Lỗi Gemini: '+(m||r.status),'api')}
  let text='',trunc=false;
  await sse(r,ev=>{if(ev.error)throw err('Lỗi Gemini: '+ev.error.message,'api');const c=(ev.candidates||[])[0];if(!c)return;const t=((c.content||{}).parts||[]).map(p=>p.thought?'':(p.text||'')).join('');if(t){text+=t;opt.onText&&opt.onText({text,delta:t})}if(c.finishReason==='MAX_TOKENS')trunc=true;if(c.finishReason==='SAFETY'&&!text)throw err('Gemini từ chối trả lời nội dung này (bộ lọc an toàn).','api')},opt.signal);
  return {text,truncated:trunc,model}};f.limits=async()=>({images:true});f.nguon=label;return f}

/* ---------- Groq (giao thức kiểu OpenAI) ---------- */
const GQ='https://api.groq.com/openai/v1/';
async function groqModel(key){const ck='vps-ai-gq';try{const c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<864e5)return c.m}catch(e){}
  let ids=[];try{const r=await fetch(GQ+'models',{headers:{authorization:'Bearer '+key}});if(r.ok)ids=((await r.json()).data||[]).map(m=>m.id)}catch(e){}
  const pref=['openai/gpt-oss-120b','qwen/qwen3.6-27b','openai/gpt-oss-20b'];const m=pref.find(p=>ids.includes(p))||ids.find(i=>!/whisper|guard|tts|safeguard|orpheus|compound/i.test(i))||'openai/gpt-oss-120b';
  try{localStorage.setItem(ck,JSON.stringify({t:Date.now(),m}))}catch(e){}return m}
function groq(key,label){const f=async(input,opt={})=>{
  if(opt.images&&opt.images.length)throw err('Nguồn Groq không đọc được ảnh — chọn Gemini trong Cài đặt → Trợ lý AI.','api');
  const model=await groqModel(key);const ms=msgsOf(input);
  /* Gói miễn phí của Groq giới hạn ~8.000 token mỗi phút, tính cả phần trả lời dự kiến: ước lượng để không bị từ chối */
  const est=Math.ceil(ms.reduce((n,m)=>n+m.content.length,0)/2.2)+60;
  if(est>6200)throw err('Văn bản quá dài cho Groq miễn phí (mỗi lần chỉ khoảng 2–3 trang). Hãy rút ngắn, chia làm nhiều lần, hoặc chọn nguồn Gemini trong Cài đặt.','api');
  const body={model,stream:true,max_tokens:Math.max(800,Math.min(4096,7600-est)),messages:ms};if(/gpt-oss/.test(model))body.reasoning_effort='low';
  const r=await net(GQ+'chat/completions',{method:'POST',signal:opt.signal,headers:{'content-type':'application/json',authorization:'Bearer '+key},body:JSON.stringify(body)});
  if(!r.ok){let m='';try{m=(await r.json()).error.message}catch(e){}if(r.status===413)throw err('Văn bản quá dài cho Groq miễn phí — rút ngắn hoặc chọn Gemini.','api');if(r.status===429)throw err(/per day|TPD|RPD/i.test(m)?'Groq đã hết lượt miễn phí của hôm nay — dùng tiếp vào ngày mai, hoặc chọn Gemini.':'Groq đang giới hạn theo phút — chờ khoảng 1 phút rồi thử lại.','rate_limited');if(r.status===401)throw err('Khoá Groq không đúng — kiểm tra lại trong Cài đặt.','api');if(r.status===404){try{localStorage.removeItem('vps-ai-gq')}catch(e){}}throw err('Lỗi Groq: '+(m||r.status),'api')}
  let text='',trunc=false;
  await sse(r,ev=>{const c=(ev.choices||[])[0];if(!c)return;const t=(c.delta||{}).content||'';if(t){text+=t;opt.onText&&opt.onText({text,delta:t})}if(c.finish_reason==='length')trunc=true},opt.signal);
  return {text,truncated:trunc}};f.limits=async()=>({images:false});f.nguon=label;return f}

/* ---------- chọn nguồn ---------- */
const chung=()=>(TC.online&&TC.online.aiChung)||{};
TC.aiKeys=()=>({claude:TC.C.apiKey||'',gemini:TC.C.geminiKey||'',groq:TC.C.groqKey||'',gChung:chung().gemini||'',qChung:chung().groq||''});
TC.pickAI=(claudeFn)=>{const k=TC.aiKeys();const s=TC.C.aiSrc||'auto';
  const G=key=>key&&gemini(key,key===k.gChung?'Gemini (khoá chung của xã)':'Gemini'),Q=key=>key&&groq(key,key===k.qChung?'Groq (khoá chung của xã)':'Groq');
  if(s==='claude')return k.claude?claudeFn():null;
  if(s==='gemini')return G(k.gemini||k.gChung);
  if(s==='groq')return Q(k.groq||k.qChung);
  if(k.claude)return claudeFn();
  return G(k.gemini)||Q(k.groq)||G(k.gChung)||Q(k.qChung)||null};
TC.aiDangDung=()=>{const k=TC.aiKeys();const s=TC.C.aiSrc||'auto';
  if((s==='claude'||s==='auto')&&k.claude)return 'Claude';
  if(s==='gemini'||s==='auto'){if(k.gemini)return 'Gemini (khoá riêng)';if(k.gChung&&s==='gemini')return 'Gemini (khoá chung của xã)'}
  if(s==='groq'||s==='auto'){if(k.groq)return 'Groq (khoá riêng)';if(k.qChung&&s==='groq')return 'Groq (khoá chung của xã)'}
  if(s==='auto'){if(k.gChung)return 'Gemini (khoá chung của xã)';if(k.qChung)return 'Groq (khoá chung của xã)'}
  return ''};
TC.aiChuaCo='Chưa có nguồn AI: vào Cài đặt → Trợ lý AI để dán khoá Gemini miễn phí (hướng dẫn 3 phút trong Cẩm nang dùng AI), hoặc đăng nhập tài khoản đã duyệt để dùng khoá chung của xã.';
})();
