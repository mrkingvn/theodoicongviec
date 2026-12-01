/* Sổ tay cán bộ mới: hội nhập cho cán bộ, công chức, viên chức mới về công tác tại xã. */
(function(){
'use strict';
const {$,$$,esc,el}=TC;
const GD=window.TC_GUIDE_DATA||{DV:[]};
const KHOI=[['dang','Khối Đảng'],['hd','Hội đồng nhân dân'],['cq','Ủy ban nhân dân & đơn vị trực thuộc'],['mt','Ủy ban MTTQ & các đoàn thể']];
const COLL='sotay',DOC='sotay';

/* Lộ trình 30 ngày đầu: [ngày thứ, việc, gợi ý] */
const LT=[
 ['Tuần 1 — Làm quen',[
  [1,'Nhận quyết định, gặp lãnh đạo phụ trách và trưởng phòng/đơn vị','Hỏi rõ vị trí việc làm, người hướng dẫn trực tiếp, lĩnh vực được phân công'],
  [1,'Hoàn thiện hồ sơ cá nhân với bộ phận tổ chức (sơ yếu lý lịch, bản sao văn bằng, số tài khoản nhận lương, BHXH)','Phòng Văn hóa - Xã hội (mảng nội vụ) / Văn phòng Đảng ủy với cán bộ khối Đảng'],
  [2,'Nhận chỗ làm việc, máy tính, tài khoản email công vụ, phần mềm quản lý văn bản','Xem mục "Tài khoản & phần mềm"'],
  [2,'Đọc Quy chế làm việc của cơ quan, nội quy, quy chế chi tiêu nội bộ','Xem mục "Quy chế cần đọc"'],
  [3,'Đi một vòng trụ sở: Trung tâm Phục vụ hành chính công, các phòng, phòng họp, kho lưu trữ','Ghi lại số điện thoại nội bộ vào Danh bạ'],
  [5,'Đọc mô tả nhiệm vụ đơn vị mình và các trang Sổ tay nghiệp vụ thuộc lĩnh vực được giao','Mục "Cơ cấu tổ chức" → nút Sổ tay nghiệp vụ của đơn vị']]],
 ['Tuần 2 — Nắm việc',[
  [8,'Nhận bàn giao hồ sơ, sổ sách, việc đang dở của người tiền nhiệm (có biên bản)','Lập danh sách việc còn hạn, đưa vào Việc cần làm'],
  [9,'Đọc các văn bản chỉ đạo đang thực hiện của lĩnh vực mình (nghị quyết, kế hoạch năm của xã)','Hỏi văn thư để được phân quyền xem văn bản đến'],
  [10,'Dự giao ban cơ quan; nắm lịch họp định kỳ, lịch tiếp công dân','Ghi các mốc báo cáo định kỳ vào Lịch việc định kỳ'],
  [12,'Học quy trình một cửa của các thủ tục mình phụ trách (tiếp nhận, thẩm định, trả kết quả trên hệ thống)','Ngồi cùng công chức đi trước xử lý thử 2–3 hồ sơ']]],
 ['Tuần 3 — Làm thử có kèm cặp',[
  [15,'Tự soạn văn bản đầu tiên (công văn, báo cáo) và xin góp ý thể thức theo Nghị định 30/2020/NĐ-CP','Dùng công cụ Soạn văn bản hành chính để đúng thể thức'],
  [17,'Xử lý hồ sơ, văn bản được giao trên phần mềm, đúng hạn','Đánh dấu việc xong trong Theo dõi công việc'],
  [19,'Đi cơ sở cùng người hướng dẫn: làm quen trưởng thôn, cán bộ thôn ở địa bàn được phân công','Lưu số điện thoại vào Danh bạ']]],
 ['Tuần 4 — Tự chủ',[
  [22,'Lập kế hoạch công tác cá nhân tháng tới','Theo mẫu trong công cụ Kế hoạch / Việc cần làm'],
  [26,'Rà soát lại các việc định kỳ của vị trí: tuần, tháng, quý, năm',''],
  [29,'Tự đánh giá tháng đầu; trao đổi với người hướng dẫn những điểm còn vướng',''],
  [30,'Báo cáo lãnh đạo phụ trách kết quả tháng đầu, đề xuất nhu cầu bồi dưỡng','Đăng ký lớp bồi dưỡng theo vị trí việc làm nếu cần']]]];

const TK=[
 ['VNeID mức độ 2','Dùng để đăng nhập Cổng Dịch vụ công quốc gia và nhiều hệ thống của Nhà nước','Công an xã'],
 ['Email công vụ','Nhận văn bản, lịch họp; không dùng email cá nhân để gửi tài liệu công việc','Bộ phận phụ trách chuyển đổi số (Phòng VH-XH)'],
 ['Phần mềm quản lý văn bản và điều hành','Nhận, xử lý, trình ký văn bản đến và đi','Văn thư cơ quan'],
 ['Chứng thư chữ ký số cá nhân','Ký số văn bản, hồ sơ trên môi trường điện tử (cấp qua Ban Cơ yếu Chính phủ hoặc tổ chức được phép)','Văn thư / Văn phòng'],
 ['Hệ thống giải quyết thủ tục hành chính','Cho công chức có thủ tục thuộc lĩnh vực mình phụ trách','Trung tâm Phục vụ hành chính công'],
 ['Phần mềm chuyên ngành theo vị trí','Ví dụ: hộ tịch, đất đai, bảo trợ xã hội, kế toán ngân sách, đảng viên…','Người hướng dẫn trực tiếp'],
 ['Theo dõi & đôn đốc công việc','Nhận việc được giao, báo cáo tiến độ, chấm điểm','Đăng nhập Google → gửi đăng ký → quản trị duyệt'],
 ['Tân Chi Số (app này)','Cài lên điện thoại/máy tính; chọn đúng đơn vị trong Cài đặt','Tự cài: menu trình duyệt → Thêm vào màn hình chính']];

const QC=[
 {t:'Quy chế làm việc của Ủy ban nhân dân xã',n:'Phân công nhiệm vụ, chế độ hội họp, xử lý văn bản, phối hợp'},
 {t:'Quy chế làm việc của Đảng ủy, Ban Thường vụ Đảng ủy xã',n:'Bắt buộc với cán bộ khối Đảng; nên đọc với tất cả đảng viên'},
 {t:'Quy chế phối hợp giữa Đảng ủy, HĐND, UBND, UBMTTQ xã',n:''},
 {t:'Nội quy cơ quan; quy chế văn hóa công sở',n:'Giờ làm việc, trang phục, thẻ công chức, ứng xử với nhân dân'},
 {t:'Quy chế chi tiêu nội bộ; quy chế quản lý, sử dụng tài sản công',n:'Công tác phí, văn phòng phẩm, xe, điện thoại'},
 {t:'Quy chế dân chủ ở cơ sở; quy chế tiếp công dân',n:''},
 {t:'Quy chế công tác văn thư, lưu trữ; quy chế bảo vệ bí mật nhà nước',n:'Rất quan trọng: không chụp, gửi tài liệu mật qua mạng'},
 {t:'Quy chế bảo đảm an toàn thông tin mạng',n:'Không cài phần mềm lạ, không dùng chung tài khoản'},
 {t:'Bản mô tả vị trí việc làm của mình',n:'Xin ở bộ phận tổ chức'}];

const VH=[
 ['Giờ giấc','Đến trước giờ làm việc để sẵn sàng; nghỉ việc, đi muộn, đi công tác phải báo người phụ trách; ghi lịch công tác.'],
 ['Trang phục, thẻ','Gọn gàng, lịch sự; đeo thẻ công chức khi thi hành công vụ; trang phục ngành theo quy định nếu có.'],
 ['Với nhân dân','Chào hỏi, lắng nghe, hướng dẫn đầy đủ một lần; không hách dịch, không gây phiền hà, không nhận quà biếu; việc không thuộc thẩm quyền thì chỉ đúng nơi giải quyết.'],
 ['Với đồng nghiệp, cấp trên','Tôn trọng, hợp tác; báo cáo đúng, đủ, kịp thời; khi không đồng ý thì trình bày ý kiến, nhưng chấp hành khi cấp trên đã quyết định.'],
 ['Văn bản, thông tin','Văn bản đúng thể thức, đúng thẩm quyền ký; không tự phát ngôn với báo chí; không đăng thông tin công vụ, ảnh hồ sơ công dân lên mạng xã hội.'],
 ['Liêm chính','Kê khai tài sản, thu nhập khi thuộc diện; báo cáo khi có xung đột lợi ích; không tham gia việc liên quan đến người thân.'],
 ['Điện thoại, máy tính','Để điện thoại chế độ rung khi họp; khóa máy khi rời chỗ; sao lưu dữ liệu công việc vào nơi cơ quan quy định.']];

const HD=[
 ['Văn bản đến tôi nhưng không thuộc việc của tôi?','Báo ngay người giao (lãnh đạo hoặc văn thư) để chuyển lại đúng người, đừng để quá hạn trên phần mềm.'],
 ['Hồ sơ của dân thiếu giấy tờ thì làm gì?','Hướng dẫn một lần, đầy đủ, bằng phiếu hướng dẫn; không yêu cầu thêm giấy tờ ngoài danh mục thủ tục đã công bố.'],
 ['Việc gấp mà lãnh đạo đi vắng?','Báo qua điện thoại, xin ý kiến; ghi lại nội dung chỉ đạo; báo cáo bằng văn bản sau.'],
 ['Có được dùng Zalo để gửi tài liệu?','Chỉ thông tin thông thường. Tài liệu mật, hồ sơ có thông tin cá nhân của công dân thì không gửi qua mạng xã hội.'],
 ['Nghỉ phép thế nào?','Làm đơn theo mẫu của cơ quan, được người có thẩm quyền đồng ý trước; bàn giao việc đang dở cho người được phân công.'],
 ['Bị dân phản ánh, khiếu nại về mình?','Bình tĩnh, ghi nhận, báo cáo người phụ trách; không tranh cãi tại chỗ.'],
 ['Tìm quy trình làm một việc cụ thể ở đâu?','Công cụ Sổ tay nghiệp vụ (tìm theo từ khóa) và Hỏi đáp nghiệp vụ trong nhóm Cẩm nang & Hướng dẫn.']];

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n-1);return iso(d)};
const vn=s=>s?s.split('-').reverse().join('/'):'';
async function load(){try{return (await TC.store.list(COLL)).find(x=>x.id===DOC)||{id:DOC}}catch(e){return {id:DOC}}}
const save=o=>TC.store.put(COLL,o);

