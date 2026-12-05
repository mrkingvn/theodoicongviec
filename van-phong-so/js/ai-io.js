/* Đầu vào / đầu ra dùng chung cho các công cụ AI:
   - TC.aiAttach: khung đính kèm file (Word, PDF, Excel, TXT, ảnh) — kéo thả, nhiều file, xoá từng file, cảnh báo bảo mật.
   - TC.nd30Panel: xuất kết quả AI thành văn bản Word/PDF đúng thể thức (NĐ 30/2020 với chính quyền; HD 05 với Đảng). */
(function(){
'use strict';
const {$,$$,esc,el}=TC;const F=TC.field;
const css=document.createElement('style');css.textContent=`.att{border:2px dashed var(--line);border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--tint);transition:.15s}.att.drag{border-color:var(--red);background:light-dark(#fdecec,#2c1414)}
.att .hd{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.att .hd small{color:var(--mute)}.att .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.att .chip{display:flex;gap:6px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:99px;padding:3px 6px 3px 10px;font-size:13px;max-width:100%}
.att .chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}.att .chip button{border:0;background:none;cursor:pointer;font-size:15px;color:var(--mute);padding:0 4px}.att .warn{margin-top:8px;font-size:13.5px;border-radius:8px;padding:7px 10px;background:light-dark(#fff3d6,#2f250f)}.att .warn.red{background:light-dark(#fdeceb,#3a1717)}
.nd30{border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:10px;background:var(--card)}.nd30 h4{margin:0 0 6px;color:var(--red)}.nd30 .g3{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.nd30 textarea{min-height:60px}`;document.head.append(css);

/* ---------- Đính kèm file ---------- */
TC.aiAttach=(host,o={})=>{
  const files=[];const id='att'+Math.random().toString(36).slice(2,7);
  host.innerHTML=`<div class="att" id="${id}"><div class="hd"><label class="btn alt sm" for="${id}-f">📎 Đính kèm file / ảnh</label><input type="file" id="${id}-f" multiple hidden accept=".pdf,.docx,.doc,.txt,.md,.xlsx,.xls,.csv,.html,.htm,.odt,image/*,.heic,.heif"><label class="btn alt sm" for="${id}-c">📷 Chụp ảnh</label><input type="file" id="${id}-c" accept="image/*" capture="environment" hidden><small>Word, PDF, Excel, TXT, ảnh chụp văn bản/bảng biểu/giấy tờ — chọn nhiều, kéo thả, hoặc dán ảnh (Ctrl+V)</small></div><div class="chips"></div><div class="wn"></div></div>`;
  const box=$('#'+id,host),inp=$('#'+id+'-f',host);
  const draw=()=>{$('.chips',box).innerHTML=files.map((f,i)=>`<span class="chip" title="${esc(f.name)}">${f.img?'🖼':'📄'} <span>${esc(f.name)}</span><small class="note">${f.img?'ảnh':(f.text.length/1000).toFixed(1)+' nghìn ký tự'}</small><button type="button" data-x="${i}" aria-label="Bỏ file">✕</button></span>`).join('');
    $$('[data-x]',box).forEach(b=>b.onclick=()=>{files.splice(+b.dataset.x,1);draw()});
    const all=files.map(f=>f.text||'').join('\n');const s=TC.aiScan?TC.aiScan(all):{sec:[],map:[]};let w='';
    if(s.sec.length)w=`<div class="warn red">⚠ File có dấu hiệu tài liệu mật / hạn chế (${esc(s.sec.join(', '))}). Không gửi lên AI công cộng.</div>`;
    else if(s.map.length)w=`<div class="warn">File có ${s.map.length} thông tin cá nhân (họ tên, số định danh, SĐT…). App sẽ <b>tự che trước khi gửi</b> và khôi phục trong kết quả (bỏ chọn ô “Tự che thông tin cá nhân” nếu không muốn).</div>`;
    if(files.some(f=>f.img)){const n=TC.aiDangDung?TC.aiDangDung():'';w+=`<div class="warn">${files.filter(f=>f.img).length} ảnh sẽ được AI đọc trực tiếp (chép chữ, đọc bảng, mô tả).${/Groq/.test(n)?' Nguồn Groq không đọc được ảnh — app sẽ báo; hãy chọn Gemini trong Cài đặt.':''}</div>`}
    $('.wn',box).innerHTML=w;o.onChange&&o.onChange(files)};
  const add=async list=>{const fs=[...list];if(!fs.length)return;$('.wn',box).innerHTML='<div class="warn">Đang đọc file…</div>';
    for(const f of fs){try{if(/^image\//.test(f.type)||/\.(heic|heif)$/i.test(f.name)){const c=await TC.imgCanvas({file:f,name:f.name},1800);files.push({name:f.name,img:await TC.canvasBlob(c,'image/jpeg',.85)})}
      else{let t=(await TC.fileText({file:f,name:f.name})||'').trim();if(!t){files.push({name:f.name+' (không có lớp chữ — hãy chụp ảnh hoặc OCR trước)',text:''});continue}files.push({name:f.name,text:t.slice(0,150000)})}}catch(e){files.push({name:f.name+' (không đọc được: '+e.message+')',text:''})}}
    draw()};
  inp.onchange=e=>{add(e.target.files);e.target.value=''};
  $('#'+id+'-c',host).onchange=e=>{add(e.target.files);e.target.value=''};
  if(o.dropOn)o.dropOn.addEventListener('paste',e=>{const fs=[...((e.clipboardData||{}).files||[])].filter(f=>/^image\//.test(f.type));if(fs.length){e.preventDefault();add(fs)}});
  ['dragenter','dragover'].forEach(k=>box.addEventListener(k,e=>{e.preventDefault();box.classList.add('drag')}));['dragleave','drop'].forEach(k=>box.addEventListener(k,e=>{e.preventDefault();box.classList.remove('drag')}));
  box.addEventListener('drop',e=>add(e.dataTransfer.files));
  if(o.dropOn)['dragover','drop'].forEach(k=>o.dropOn.addEventListener(k,e=>{if(!e.dataTransfer||!e.dataTransfer.types.includes('Files'))return;e.preventDefault();if(k==='drop')add(e.dataTransfer.files)}));
  return {files,add,put(list){(list||[]).forEach(f=>files.push(f));draw()},clear(){files.length=0;draw()},
    text(){const T=files.filter(f=>f.text);if(!T.length)return '';return '\n\nTÀI LIỆU ĐÍNH KÈM:\n'+T.map(f=>`===== ${f.name} =====\n${f.text}`).join('\n\n')},
    imgs(){return files.filter(f=>f.img).map(f=>f.img)}};
};

/* ---------- Phân tích văn bản AI viết ra thành các phần của văn bản hành chính ---------- */
const strip=t=>String(t||'').replace(/\r/g,'').replace(/^\s*#{1,6}\s*/gm,'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/(^|\s)\*([^*\n]+)\*(?=\s|$)/g,'$1$2').replace(/^\s*[*•]\s+/gm,'- ').replace(/^\s*\|(.*)\|\s*$/gm,(m,x)=>x.split('|').map(s=>s.trim()).join(' – ')).replace(/^\s*[-–:| ]{3,}\s*$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
const HEAD=/^(CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM|CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM|Độc lập\s*[-–]\s*Tự do\s*[-–]\s*Hạnh phúc|ĐẢNG CỘNG SẢN VIỆT NAM|ỦY BAN NHÂN DÂN|UỶ BAN NHÂN DÂN|UBND\b|HỘI ĐỒNG NHÂN DÂN|ĐẢNG BỘ|ĐẢNG ỦY|ĐẢNG UỶ|ỦY BAN MẶT TRẬN|THÀNH PHỐ BẮC NINH|XÃ TÂN CHI|Số\s*[:：]|Số\s+[.…_\d]|[^\n]{0,40},\s*ngày\s.{0,20}tháng\s.{0,10}năm|[-–_*=\s]{3,}$|\*$)/i;
function parse(text,T){
  let L=strip(text).split('\n').map(s=>s.replace(/\s+$/,''));const v={};
  const lab=(k)=>{const re=new RegExp('^\\s*'+k+'\\s*[:：]\\s*(.*)$','i');const i=L.findIndex(l=>re.test(l));if(i<0)return null;const first=L[i].match(re)[1];let j=i+1;const out=first?[first]:[];while(j<L.length&&!/^\s*(TRÍCH YẾU|KÍNH GỬI|CĂN CỨ|NỘI DUNG|NƠI NHẬN)\s*[:：]/i.test(L[j])){out.push(L[j]);j++}L.splice(i,j-i);return out.join('\n').trim()};
  /* nhãn kiểu “TRÍCH YẾU:” (công cụ Soạn văn bản bằng AI) */
  const SIG=/^(TM\.|KT\.|T\/M|K\/T|TL\.|Q\.|\(Ký|\(ký|\[)/;const TITLE=/^(CHỦ TỊCH|PHÓ CHỦ TỊCH|BÍ THƯ|PHÓ BÍ THƯ|TRƯỞNG BAN|PHÓ TRƯỞNG BAN)$/;
  const nnClean=a=>{const out=[];for(const x of a){const s=x.replace(/^[-–]\s*/,'').replace(/[;.]$/,'').trim();if(!s)continue;if(TITLE.test(s)){v.chucvu=s;continue}if(SIG.test(s)||/^[A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ\s]{4,}$/.test(s))continue;out.push(s)}return out.join('\n')};
  const ty=lab('TRÍCH YẾU'),kg=lab('KÍNH GỬI'),cc=lab('CĂN CỨ'),nn=lab('NƠI NHẬN'),nd=lab('NỘI DUNG');
  if(ty)v.trichyeu=ty;if(kg)v.kinhgui=kg.split('\n').map(s=>s.replace(/^[-–]\s*/,'').replace(/[;.]$/,'')).filter(Boolean).join('\n');if(cc)v.cancu=cc;if(nn)v.noinhan=nnClean(nn.split('\n'));
  if(nd!=null)L=nd.split('\n').concat(L);
  /* bỏ phần đầu văn bản (quốc hiệu, tên cơ quan, số, địa danh) mà AI tự viết */
  let k=0;while(k<L.length&&k<12&&(!L[k].trim()||HEAD.test(L[k].trim())))k++;L=L.slice(k);
  /* tên loại văn bản + trích yếu */
  const names=Object.entries(T).map(([key,x])=>[key,(x[2]||x[0]).toUpperCase()]).sort((a,b)=>b[1].length-a[1].length);
  while(L.length&&!L[0].trim())L.shift();
  if(L.length){const f=L[0].trim().toUpperCase();const hit=names.find(([,n])=>f===n||f.startsWith(n+' ')||f.startsWith(n+':'));
    if(hit){v.loai=hit[0];let rest=L[0].trim().slice(hit[1].length).replace(/^[\s:–-]+/,'');L.shift();const tl=[];if(rest)tl.push(rest);while(L.length&&L[0].trim()&&!/^(Căn cứ|Kính gửi|Thực hiện|I\.|1\.)/i.test(L[0].trim())&&tl.length<3&&L[0].trim().length<160){tl.push(L.shift().trim())}
      if(!v.trichyeu&&tl.length)v.trichyeu=tl.join(' ').replace(/^(V\/v|Về việc)\s*/i,m=>/V\/v/i.test(m)?'':'Về việc ').trim()}
    else{const m=L[0].match(/^\s*(V\/v|Về việc)\s*[:]?\s*(.+)$/i);if(m&&!v.trichyeu){v.trichyeu=m[2].trim();L.shift()}}}
  /* Kính gửi */
  const ki=L.findIndex(l=>/^\s*Kính gửi\s*[:：]/i.test(l));
  if(ki>=0&&!v.kinhgui){const a=[L[ki].replace(/^\s*Kính gửi\s*[:：]\s*/i,'')];let j=ki+1;while(j<L.length&&/^\s*[-–]\s*/.test(L[j])){a.push(L[j]);j++}v.kinhgui=a.map(s=>s.replace(/^[-–]\s*/,'').replace(/[;.]$/,'').trim()).filter(Boolean).join('\n');L.splice(ki,j-ki)}
  /* Căn cứ ở đầu */
  while(L.length&&!L[0].trim())L.shift();
  if(!v.cancu){const c=[];while(L.length&&/^\s*Căn cứ(?=\s|$)/i.test(L[0])){c.push(L.shift().trim())}if(c.length)v.cancu=c.join('\n')}
  /* Nơi nhận + khối chữ ký ở cuối */
  const ni=L.findIndex(l=>/^\s*Nơi nhận\s*[:：]/i.test(l));
  if(ni>=0){const tail=L.splice(ni);const t0=tail[0].replace(/^\s*Nơi nhận\s*[:：]\s*/i,'');const nv=nnClean([t0,...tail.slice(1)]);if(!v.noinhan)v.noinhan=nv}
  while(L.length){const t=L[L.length-1].trim();if(!t||/^(TM\.|KT\.|T\/M|K\/T|TL\.|Q\.|\(Ký|\(ký|\[Ký|\[Chữ ký|Người ký|Họ và tên|\.{3,}|…+)/.test(t)||(/^[A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ\s.\/-]{3,40}$/.test(t)&&L.length>3)){if(/^(CHỦ TỊCH|PHÓ CHỦ TỊCH|BÍ THƯ|PHÓ BÍ THƯ|TRƯỞNG BAN|PHÓ TRƯỞNG BAN)$/.test(t))v.chucvu=t;L.pop()}else break}
  v.noidung=L.join('\n').replace(/\n{3,}/g,'\n\n').trim();
  return v}
TC.parseVB=parse;

/* ---------- Khung xuất Word chuẩn thể thức ---------- */
TC.nd30Panel=(host,getText,res,o={})=>{
  const btn=el('<button class="btn sm" type="button">📄 Xuất Word chuẩn NĐ 30</button>');host.append(btn);
  let box=null;
  btn.onclick=()=>{const text=getText();if(!text||!text.trim()){res.clear();res.err('Chưa có kết quả để xuất.');return}
    if(box){box.remove();box=null}
    const PS=TC.profiles();let p=TC.profile(o.profile)||TC.P();
    box=el(`<div class="nd30"><h4>Xuất văn bản đúng thể thức</h4><p class="note">App đã tự tách tên loại, trích yếu, kính gửi, căn cứ, nơi nhận từ kết quả AI — kiểm tra lại rồi bấm Tạo. Quốc hiệu, tên cơ quan, số ký hiệu, địa danh ngày tháng, chữ ký được dàn theo ${'Nghị định 30/2020/NĐ-CP'} (văn bản Đảng theo Hướng dẫn 05-HD/VPTW).</p>
      <div class="g3">${F('Cơ quan ban hành','<select data-k="pf">'+PS.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')+'</select>')}${F('Loại văn bản','<select data-k="loai"></select>')}${F('Số (để trống nếu chưa có)','<input data-k="so" placeholder="để trống">')}</div>
      ${F('Trích yếu','<input data-k="trichyeu" placeholder="VD: Tổ chức ra quân vệ sinh môi trường dịp Tết">')}
      <div class="g3">${F('Kính gửi (mỗi nơi một dòng)','<textarea data-k="kinhgui" rows="2"></textarea>')}${F('Căn cứ (mỗi căn cứ một dòng)','<textarea data-k="cancu" rows="2"></textarea>')}${F('Nơi nhận (mỗi nơi một dòng)','<textarea data-k="noinhan" rows="2"></textarea>')}</div>
      <div class="g3">${F('Thẩm quyền ký','<select data-k="quyenhan"></select>')}${F('Chức vụ người ký','<input data-k="chucvu">')}${F('Người ký','<input data-k="nguoiky" placeholder="Họ tên">')}</div>
      <details><summary class="note">Xem / sửa phần nội dung</summary><textarea data-k="noidung" rows="10" style="width:100%"></textarea></details>
      <div class="row" style="margin-top:8px"><button class="btn" type="button" data-nd="docx">Tạo Word (.docx)</button><button class="btn alt" type="button" data-nd="pdf">Tạo PDF</button><button class="btn alt" type="button" data-nd="open">Mở trong Soạn văn bản hành chính</button><button class="btn alt sm" type="button" data-nd="x">Đóng</button></div></div>`);
    host.after(box);const g=k=>$(`[data-k="${k}"]`,box);
    const fill=(keepParse)=>{p=TC.profile(g('pf').value)||TC.P();const T=TC.loaiOf(p);g('loai').innerHTML=Object.entries(T).map(([k,x])=>`<option value="${k}">${x[0]}</option>`).join('');
      g('quyenhan').innerHTML=String(p.authority||'').split('|').concat(['']).map(a=>`<option value="${esc(a)}">${a?esc(a.replace(/\n/g,' / ')):'Ký trực tiếp (không ghi thẩm quyền)'}</option>`).join('');
      const v=parse(text,T);const loai=v.loai||o.loai||(T.CV?'CV':Object.keys(T)[0]);g('loai').value=T[loai]?loai:Object.keys(T)[0];
      if(!keepParse){g('trichyeu').value=v.trichyeu||o.trichyeu||'';g('kinhgui').value=v.kinhgui||o.kinhgui||'';g('cancu').value=v.cancu||'';g('noidung').value=v.noidung||strip(text)}
      g('noinhan').value=v.noinhan||p.noinhan||'Như trên;\nLưu: VT.';g('chucvu').value=v.chucvu||p.signerTitle||'';g('nguoiky').value=p.signer||''};
    g('pf').value=p.id;fill();g('pf').onchange=()=>fill(true);
    const val=()=>({profile:p,loai:g('loai').value,ngay:TC.today(),so:g('so').value.trim(),kyhieu:'',chuquan:p.chuquan||'',coquan:p.coquan||'',trichyeu:g('trichyeu').value.trim(),kinhgui:g('kinhgui').value,cancu:g('cancu').value,noidung:g('noidung').value,noinhan:g('noinhan').value,quyenhan:g('quyenhan').value,chucvu:g('chucvu').value,nguoiky:g('nguoiky').value.trim()});
    const fname=()=>{const T=TC.loaiOf(p);return TC.clean(((T[g('loai').value]||['Van-ban'])[0]+' '+(g('trichyeu').value||'').replace(/^Về việc\s*/i,'')).slice(0,60))||'Van-ban'};
    $$('[data-nd]',box).forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.nd;if(k==='x'){box.remove();box=null;return}
      if(k==='open'){const v=val();TC.prefill={profile:p.id,loai:v.loai,trichyeu:v.trichyeu,kinhgui:v.kinhgui,cancu:v.cancu,noidung:v.noidung,noinhan:v.noinhan};TC.go('vbhc');return}
      TC.busy(b,async()=>{const B=await TC.vbhc(val());res.clear();if(k==='docx')res.file(fname()+'.docx',await TC.docx(B,{fs:14}),'Đúng thể thức — mở bằng Word để chỉnh tiếp');else res.file(fname()+'.pdf',await TC.blocksPdf(B,{fs:14}))},res)});
    box.scrollIntoView({block:'nearest',behavior:'smooth'})};
  return btn};
})();