const css=document.createElement('style');css.textContent=`.st-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.st-tabs button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:7px 13px;font:inherit;font-size:14px;cursor:pointer}.st-tabs button.on{background:var(--red);border-color:var(--red);color:#fff}
.st-dv{border-top:1px solid var(--line);padding:10px 0}.st-dv b{display:block}.st-dv p{margin:4px 0;font-size:14px}.st-k{margin:14px 0 4px;color:var(--red);font-size:15px}
.st-ck{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line)}.st-ck input{width:20px;height:20px;flex:none;margin-top:2px;accent-color:var(--red)}.st-ck small{display:block;color:var(--mute)}.st-ck.ok b{text-decoration:line-through;opacity:.65}
.st-bar{height:8px;background:var(--tint);border-radius:9px;overflow:hidden;margin:6px 0 10px}.st-bar i{display:block;height:100%;background:var(--red)}
.st-db td,.st-db th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;font-size:14px}.st-db{border-collapse:collapse;width:100%;min-width:560px}`;document.head.append(css);

TC.add({cat:'guide',id:'sotaymoi',name:'Sổ tay cán bộ mới',desc:'Hội nhập cho người mới: cơ cấu tổ chức, danh bạ, quy chế cần đọc, lộ trình 30 ngày, tài khoản cần có, văn hóa công sở',icon:'user',hot:1,kw:'so tay can bo moi hoi nhap tan tuyen nguoi moi onboarding danh ba',open(r){
  let S={},tab='gt';
  const tabs=[['gt','Chào mừng'],['cc','Cơ cấu tổ chức'],['lt','Lộ trình 30 ngày'],['tk','Tài khoản & phần mềm'],['qc','Quy chế cần đọc'],['db','Danh bạ'],['vh','Văn hóa công sở'],['hd','Hỏi đáp']];
  r.innerHTML=`<div class="st-tabs">${tabs.map(([k,t])=>`<button type="button" data-t="${k}">${t}</button>`).join('')}</div><div id="st-v"></div><div class="panel"><div class="row"><button class="btn alt sm" type="button" id="st-doc">Tải sổ tay (Word) để in</button><button class="btn alt sm" type="button" id="st-exp">Xuất nội dung đơn vị (.json)</button><label class="btn alt sm" for="st-imp">Nhập nội dung</label><input type="file" id="st-imp" accept=".json" hidden></div><p class="note">Giới thiệu xã, quy chế và danh bạ do đơn vị tự cập nhật; xuất file rồi gửi cho người mới nhập vào để có đủ nội dung.</p><div class="outw"></div></div>`;
  const V=$('#st-v',r);const res=TC.out($('.outw',r));res.tool='Sổ tay cán bộ mới';
  const ltAll=LT.flatMap(([,a])=>a);const ltKey=x=>'d'+x[0]+'-'+x[1].slice(0,24);
  const views={
   gt(){const g=S.gt||{};const pf=TC.P();V.innerHTML=`<div class="panel"><h2 style="margin-top:0">Chào mừng đồng chí về công tác tại ${esc(TC.C.name||'xã Tân Chi')}</h2>
    <p>Sổ tay này giúp đồng chí nắm nhanh bộ máy, quy chế và cách làm việc trong tháng đầu. Bắt đầu từ <b>Lộ trình 30 ngày</b>, đánh dấu từng việc khi xong.</p>
    <div class="g2">${TC.field('Họ tên của tôi',`<input id="g-ten" value="${esc(g.ten||'')}">`)}${TC.field('Ngày nhận công tác',`<input type="date" id="g-bd" value="${esc(g.bd||TC.today())}">`)}</div>
    <div class="g2">${TC.field('Đơn vị công tác',`<select id="g-dv"><option value="">— Chọn —</option>${KHOI.map(([k,t])=>`<optgroup label="${esc(t)}">${GD.DV.filter(d=>d.khoi===k).map(d=>`<option value="${d.id}" ${g.dv===d.id?'selected':''}>${esc(d.ten)}</option>`).join('')}</optgroup>`).join('')}</select>`)}${TC.field('Người hướng dẫn trực tiếp',`<input id="g-hd" value="${esc(g.hd||'')}" placeholder="Họ tên, chức vụ, điện thoại">`)}</div>
    <div class="row"><button class="btn" type="button" id="g-sv">Lưu</button>${g.dv?`<button class="btn alt" type="button" id="g-cn">Sổ tay nghiệp vụ của đơn vị tôi</button>`:''}</div>
    <h3>Giới thiệu về xã</h3><textarea id="g-xa" rows="7" placeholder="Đơn vị nhập: quá trình thành lập, diện tích, dân số, số thôn, các thôn, làng nghề, di tích, định hướng phát triển…">${esc(S.xa||'')}</textarea>
    <p class="note">Địa chỉ trụ sở: ${esc(TC.C.address||'')}. Đơn vị đang chọn trong app: ${esc(pf.name||'')} (đổi ở Cài đặt).</p></div>${g.dv?unitBox(g.dv):''}`;
    $('#g-sv',V).onclick=async()=>{S.gt={ten:$('#g-ten',V).value.trim(),bd:$('#g-bd',V).value,dv:$('#g-dv',V).value,hd:$('#g-hd',V).value.trim()};S.xa=$('#g-xa',V).value;await save(S);show('gt')};
    const cn=$('#g-cn',V);if(cn)cn.onclick=()=>{TC.cnDv=g.dv;TC.go('camnang')}},
   cc(){V.innerHTML=`<div class="panel"><p class="note">Hệ thống chính trị xã theo mô hình chính quyền địa phương hai cấp. Bấm tên cơ quan để xem nhiệm vụ trọng tâm và việc định kỳ.</p>${KHOI.map(([k,t])=>{const L=GD.DV.filter(d=>d.khoi===k);return L.length?`<h3 class="st-k">${esc(t)}</h3>${L.map(d=>`<details class="st-dv"><summary><b style="display:inline">${esc(d.ten)}</b></summary><p>${esc(d.gt||'')}</p>${(d.nv||[]).length?`<ul>${d.nv.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<button class="btn alt sm" type="button" data-cn="${d.id}">Sổ tay nghiệp vụ</button></details>`).join('')}`:''}).join('')}</div>`;
    $$('[data-cn]',V).forEach(b=>b.onclick=()=>{TC.cnDv=b.dataset.cn;TC.go('camnang')})},
   lt(){const g=S.gt||{};const bd=g.bd||TC.today();const done=S.lt||{};const n=ltAll.filter(x=>done[ltKey(x)]).length;
    V.innerHTML=`<div class="panel"><p>Tính từ ngày nhận công tác <b>${vn(bd)}</b> (sửa ở mục Chào mừng). Đã xong <b>${n}/${ltAll.length}</b> việc.</p><div class="st-bar"><i style="width:${Math.round(n*100/ltAll.length)}%"></i></div>
    ${LT.map(([t,a])=>`<h3 class="st-k">${esc(t)}</h3>${a.map(x=>{const k=ltKey(x);return `<label class="st-ck ${done[k]?'ok':''}"><input type="checkbox" data-k="${esc(k)}" ${done[k]?'checked':''}><span><b>${esc(x[1])}</b><small>Ngày ${x[0]} · ${vn(addDays(bd,x[0]))}${x[2]?' · '+esc(x[2]):''}</small></span></label>`}).join('')}`).join('')}
    <div class="row" style="margin-top:10px"><button class="btn" type="button" id="lt-add">Đưa các việc chưa xong vào Việc cần làm</button></div><p class="note">Việc đưa sang sẽ có hạn theo ngày ở trên và hiện trong Nhắc việc.</p></div>`;
    $$('input[data-k]',V).forEach(c=>c.onchange=async()=>{S.lt={...(S.lt||{}),[c.dataset.k]:c.checked};await save(S);show('lt')});
    $('#lt-add',V).onclick=async()=>{const ex=new Set((await TC.store.list('tasks')).map(t=>t.title));let k=0;
      for(const x of ltAll){if(done[ltKey(x)]||ex.has(x[1]))continue;await TC.store.put('tasks',{title:x[1],due:addDays(bd,x[0]),pri:'2',area:'Khác',note:x[2]||'',done:false});k++}
      res.clear();res.text(k?`Đã thêm ${k} việc vào Việc cần làm.`:'Các việc đã có sẵn trong Việc cần làm.')}},
   tk(){const done=S.tk||{};V.innerHTML=`<div class="panel"><p class="note">Đánh dấu khi đã có tài khoản và dùng được. Tuyệt đối không cho người khác mượn tài khoản, mật khẩu, chữ ký số.</p>${TK.map((x,i)=>`<label class="st-ck ${done[i]?'ok':''}"><input type="checkbox" data-i="${i}" ${done[i]?'checked':''}><span><b>${esc(x[0])}</b><small>${esc(x[1])} · Liên hệ: ${esc(x[2])}</small></span></label>`).join('')}</div>`;
    $$('input[data-i]',V).forEach(c=>c.onchange=async()=>{S.tk={...(S.tk||{}),[c.dataset.i]:c.checked};await save(S);show('tk')})},
   qc(){const L=S.qc||QC.map(x=>({...x}));const rd=S.qcr||{};
    V.innerHTML=`<div class="panel"><p class="note">Đơn vị bổ sung số, ký hiệu và đường dẫn tới văn bản (Google Drive, phần mềm quản lý văn bản…). Đánh dấu khi đã đọc.</p><div id="qc-l">${L.map((x,i)=>`<div class="st-ck ${rd[x.t]?'ok':''}"><input type="checkbox" data-r="${i}" ${rd[x.t]?'checked':''}><span style="flex:1"><b>${esc(x.t)}</b><small>${esc(x.n||'')}${x.u?` · <a href="${esc(x.u)}" target="_blank" rel="noopener">Mở văn bản</a>`:''}</small></span><button class="btn alt sm" type="button" data-e="${i}">Sửa</button></div>`).join('')}</div>
    <h3>Thêm / sửa văn bản</h3><div class="g2">${TC.field('Tên văn bản',`<input id="qc-t">`)}${TC.field('Đường dẫn (https://…)',`<input id="qc-u" type="url">`)}</div>${TC.field('Ghi chú',`<input id="qc-n">`)}<div class="row"><button class="btn" type="button" id="qc-sv">Lưu</button><button class="btn alt" type="button" id="qc-del" hidden>Xóa</button></div></div>`;
    let ed=-1;
    $$('[data-r]',V).forEach(c=>c.onchange=async()=>{S.qcr={...(S.qcr||{}),[L[+c.dataset.r].t]:c.checked};await save(S);show('qc')});
    $$('[data-e]',V).forEach(b=>b.onclick=()=>{ed=+b.dataset.e;const x=L[ed];$('#qc-t',V).value=x.t;$('#qc-u',V).value=x.u||'';$('#qc-n',V).value=x.n||'';$('#qc-del',V).hidden=false;$('#qc-t',V).focus()});
    $('#qc-sv',V).onclick=async()=>{const t=$('#qc-t',V).value.trim();if(!t)return;let u=$('#qc-u',V).value.trim();if(u&&!/^https?:\/\//i.test(u))u='';const o={t,u,n:$('#qc-n',V).value.trim()};if(ed>=0)L[ed]=o;else L.push(o);S.qc=L;await save(S);show('qc')};
    $('#qc-del',V).onclick=async()=>{if(ed<0)return;L.splice(ed,1);S.qc=L;await save(S);show('qc')}},
   db(){const O=TC.online;const st=(O&&O.staff)||[];const L=S.db||[];
    const rows=[...st.map(x=>({ten:x.name,cv:x.chucVu||'',dv:x.dept||'',dt:'',em:'',on:1})),...L];
    V.innerHTML=`<div class="panel"><input type="search" id="db-s" placeholder="Tìm tên, chức vụ, đơn vị…" style="width:100%;margin-bottom:8px"><div style="overflow:auto"><table class="st-db"><thead><tr><th>Họ tên</th><th>Chức vụ</th><th>Đơn vị</th><th>Điện thoại</th><th></th></tr></thead><tbody id="db-b"></tbody></table></div>
    <p class="note">${st.length?st.length+' người lấy từ app Theo dõi công việc (khi đã đăng nhập). ':'Đăng nhập (Tài khoản) để tự có danh sách cán bộ từ app Theo dõi công việc. '}Số điện thoại chỉ lưu trên máy này.</p>
    <h3>Thêm người</h3><div class="g2">${TC.field('Họ tên',`<input id="db-t">`)}${TC.field('Chức vụ',`<input id="db-c">`)}</div><div class="g2">${TC.field('Đơn vị / thôn',`<input id="db-d">`)}${TC.field('Điện thoại',`<input id="db-p" type="tel">`)}</div><div class="row"><button class="btn" type="button" id="db-add">Thêm</button><button class="btn alt" type="button" id="db-x">Tải danh bạ (Excel)</button></div></div>`;
    const draw=()=>{const k=TC.norm?TC.norm($('#db-s',V).value):$('#db-s',V).value.toLowerCase();const f=x=>!k||(TC.norm?TC.norm(x.ten+' '+x.cv+' '+x.dv):(x.ten+' '+x.cv+' '+x.dv).toLowerCase()).includes(k);
      $('#db-b',V).innerHTML=rows.filter(f).map(x=>`<tr><td>${esc(x.ten)}</td><td>${esc(x.cv)}</td><td>${esc(x.dv)}</td><td>${x.dt?`<a href="tel:${esc(x.dt.replace(/[^\d+]/g,''))}">${esc(x.dt)}</a>`:''}</td><td>${x.on?'':`<button class="btn alt sm" type="button" data-d="${L.indexOf(x)}">Xóa</button>`}</td></tr>`).join('')||'<tr><td colspan="5" class="note">Chưa có ai.</td></tr>';
      $$('[data-d]',V).forEach(b=>b.onclick=async()=>{L.splice(+b.dataset.d,1);S.db=L;await save(S);show('db')})};
    $('#db-s',V).oninput=draw;draw();
    $('#db-add',V).onclick=async()=>{const t=$('#db-t',V).value.trim();if(!t)return;L.push({ten:t,cv:$('#db-c',V).value.trim(),dv:$('#db-d',V).value.trim(),dt:$('#db-p',V).value.trim()});S.db=L;await save(S);show('db')};
    $('#db-x',V).onclick=async()=>{res.clear();res.file('danh-ba-'+TC.today()+'.xlsx',await TC.xlsxBlob([{name:'Danh bạ',rows:[['Họ tên','Chức vụ','Đơn vị','Điện thoại'],...rows.map(x=>[x.ten,x.cv,x.dv,x.dt])]}]))}},
   vh(){V.innerHTML=`<div class="panel"><p class="note">Tóm tắt theo Quy chế văn hóa công sở và nghĩa vụ, đạo đức của cán bộ, công chức; đơn vị bổ sung quy định riêng ở mục Quy chế cần đọc.</p>${VH.map(x=>`<h3 class="st-k">${esc(x[0])}</h3><p>${esc(x[1])}</p>`).join('')}</div>`},
   hd(){V.innerHTML=`<div class="panel">${HD.map(x=>`<details class="st-dv"><summary><b style="display:inline">${esc(x[0])}</b></summary><p>${esc(x[1])}</p></details>`).join('')}<div class="row" style="margin-top:10px"><a class="btn alt sm" href="#t-hoidap">Hỏi đáp nghiệp vụ</a><a class="btn alt sm" href="#t-camnang">Sổ tay nghiệp vụ</a></div></div>`}
  };
  function unitBox(id){const d=GD.DV.find(x=>x.id===id);if(!d)return '';return `<div class="panel"><h3 style="margin-top:0">${esc(d.ten)}</h3><p>${esc(d.gt||'')}</p>${(d.dk||[]).length?`<h3>Việc định kỳ của đơn vị</h3><div style="overflow:auto"><table class="st-db"><tr><th>Tần suất</th><th>Việc</th><th>Thời điểm</th></tr>${d.dk.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td></tr>`).join('')}</table></div><p class="note">Đưa các việc này vào nhắc việc bằng công cụ <a href="#t-dinhky">Lịch việc định kỳ</a>.</p>`:''}</div>`}
  function show(k){if(k!==tab)res.clear();tab=k;$$('.st-tabs button',r).forEach(b=>b.classList.toggle('on',b.dataset.t===k));views[k]()}
  $$('.st-tabs button',r).forEach(b=>b.onclick=()=>show(b.dataset.t));
  $('#st-exp',r).onclick=()=>{res.clear();res.file('so-tay-can-bo-moi-'+TC.today()+'.json',new Blob([JSON.stringify({loai:'tanchi-sotay',xa:S.xa||'',qc:S.qc||QC,db:S.db||[]},null,1)],{type:'application/json'}))};
  $('#st-imp',r).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o.loai!=='tanchi-sotay')throw 0;
    if(o.xa)S.xa=String(o.xa);if(Array.isArray(o.qc))S.qc=o.qc.filter(x=>x&&x.t).map(x=>({t:String(x.t),n:String(x.n||''),u:/^https?:\/\//i.test(x.u||'')?String(x.u):''}));
    if(Array.isArray(o.db)){const have=new Set((S.db||[]).map(x=>x.ten+'|'+x.dt));S.db=[...(S.db||[]),...o.db.filter(x=>x&&x.ten&&!have.has(x.ten+'|'+x.dt)).map(x=>({ten:String(x.ten),cv:String(x.cv||''),dv:String(x.dv||''),dt:String(x.dt||'')}))]}
    await save(S);res.clear();res.text('Đã nhập nội dung sổ tay.');show(tab)}catch(err){res.clear();res.text('File không đúng định dạng sổ tay cán bộ mới.')}e.target.value=''};
  $('#st-doc',r).onclick=()=>TC.busy($('#st-doc',r),async()=>{const g=S.gt||{};const bd=g.bd||TC.today();const L=[];
    L.push('SỔ TAY CÁN BỘ MỚI','',(TC.C.name||'Xã Tân Chi').toUpperCase(),'');if(g.ten)L.push('Họ tên: '+g.ten);if(g.dv)L.push('Đơn vị: '+((GD.DV.find(d=>d.id===g.dv)||{}).ten||''));if(g.hd)L.push('Người hướng dẫn: '+g.hd);L.push('Ngày nhận công tác: '+vn(bd),'');
    if(S.xa)L.push('I. GIỚI THIỆU VỀ XÃ',S.xa,'');
    L.push('II. CƠ CẤU TỔ CHỨC');KHOI.forEach(([k,t])=>{const D=GD.DV.filter(d=>d.khoi===k);if(D.length){L.push(t+':');D.forEach(d=>L.push('- '+d.ten+': '+(d.gt||'')))}});L.push('');
    L.push('III. LỘ TRÌNH 30 NGÀY ĐẦU');LT.forEach(([t,a])=>{L.push(t);a.forEach(x=>L.push('☐ '+vn(addDays(bd,x[0]))+' — '+x[1]+(x[2]?' ('+x[2]+')':'')))});L.push('');
    L.push('IV. TÀI KHOẢN VÀ PHẦN MỀM CẦN CÓ');TK.forEach(x=>L.push('☐ '+x[0]+': '+x[1]+'. Liên hệ: '+x[2]));L.push('');
    L.push('V. QUY CHẾ, VĂN BẢN CẦN ĐỌC');(S.qc||QC).forEach(x=>L.push('☐ '+x.t+(x.n?' — '+x.n:'')+(x.u?' ('+x.u+')':'')));L.push('');
    L.push('VI. VĂN HÓA CÔNG SỞ');VH.forEach(x=>L.push('- '+x[0]+': '+x[1]));L.push('');
    L.push('VII. HỎI ĐÁP NHANH');HD.forEach(x=>L.push('Hỏi: '+x[0],'Đáp: '+x[1]));
    const db=S.db||[];if(db.length){L.push('','VIII. DANH BẠ');db.forEach(x=>L.push('- '+x.ten+(x.cv?', '+x.cv:'')+(x.dv?' — '+x.dv:'')+(x.dt?': '+x.dt:'')))}
    res.clear();res.file('so-tay-can-bo-moi.docx',await TC.docx(TC.textBlocks(L.join('\n'))))},res);
  load().then(o=>{S=o;show('gt')});
  const h=()=>{if(!r.isConnected)return document.removeEventListener('tc-online',h);if(tab==='db')show('db')};document.addEventListener('tc-online',h);
}});
})();
