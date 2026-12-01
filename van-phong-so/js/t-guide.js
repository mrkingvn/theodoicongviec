/* Cẩm nang & Hướng dẫn: sổ tay nghiệp vụ, cách thức triển khai, checklist hồ sơ, hỏi đáp, hướng dẫn sử dụng */
(function(){
'use strict';
const {$,$$,esc,el,field:F}=TC;
const add=o=>TC.add({cat:'guide',...o});
const KHOI={dang:'Đảng ủy',hd:'HĐND',cq:'UBND & chuyên môn',mt:'UBMTTQ & đoàn thể'};
const RASOAT_NGAY=180;
const NOTE_CC='Tên văn bản để tra cứu nhanh. Trước khi áp dụng, đối chiếu bản hiện hành (đã sửa đổi, bổ sung) trên Cơ sở dữ liệu quốc gia về văn bản pháp luật và văn bản hướng dẫn của cấp trên.';

/* ---------- Nội dung cẩm nang có sẵn (đơn vị có thể sửa, bổ sung) ---------- */
const S=(viec,ai,han)=>({viec,ai,han});
const BASE=[
 {id:'ttxd',khoi:'cq',lv:'Xây dựng',ten:'Xử lý vi phạm trật tự xây dựng',muc:'Phát hiện sớm, lập hồ sơ đúng trình tự, xử lý dứt điểm công trình vi phạm trên địa bàn.',
  cc:['Luật Xây dựng 2014 (sửa đổi 2020)','Luật Xử lý vi phạm hành chính (bản hợp nhất hiện hành)','Nghị định quy định xử phạt vi phạm hành chính trong hoạt động xây dựng (bản hiện hành)','Quy định phân cấp quản lý trật tự xây dựng của UBND thành phố'],
  b:[S('Tổ kiểm tra / thôn phát hiện, chụp ảnh hiện trạng, xác định chủ đầu tư','Phòng Kinh tế, Trưởng thôn','Ngay khi phát hiện'),S('Lập biên bản vi phạm hành chính, yêu cầu dừng thi công','Công chức được giao, Công an xã phối hợp','Trong ngày'),S('Xác minh tình tiết, giấy phép, quy hoạch, nguồn gốc đất','Phòng Kinh tế','3–5 ngày'),S('Tham mưu quyết định xử phạt, buộc khắc phục hậu quả','Phòng Kinh tế','Trong thời hạn ra quyết định theo luật'),S('Giao quyết định, theo dõi thời hạn tự khắc phục','Phòng Kinh tế, Trưởng thôn','Theo quyết định'),S('Hết hạn không chấp hành: lập phương án, quyết định cưỡng chế','Phòng Kinh tế, Văn phòng','Sau khi hết hạn tự nguyện'),S('Tổ chức cưỡng chế, lập biên bản, lưu hồ sơ, báo cáo cấp trên','Tổ cưỡng chế','Theo phương án')],
  ck:['Biên bản kiểm tra hiện trạng + ảnh chụp có ngày giờ','Biên bản vi phạm hành chính (có chữ ký người vi phạm hoặc người chứng kiến)','Văn bản xác minh (giấy phép, quy hoạch, nguồn gốc đất)','Quyết định xử phạt / áp dụng biện pháp khắc phục','Biên bản giao nhận quyết định','Quyết định cưỡng chế, phương án cưỡng chế (nếu có)','Biên bản cưỡng chế, báo cáo kết quả'],
  loi:['Lập biên bản sai thẩm quyền hoặc thiếu người chứng kiến','Để quá thời hạn ra quyết định xử phạt','Không theo dõi hạn tự khắc phục nên công trình hoàn thiện mới xử lý','Không thông báo cho đơn vị cung cấp điện, nước, vật liệu theo quy định'],
  mau:[['BB','Biên bản vi phạm hành chính về trật tự xây dựng'],['QD','Quyết định xử phạt vi phạm hành chính'],['CV','Về việc yêu cầu dừng thi công công trình vi phạm']]},
 {id:'hgdd',khoi:'cq',lv:'Đất đai',ten:'Hòa giải tranh chấp đất đai tại UBND xã',muc:'Tổ chức hòa giải tranh chấp đất đai đúng thành phần, đúng thời hạn trước khi các bên đưa ra cơ quan có thẩm quyền giải quyết.',
  cc:['Luật Đất đai 2024 (điều khoản về hòa giải tranh chấp đất đai)','Nghị định hướng dẫn thi hành Luật Đất đai (bản hiện hành)','Luật Hòa giải ở cơ sở 2013'],
  b:[S('Tiếp nhận đơn yêu cầu hòa giải, vào sổ, kiểm tra thẩm quyền','Văn phòng / bộ phận một cửa','Ngày nhận đơn'),S('Thành lập Hội đồng hòa giải, phân công thẩm tra','Lãnh đạo UBND, Phòng Kinh tế','Ngay sau khi nhận đơn'),S('Thẩm tra, xác minh: hồ sơ địa chính, nguồn gốc, quá trình sử dụng; làm việc riêng với các bên','Công chức địa chính','Trong thời hạn hòa giải'),S('Tổ chức buổi hòa giải có đủ các bên và thành viên Hội đồng','Hội đồng hòa giải','Trong thời hạn luật định'),S('Lập biên bản hòa giải thành / không thành, gửi các bên','Hội đồng hòa giải','Ngay khi kết thúc'),S('Hòa giải thành có thay đổi ranh giới, người sử dụng: hướng dẫn thủ tục đăng ký biến động','Phòng Kinh tế','Sau hòa giải'),S('Lưu hồ sơ, cập nhật sổ theo dõi tranh chấp','Phòng Kinh tế','Sau hòa giải')],
  ck:['Đơn yêu cầu hòa giải','Quyết định thành lập Hội đồng hòa giải','Giấy tờ về quyền sử dụng đất các bên cung cấp','Trích lục bản đồ, hồ sơ địa chính','Biên bản làm việc, xác minh','Giấy mời các bên','Biên bản hòa giải (thành/không thành) có chữ ký các bên và Hội đồng'],
  loi:['Hội đồng thiếu thành phần (Mặt trận, người có uy tín...)','Biên bản không ghi rõ nội dung đã thỏa thuận, không ghi ý kiến các bên','Quá thời hạn hòa giải','Hòa giải những việc không thuộc thẩm quyền'],
  mau:[['QD','Thành lập Hội đồng hòa giải tranh chấp đất đai'],['GM','Mời tham dự buổi hòa giải tranh chấp đất đai'],['BB','Biên bản hòa giải tranh chấp đất đai']]},
 {id:'dtc',khoi:'cq',lv:'Tài chính',ten:'Theo dõi dự án đầu tư công và giải ngân',muc:'Bảo đảm dự án cấp xã làm chủ đầu tư đúng trình tự, giải ngân đúng tiến độ kế hoạch vốn được giao.',
  cc:['Luật Đầu tư công 2024','Luật Xây dựng 2014 (sửa đổi 2020)','Nghị định về quản lý chi phí, hợp đồng xây dựng (bản hiện hành)','Kế hoạch đầu tư công trung hạn, hằng năm được HĐND thông qua'],
  b:[S('Lập danh mục, trình chủ trương đầu tư','Phòng Kinh tế','Theo kế hoạch năm'),S('Lập, thẩm định, phê duyệt dự án / báo cáo kinh tế - kỹ thuật','Phòng Kinh tế, đơn vị tư vấn','Sau khi có chủ trương'),S('Lựa chọn nhà thầu, ký hợp đồng','Ban quản lý / Phòng Kinh tế','Theo kế hoạch lựa chọn nhà thầu'),S('Giám sát thi công, nghiệm thu từng giai đoạn','Phòng Kinh tế, giám sát cộng đồng','Suốt quá trình'),S('Lập hồ sơ thanh toán, giải ngân qua Kho bạc','Phòng Kinh tế, kế toán','Hằng tháng'),S('Báo cáo tiến độ giải ngân, kiến nghị điều chuyển vốn','Phòng Kinh tế','Hằng tháng / quý'),S('Quyết toán dự án hoàn thành','Phòng Kinh tế, kế toán','Theo thời hạn quyết toán')],
  ck:['Quyết định chủ trương đầu tư','Quyết định phê duyệt dự án / BCKTKT','Kế hoạch lựa chọn nhà thầu, kết quả lựa chọn','Hợp đồng, bảo lãnh','Nhật ký thi công, biên bản nghiệm thu','Hồ sơ đề nghị thanh toán từng lần','Báo cáo quyết toán'],
  loi:['Giải ngân dồn vào cuối năm','Khối lượng phát sinh không có phê duyệt','Hồ sơ nghiệm thu thiếu chữ ký, thiếu bản vẽ hoàn công','Không báo cáo kịp để điều chuyển vốn'],
  mau:[['BC','Báo cáo tiến độ thực hiện và giải ngân vốn đầu tư công'],['TTr','Về việc phê duyệt chủ trương đầu tư dự án']]},
 {id:'pctt',khoi:'cq',lv:'Nông nghiệp',ten:'Phòng, chống thiên tai trước mùa mưa bão',muc:'Chủ động phương án "4 tại chỗ", kiện toàn Ban chỉ huy, sẵn sàng ứng phó và khắc phục hậu quả.',
  cc:['Luật Phòng, chống thiên tai 2013 (sửa đổi 2020)','Văn bản chỉ đạo của Ban Chỉ huy phòng thủ dân sự / PCTT thành phố'],
  b:[S('Kiện toàn Ban chỉ huy, phân công thành viên phụ trách thôn','Văn phòng, Phòng Kinh tế','Đầu năm'),S('Rà soát khu vực xung yếu, hộ dân cần sơ tán','Phòng Kinh tế, Trưởng thôn','Trước mùa mưa'),S('Xây dựng, cập nhật phương án ứng phó theo cấp độ rủi ro','Phòng Kinh tế','Trước mùa mưa'),S('Chuẩn bị vật tư, phương tiện, lực lượng xung kích','Quân sự, Công an, các thôn','Trước mùa mưa'),S('Diễn tập / tập huấn','Ban chỉ huy','Theo kế hoạch'),S('Trực ban, báo cáo khi có thiên tai','Ban chỉ huy','Khi có cảnh báo'),S('Thống kê thiệt hại, đề xuất hỗ trợ','Phòng Kinh tế, VHXH','Sau thiên tai')],
  ck:['Quyết định kiện toàn Ban chỉ huy','Phương án ứng phó','Danh sách hộ cần sơ tán, điểm sơ tán','Danh mục vật tư, phương tiện','Lịch trực ban','Mẫu báo cáo nhanh thiệt hại'],
  loi:['Phương án không cập nhật theo thực tế','Không có danh sách liên lạc khẩn','Báo cáo thiệt hại chậm, thiếu số liệu'],
  mau:[['QD','Kiện toàn Ban Chỉ huy phòng, chống thiên tai và tìm kiếm cứu nạn'],['KH','Phòng, chống thiên tai năm …']]},
 {id:'tgxh',khoi:'cq',lv:'Chính sách xã hội',ten:'Xét duyệt trợ cấp xã hội hằng tháng',muc:'Giải quyết đúng đối tượng, đủ hồ sơ, đúng thời hạn; chi trả kịp thời.',
  cc:['Nghị định về chính sách trợ giúp xã hội đối với đối tượng bảo trợ xã hội (bản hiện hành)','Hướng dẫn của Sở Y tế / cơ quan quản lý lĩnh vực bảo trợ xã hội'],
  b:[S('Tiếp nhận tờ khai, giấy tờ kèm theo','Bộ phận một cửa','Ngày nhận'),S('Xem xét, xác minh hồ sơ; niêm yết công khai theo quy định','Phòng Văn hóa - Xã hội','Theo thời hạn thủ tục'),S('Tổng hợp, tham mưu quyết định trợ cấp','Phòng Văn hóa - Xã hội','Sau niêm yết'),S('Ban hành quyết định, trả kết quả','Lãnh đạo UBND, một cửa','Đúng hẹn'),S('Lập danh sách chi trả, phối hợp đơn vị chi trả','Phòng VHXH','Hằng tháng'),S('Rà soát định kỳ, điều chỉnh, thôi hưởng','Phòng VHXH','Định kỳ')],
  ck:['Tờ khai đề nghị trợ giúp xã hội','Giấy tờ chứng minh đối tượng','Biên bản / kết quả xác minh','Biên bản niêm yết công khai','Quyết định hưởng trợ cấp','Danh sách chi trả có ký nhận'],
  loi:['Không niêm yết công khai đủ thời gian','Chậm điều chỉnh khi đối tượng thay đổi, chết, chuyển đi','Nhầm mức hệ số'],
  mau:[['QD','Về việc trợ cấp xã hội hằng tháng'],['TB','Niêm yết danh sách đề nghị hưởng trợ cấp xã hội']]},
 {id:'hngheo',khoi:'cq',lv:'Chính sách xã hội',ten:'Rà soát hộ nghèo, hộ cận nghèo hằng năm',muc:'Xác định đúng, đủ hộ nghèo, cận nghèo theo chuẩn nghèo đa chiều làm căn cứ thực hiện chính sách.',
  cc:['Nghị định quy định chuẩn nghèo đa chiều giai đoạn hiện hành','Thông tư hướng dẫn quy trình rà soát hộ nghèo, hộ cận nghèo của Bộ quản lý lĩnh vực','Kế hoạch rà soát của UBND thành phố'],
  b:[S('Ban hành kế hoạch, thành lập Ban chỉ đạo rà soát','Phòng VHXH','Theo kế hoạch cấp trên'),S('Tập huấn điều tra viên, rà soát viên','Phòng VHXH','Trước khi rà soát'),S('Lập danh sách hộ đề nghị rà soát; thu thập thông tin theo phiếu','Rà soát viên, Trưởng thôn','Theo kế hoạch'),S('Họp dân thống nhất kết quả, lập biên bản','Thôn','Sau thu phiếu'),S('Niêm yết công khai, giải quyết khiếu nại','UBND xã','Theo quy định'),S('Tổng hợp, báo cáo kết quả, công nhận danh sách','Phòng VHXH, lãnh đạo UBND','Theo kế hoạch')],
  ck:['Kế hoạch rà soát','Quyết định thành lập Ban chỉ đạo','Phiếu thu thập thông tin từng hộ','Biên bản họp dân từng thôn','Biên bản niêm yết','Báo cáo kết quả, quyết định công nhận'],
  loi:['Bình xét theo cảm tính, không theo chỉ số','Không họp dân hoặc biên bản họp thiếu','Số liệu thôn và xã chênh lệch'],
  mau:[['KH','Rà soát hộ nghèo, hộ cận nghèo năm …'],['BC','Kết quả rà soát hộ nghèo, hộ cận nghèo năm …']]},
 {id:'tdkt',khoi:'cq',lv:'Nội vụ',ten:'Thi đua, khen thưởng cuối năm',muc:'Bình xét đúng tiêu chuẩn, đủ hồ sơ, gửi cấp trên đúng hạn.',
  cc:['Luật Thi đua, khen thưởng 2022','Nghị định quy định chi tiết Luật Thi đua, khen thưởng (bản hiện hành)','Hướng dẫn thi đua, khen thưởng của thành phố năm hiện hành'],
  b:[S('Phát động thi đua, đăng ký danh hiệu đầu năm','Văn phòng / Nội vụ','Đầu năm'),S('Hướng dẫn tiêu chuẩn, thời hạn nộp hồ sơ','Nội vụ','Cuối năm'),S('Các đơn vị bình xét, lập biên bản','Các phòng, ban, thôn','Theo hướng dẫn'),S('Họp Hội đồng thi đua, khen thưởng xã','Hội đồng TĐKT','Sau khi tổng hợp'),S('Hoàn thiện hồ sơ: tờ trình, biên bản, báo cáo thành tích','Nội vụ','Trước hạn cấp trên'),S('Ban hành quyết định khen thưởng cấp xã; gửi hồ sơ đề nghị cấp trên','Lãnh đạo UBND, Nội vụ','Theo hạn'),S('Tổ chức trao thưởng, lưu hồ sơ','Văn phòng','Tổng kết năm')],
  ck:['Bản đăng ký thi đua','Biên bản bình xét của đơn vị','Biên bản họp Hội đồng TĐKT','Tờ trình đề nghị khen thưởng','Báo cáo thành tích (có xác nhận)','Danh sách trích ngang'],
  loi:['Báo cáo thành tích chung chung, không có số liệu','Thiếu biên bản bình xét, kiểm phiếu','Nộp quá hạn cấp trên'],
  mau:[['TTr','Về việc đề nghị khen thưởng năm …'],['BB','Biên bản họp Hội đồng Thi đua - Khen thưởng'],['QD','Về việc khen thưởng năm …']]},
 {id:'vbden',khoi:'cq',lv:'Văn phòng',ten:'Tiếp nhận và xử lý văn bản đến',muc:'Không để sót, chậm văn bản chỉ đạo; giao đúng người, theo dõi đến khi hoàn thành.',
  cc:['Nghị định 30/2020/NĐ-CP về công tác văn thư','Quy chế làm việc của UBND xã'],
  b:[S('Tiếp nhận, đăng ký văn bản đến (số đến, ngày đến)','Văn thư','Trong ngày'),S('Trình lãnh đạo cho ý kiến phân phối, chỉ đạo','Văn thư, Chánh Văn phòng','Trong ngày / sáng hôm sau'),S('Chuyển văn bản cho đơn vị chủ trì, phối hợp','Văn thư','Ngay khi có ý kiến'),S('Đơn vị chủ trì lập kế hoạch triển khai, giao việc','Đơn vị chủ trì','Theo yêu cầu văn bản'),S('Theo dõi, đôn đốc tiến độ','Văn phòng','Hằng tuần'),S('Báo cáo kết quả, đóng hồ sơ công việc','Đơn vị chủ trì','Trước hạn')],
  ck:['Sổ (hoặc phần mềm) đăng ký văn bản đến','Phiếu trình / ý kiến chỉ đạo','Văn bản giao nhiệm vụ','Báo cáo kết quả gửi cấp trên','Hồ sơ công việc lập theo danh mục'],
  loi:['Văn bản khẩn không được trình ngay','Giao việc miệng, không có hạn','Không theo dõi văn bản có yêu cầu báo cáo'],
  mau:[['CV','Về việc triển khai thực hiện Văn bản số … của …'],['KH','Triển khai thực hiện …']]},
 {id:'tcd',khoi:'cq',lv:'Tư pháp',ten:'Tiếp công dân, xử lý đơn thư',muc:'Tiếp công dân đúng lịch, phân loại đơn đúng, trả lời đúng hạn, không để đơn tồn đọng.',
  cc:['Luật Tiếp công dân 2013','Luật Khiếu nại 2011','Luật Tố cáo 2018','Quy định về xử lý đơn của Thanh tra Chính phủ (bản hiện hành)'],
  b:[S('Niêm yết lịch tiếp công dân, nội quy','Văn phòng','Đầu năm / khi thay đổi'),S('Tiếp công dân, ghi sổ, nhận đơn','Lãnh đạo UBND, cán bộ tiếp dân','Theo lịch'),S('Phân loại đơn: khiếu nại, tố cáo, kiến nghị, phản ánh; xác định thẩm quyền','Tư pháp / Văn phòng','Theo thời hạn xử lý đơn'),S('Thụ lý hoặc hướng dẫn, chuyển đơn đúng cơ quan','Tư pháp','Theo thời hạn'),S('Xác minh, giải quyết, đối thoại (nếu có)','Đơn vị được giao','Theo thời hạn luật định'),S('Ban hành văn bản trả lời / quyết định giải quyết','Lãnh đạo UBND','Đúng hạn'),S('Cập nhật sổ theo dõi, báo cáo định kỳ','Tư pháp','Hằng tháng')],
  ck:['Sổ tiếp công dân','Đơn và tài liệu kèm theo','Phiếu chuyển / hướng dẫn','Biên bản làm việc, xác minh','Văn bản trả lời / quyết định giải quyết','Sổ theo dõi xử lý đơn'],
  loi:['Nhầm loại đơn dẫn tới sai trình tự','Quá thời hạn thụ lý, giải quyết','Không lưu biên bản tiếp dân'],
  mau:[['TB','Lịch tiếp công dân của Chủ tịch UBND xã'],['CV','Trả lời đơn của công dân']]},
 {id:'motcua',khoi:'cq',lv:'Hành chính công',ten:'Tiếp nhận, trả kết quả thủ tục hành chính',muc:'Tiếp nhận đúng, đủ hồ sơ; trả kết quả đúng hẹn; xin lỗi khi trễ hạn.',
  cc:['Nghị định về thực hiện thủ tục hành chính theo cơ chế một cửa, một cửa liên thông (bản hiện hành)','Quyết định công bố danh mục thủ tục hành chính cấp xã của UBND thành phố'],
  b:[S('Hướng dẫn, kiểm tra thành phần hồ sơ theo danh mục công bố','Bộ phận một cửa','Khi tiếp nhận'),S('Tiếp nhận, cấp phiếu hẹn, cập nhật hệ thống','Bộ phận một cửa','Ngay khi nhận'),S('Chuyển hồ sơ cho công chức chuyên môn','Bộ phận một cửa','Trong ngày'),S('Thẩm định, trình ký','Phòng chuyên môn','Trong thời hạn thủ tục'),S('Trả kết quả, thu phí, lệ phí (nếu có)','Bộ phận một cửa','Đúng hẹn'),S('Hồ sơ trễ hạn: văn bản xin lỗi, hẹn lại','Đơn vị làm trễ','Trước ngày hẹn'),S('Báo cáo tình hình giải quyết TTHC','Trung tâm PVHCC','Định kỳ')],
  ck:['Phiếu kiểm soát quá trình giải quyết','Giấy tiếp nhận và hẹn trả kết quả','Phiếu yêu cầu bổ sung (nếu có)','Văn bản xin lỗi và hẹn lại (nếu trễ)','Sổ theo dõi trả kết quả'],
  loi:['Yêu cầu thêm giấy tờ ngoài danh mục công bố','Yêu cầu bổ sung nhiều lần','Không xin lỗi bằng văn bản khi trễ hạn'],
  mau:[['CV','Xin lỗi và hẹn lại thời gian trả kết quả giải quyết hồ sơ']]},
 {id:'hop',khoi:'cq',lv:'Văn phòng',ten:'Chuẩn bị và tổ chức cuộc họp',muc:'Cuộc họp đúng thành phần, đủ tài liệu, có kết luận và giao việc rõ ràng.',
  cc:['Quy chế làm việc của UBND xã','Quy định về chế độ họp trong hoạt động quản lý hành chính (bản hiện hành)'],
  b:[S('Xác định nội dung, thành phần, thời gian, địa điểm','Văn phòng','Trước 3–5 ngày'),S('Chuẩn bị tài liệu, gửi trước cho đại biểu','Đơn vị chủ trì nội dung','Trước 1–2 ngày'),S('Phát hành giấy mời, đăng lịch công tác','Văn phòng','Trước 3 ngày'),S('Chuẩn bị hội trường, âm thanh, máy chiếu','Văn phòng','Trước 1 ngày'),S('Ghi biên bản cuộc họp','Văn phòng','Trong cuộc họp'),S('Ban hành thông báo kết luận, giao việc','Văn phòng','Trong 1–3 ngày'),S('Theo dõi thực hiện kết luận','Văn phòng','Đến khi hoàn thành')],
  ck:['Chương trình họp','Giấy mời','Tài liệu họp','Danh sách đại biểu dự','Biên bản cuộc họp','Thông báo kết luận'],
  loi:['Tài liệu gửi muộn','Không có thông báo kết luận','Kết luận không ghi đơn vị, thời hạn'],
  mau:[['GM','Mời dự cuộc họp …'],['BB','Biên bản cuộc họp …'],['TB','Kết luận của Chủ tịch UBND xã tại cuộc họp …']]},
 {id:'knd',khoi:'dang',lv:'Xây dựng Đảng',ten:'Kết nạp đảng viên',muc:'Tạo nguồn, bồi dưỡng, thẩm định và kết nạp đúng quy trình, bảo đảm chất lượng.',
  cc:['Điều lệ Đảng Cộng sản Việt Nam','Quy định, Hướng dẫn thi hành Điều lệ Đảng (bản hiện hành)','Hướng dẫn nghiệp vụ công tác đảng viên của Ban Tổ chức Trung ương'],
  b:[S('Chi bộ phân công đảng viên giúp đỡ quần chúng ưu tú','Chi bộ','Khi có nguồn'),S('Quần chúng học lớp bồi dưỡng nhận thức về Đảng','Quần chúng, Trung tâm chính trị','Trước khi làm hồ sơ'),S('Hoàn thiện hồ sơ: đơn, lý lịch, giấy giới thiệu, nhận xét đoàn thể, nơi cư trú','Quần chúng, chi bộ','Theo hướng dẫn'),S('Thẩm tra lý lịch','Chi bộ, Ban Xây dựng Đảng','Theo quy định'),S('Chi bộ xét, biểu quyết, đề nghị cấp ủy cấp trên','Chi bộ','Sau thẩm tra'),S('Đảng ủy xét, ra quyết định kết nạp','Đảng ủy','Theo thẩm quyền'),S('Tổ chức lễ kết nạp; theo dõi, giúp đỡ đảng viên dự bị','Chi bộ','Sau khi có quyết định')],
  ck:['Đơn xin vào Đảng','Lý lịch người xin vào Đảng','Giấy chứng nhận học lớp bồi dưỡng nhận thức về Đảng','Giấy giới thiệu của đảng viên chính thức','Nghị quyết giới thiệu của đoàn thể (nếu có)','Tổng hợp ý kiến nhận xét nơi cư trú','Nghị quyết đề nghị kết nạp của chi bộ','Quyết định kết nạp'],
  loi:['Lý lịch khai thiếu, tẩy xóa','Thẩm tra chưa đủ','Thời hạn các giấy tờ hết hiệu lực','Biên bản chi bộ thiếu số liệu biểu quyết'],
  mau:[['NQ','Đề nghị kết nạp đảng viên'],['BB','Biên bản họp chi bộ xét kết nạp đảng viên']]},
 {id:'kddg',khoi:'dang',lv:'Xây dựng Đảng',ten:'Kiểm điểm, đánh giá, xếp loại cuối năm',muc:'Kiểm điểm thực chất; đánh giá, xếp loại tổ chức đảng và đảng viên đúng tiêu chí, đúng thời hạn.',
  cc:['Quy định của Bộ Chính trị về kiểm điểm và đánh giá, xếp loại chất lượng hằng năm đối với tập thể, cá nhân (bản hiện hành)','Hướng dẫn của Ban Tổ chức Trung ương và cấp ủy cấp trên năm hiện hành'],
  b:[S('Ban hành kế hoạch, hướng dẫn kiểm điểm','Đảng ủy, Ban Xây dựng Đảng','Theo hướng dẫn cấp trên'),S('Cá nhân viết bản kiểm điểm, tự nhận mức xếp loại','Đảng viên','Theo kế hoạch'),S('Chi bộ họp kiểm điểm, góp ý, đề xuất mức xếp loại','Chi bộ','Theo kế hoạch'),S('Lấy ý kiến nhận xét nơi cư trú, cơ quan (nếu có)','Chi bộ','Trước khi họp'),S('Đảng ủy xem xét, quyết định xếp loại','Đảng ủy','Theo kế hoạch'),S('Thông báo kết quả, báo cáo cấp trên','Ban Xây dựng Đảng','Theo hạn')],
  ck:['Kế hoạch kiểm điểm','Bản kiểm điểm cá nhân','Phiếu đánh giá, xếp loại','Biên bản họp chi bộ','Bảng tổng hợp kết quả xếp loại','Báo cáo gửi cấp trên'],
  loi:['Bản kiểm điểm hình thức, không nêu hạn chế','Tỷ lệ xếp loại vượt mức khống chế','Thiếu biên bản kiểm phiếu'],
  mau:[['KH','Kiểm điểm, đánh giá, xếp loại chất lượng tổ chức đảng, đảng viên năm …'],['BC','Kết quả đánh giá, xếp loại chất lượng năm …']]},
 {id:'shcb',khoi:'dang',lv:'Xây dựng Đảng',ten:'Sinh hoạt chi bộ thường kỳ',muc:'Sinh hoạt đúng kỳ, nội dung thiết thực, ra nghị quyết sát thực tế.',
  cc:['Điều lệ Đảng Cộng sản Việt Nam','Hướng dẫn của Ban Tổ chức Trung ương về nâng cao chất lượng sinh hoạt chi bộ (bản hiện hành)'],
  b:[S('Chi ủy họp chuẩn bị nội dung, dự thảo nghị quyết','Chi ủy','Trước 3–5 ngày'),S('Thông báo thời gian, nội dung cho đảng viên','Bí thư chi bộ','Trước 2–3 ngày'),S('Tiến hành sinh hoạt: đánh giá kết quả, phương hướng; chuyên đề (theo kỳ)','Chi bộ','Định kỳ hằng tháng'),S('Thông qua nghị quyết, biểu quyết','Chi bộ','Cuối buổi'),S('Ghi sổ biên bản, theo dõi thu đảng phí','Chi ủy','Trong buổi'),S('Theo dõi thực hiện nghị quyết','Chi ủy','Đến kỳ sau')],
  ck:['Sổ biên bản sinh hoạt chi bộ','Nghị quyết chi bộ tháng','Sổ thu nộp đảng phí','Danh sách đảng viên vắng mặt có lý do'],
  loi:['Sinh hoạt hình thức, chỉ đọc văn bản','Nghị quyết chung chung, không phân công','Không ghi ý kiến thảo luận'],
  mau:[['NQ','Nghị quyết chi bộ tháng …'],['BB','Biên bản sinh hoạt chi bộ tháng …']]},
 {id:'gsmt',khoi:'mt',lv:'Giám sát, phản biện',ten:'Giám sát và phản biện xã hội của Mặt trận',muc:'Lựa chọn nội dung trúng, tổ chức giám sát, phản biện đúng quy trình, theo dõi kiến nghị.',
  cc:['Luật Mặt trận Tổ quốc Việt Nam (bản sửa đổi hiện hành)','Quy chế giám sát và phản biện xã hội của Mặt trận Tổ quốc Việt Nam và các đoàn thể chính trị - xã hội'],
  b:[S('Lựa chọn nội dung, xây dựng chương trình giám sát năm','Ban Thường trực UBMTTQ','Đầu năm'),S('Ban hành quyết định, kế hoạch giám sát; thành lập đoàn','Ban Thường trực','Trước khi giám sát'),S('Thông báo cho đối tượng được giám sát','Ban Thường trực','Trước ít nhất vài ngày'),S('Tổ chức giám sát: nghe báo cáo, kiểm tra thực tế','Đoàn giám sát','Theo kế hoạch'),S('Báo cáo kết quả, văn bản kiến nghị','Đoàn giám sát','Sau giám sát'),S('Theo dõi việc tiếp thu, giải quyết kiến nghị','Ban Thường trực','Theo thời hạn trả lời')],
  ck:['Chương trình giám sát năm','Quyết định thành lập đoàn giám sát','Kế hoạch giám sát','Văn bản thông báo','Biên bản làm việc','Báo cáo kết quả, văn bản kiến nghị'],
  loi:['Nội dung giám sát dàn trải','Không theo dõi kết quả trả lời kiến nghị'],
  mau:[['KH','Giám sát việc …'],['BC','Kết quả giám sát …']]},
 {id:'quyvnn',khoi:'mt',lv:'An sinh',ten:'Quỹ "Vì người nghèo"',muc:'Vận động, quản lý, sử dụng quỹ đúng mục đích, công khai, minh bạch.',
  cc:['Quy định về Quỹ "Vì người nghèo" của Ủy ban Trung ương MTTQ Việt Nam (bản hiện hành)','Quy chế quản lý quỹ của địa phương'],
  b:[S('Phát động vận động ủng hộ (tháng cao điểm)','UBMTTQ','Theo kế hoạch'),S('Tiếp nhận, ghi sổ, nộp tài khoản quỹ','Kế toán Mặt trận','Ngay khi nhận'),S('Bình xét đối tượng hỗ trợ ở thôn, khu dân cư','Ban công tác Mặt trận','Theo đợt'),S('Ban vận động quỹ xét duyệt, quyết định hỗ trợ','Ban vận động','Theo đợt'),S('Chi hỗ trợ có ký nhận','Kế toán','Theo quyết định'),S('Công khai thu chi, báo cáo cấp trên','UBMTTQ','Định kỳ')],
  ck:['Kế hoạch vận động','Sổ thu, biên lai','Biên bản bình xét ở thôn','Quyết định hỗ trợ','Danh sách ký nhận','Bảng công khai thu chi'],
  loi:['Không công khai thu chi','Hỗ trợ không qua bình xét'],
  mau:[['TB','Công khai thu, chi Quỹ "Vì người nghèo" năm …']]},
 {id:'kyhop',khoi:'hd',lv:'HĐND, kỳ họp',ten:'Chuẩn bị và tổ chức kỳ họp HĐND',muc:'Kỳ họp đúng luật: tài liệu đủ, thẩm tra kỹ, nghị quyết ban hành đúng thể thức và thời hạn.',
  cc:['Luật Tổ chức chính quyền địa phương (bản hiện hành)','Luật Hoạt động giám sát của Quốc hội và HĐND (bản hiện hành)','Luật Ban hành văn bản quy phạm pháp luật (bản hiện hành)','Nội quy kỳ họp HĐND'],
  b:[S('Thường trực HĐND dự kiến nội dung, thời gian kỳ họp','Thường trực HĐND','Trước kỳ họp'),S('Đề nghị UBND chuẩn bị tờ trình, dự thảo nghị quyết, báo cáo','Thường trực HĐND','Theo kế hoạch'),S('Tổ chức tiếp xúc cử tri trước kỳ họp','Thường trực HĐND, Mặt trận','Trước kỳ họp'),S('Các Ban thẩm tra tờ trình, dự thảo','Ban KT-NS, Ban VH-XH','Trước kỳ họp'),S('Gửi tài liệu cho đại biểu, ban hành quyết định triệu tập','Thường trực HĐND','Đúng thời hạn luật định'),S('Tổ chức kỳ họp: báo cáo, thảo luận, chất vấn, biểu quyết','HĐND','Theo chương trình'),S('Hoàn thiện, ký chứng thực nghị quyết; gửi, công khai','Chủ tịch HĐND, Văn phòng','Theo thời hạn'),S('Báo cáo kết quả kỳ họp, theo dõi thực hiện nghị quyết','Thường trực HĐND','Sau kỳ họp')],
  ck:['Kế hoạch tổ chức kỳ họp','Quyết định triệu tập kỳ họp','Chương trình kỳ họp','Tờ trình, dự thảo nghị quyết của UBND','Báo cáo thẩm tra của các Ban','Báo cáo tổng hợp ý kiến, kiến nghị cử tri','Biên bản kỳ họp, kết quả biểu quyết','Nghị quyết đã ký'],
  loi:['Gửi tài liệu cho đại biểu chậm','Dự thảo nghị quyết không qua thẩm tra','Biên bản thiếu kết quả biểu quyết từng nghị quyết'],
  mau:[['CTr','Chương trình kỳ họp thứ …'],['BCTT','Thẩm tra Tờ trình số … của UBND xã'],['NQ','Về …']]},
 {id:'txct',khoi:'hd',lv:'HĐND, kỳ họp',ten:'Tiếp xúc cử tri và theo dõi kiến nghị',muc:'Tổng hợp đầy đủ ý kiến cử tri, chuyển đúng cơ quan, theo dõi trả lời tới cùng.',
  cc:['Luật Tổ chức chính quyền địa phương (bản hiện hành)','Nghị quyết liên tịch về tổ chức hội nghị cử tri / tiếp xúc cử tri (bản hiện hành)'],
  b:[S('Thường trực HĐND phối hợp Mặt trận xây dựng kế hoạch tiếp xúc cử tri','Thường trực HĐND, UBMTTQ','Trước kỳ họp'),S('Thông báo thời gian, địa điểm cho cử tri','Thôn, Mặt trận','Trước vài ngày'),S('Tổ chức tiếp xúc, ghi biên bản ý kiến','Tổ đại biểu','Theo lịch'),S('Tổng hợp, phân loại kiến nghị theo thẩm quyền','Văn phòng HĐND','Sau tiếp xúc'),S('Chuyển kiến nghị cho UBND, cơ quan cấp trên','Thường trực HĐND','Trước kỳ họp'),S('Theo dõi, báo cáo kết quả trả lời tại kỳ họp sau','Thường trực HĐND','Kỳ họp sau')],
  ck:['Kế hoạch tiếp xúc cử tri','Biên bản tiếp xúc từng điểm','Bảng tổng hợp kiến nghị phân loại theo cơ quan','Văn bản chuyển kiến nghị','Báo cáo kết quả trả lời'],
  loi:['Ghi ý kiến chung chung, không rõ địa chỉ cử tri','Không theo dõi kiến nghị đã chuyển'],
  mau:[['KH','Tổ chức tiếp xúc cử tri trước kỳ họp thứ …'],['BC','Tổng hợp ý kiến, kiến nghị của cử tri']]}
];

/* ---------- nạp dữ liệu theo đơn vị ---------- */
const GD=window.TC_GUIDE_DATA||{DV:[],P:[],MAP:{},KHUNG:{}};
BASE.forEach(p=>{p.dv=GD.MAP[p.id]||p.dv||'';Object.assign(p,(GD.EXTRA||{})[p.id]||{})});BASE.push(...GD.P);
const DV=GD.DV;const dvName=id=>(DV.find(d=>d.id===id)||{}).ten||'';
const dvOpts=(sel,all)=>(all?`<option value="">Tất cả cơ quan, đơn vị</option>`:'')+Object.entries(KHOI).map(([k,v])=>`<optgroup label="${esc(v)}">${all?`<option value="k:${k}" ${sel==='k:'+k?'selected':''}>— Cả khối ${esc(v)}</option>`:''}${DV.filter(d=>d.khoi===k).map(d=>`<option value="${d.id}" ${sel===d.id?'selected':''}>${esc(d.ten)}</option>`).join('')}</optgroup>`).join('');
TC.guideUnits=DV;
/* ---------- kho dữ liệu: bản có sẵn + bản chung (trực tuyến) + bản sửa/bổ sung của đơn vị ---------- */
let CUSTOM=null;
async function pages(){if(!CUSTOM)CUSTOM=await TC.store.list('camnang');const m=new Map(BASE.map(p=>[p.id,{...p,goc:1}]));for(const c of (TC.camnangChung?await TC.camnangChung():[])){if(c.xoa)m.delete(c.id);else m.set(c.id,{...(m.get(c.id)||{}),...c,chung:1})}for(const c of CUSTOM){if(c.xoa)m.delete(c.id);else m.set(c.id,{...(m.get(c.id)||{}),...c,sua:1})}return [...m.values()]}
async function savePage(p){const o={...p};delete o.goc;delete o.sua;o.raSoat=TC.today();await TC.store.put('camnang',o);CUSTOM=null}
TC.camnang={pages,BASE,savePage,reset:()=>{CUSTOM=null}};
const old=p=>{const d=p.raSoat?new Date(p.raSoat):null;return !d||(Date.now()-d)/864e5>RASOAT_NGAY};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const pageText=p=>`# ${p.ten} (${dvName(p.dv)||KHOI[p.khoi]||''} · ${p.lv})\nMục đích: ${p.muc}\nCăn cứ: ${(p.cc||[]).join('; ')}\nCác bước:\n${(p.b||[]).map((s,i)=>`${i+1}. ${s.viec} — ${s.ai} — ${s.han}`).join('\n')}\nHồ sơ cần có: ${(p.ck||[]).join('; ')}\nLỗi hay gặp: ${(p.loi||[]).join('; ')}`;
function openMau(p,m){const pf=TC.profiles().find(x=>x.kind===p.khoi)||TC.P();TC.prefill={profile:pf.id,loai:m[0],trichyeu:m[1],noidung:''};TC.go('vbhc')}

const CSS=`.cn-list{display:grid;gap:10px}.cn-it{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer;text-align:left;width:100%;font:inherit;color:inherit}.cn-it:hover{border-color:var(--red)}
.cn-it b{display:block}.cn-it small{color:var(--mute)}.cn-steps{counter-reset:s;list-style:none;padding:0;margin:0;display:grid;gap:8px}.cn-steps li{counter-increment:s;display:grid;grid-template-columns:32px 1fr;gap:10px;align-items:start}
.cn-steps li::before{content:counter(s);width:28px;height:28px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px}.cn-steps small{color:var(--mute);display:block}
.cn-tag{display:inline-block;font-size:12px;border-radius:99px;padding:2px 9px;background:var(--tint);color:var(--red2);margin:0 4px 4px 0}.cn-warn{background:light-dark(#fff4dc,#2a2210);color:light-dark(#7a5300,#f0c870)}
.cn-ck label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line)}.cn-ck input{margin-top:3px;width:18px;height:18px}
.cn-bar{height:8px;border-radius:5px;background:var(--tint);overflow:hidden}.cn-bar i{display:block;height:100%;background:var(--red)}
.tk-tb{width:100%;min-width:680px;border-collapse:collapse}.tk-tb td,.tk-tb th{border:1px solid var(--line);padding:6px;vertical-align:top;font-size:14px}.tk-tb input,.tk-tb textarea{width:100%;border:0;background:transparent;font:inherit;color:inherit;min-height:0;padding:2px}
.tour-tip{position:fixed;z-index:9999;max-width:320px;background:var(--card);color:var(--ink);border:2px solid var(--red);border-radius:14px;padding:14px;box-shadow:0 10px 30px #0004}.tour-hi{outline:3px solid var(--gold)!important;outline-offset:3px;border-radius:10px;position:relative;z-index:9998}
.cn-vd{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px;background:var(--card)}.cn-vd summary{cursor:pointer}.cn-vd pre{white-space:pre-wrap;font-family:var(--serif,Tinos,serif);font-size:15px;line-height:1.55;background:var(--tint);padding:12px;border-radius:10px;max-height:420px;overflow:auto}.cn-bm{margin-bottom:14px}
.faq details{border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px;background:var(--card)}.faq summary{font-weight:600;cursor:pointer}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);

/* ================= 1. SỔ TAY NGHIỆP VỤ ================= */
add({id:'camnang',name:'Sổ tay nghiệp vụ',desc:'Quy trình từng việc theo lĩnh vực: căn cứ, các bước, ai làm, thời hạn, mẫu văn bản, lỗi hay gặp',icon:'book',hot:1,kw:'cam nang huong dan quy trinh nghiep vu so tay',open(r){
  r.innerHTML='';const box=el(`<div><div class="panel"><div class="row"><input type="search" id="cn-s" placeholder="Tìm việc: đất đai, kết nạp đảng, kỳ họp…" style="flex:1;min-width:200px"><select id="cn-k" style="max-width:100%">${dvOpts('',1)}</select><button class="btn alt sm" id="cn-new" type="button">+ Thêm trang</button><button class="btn alt sm" id="cn-exp" type="button">Chia sẻ (xuất file)</button><label class="btn alt sm" for="cn-imp">Nhập file</label><input type="file" id="cn-imp" accept=".json" hidden></div><p class="note">${esc(NOTE_CC)}</p></div><div id="cn-v" style="margin-top:14px"></div><div class="outw"></div></div>`);r.append(box);
  const q=s=>$(s,box);const res=TC.out(q('.outw'));res.tool='Sổ tay nghiệp vụ';
  const pk=TC.P().kind;if(KHOI[pk])q('#cn-k').value='k:'+pk;if(TC.cnDv){q('#cn-k').value=TC.cnDv;TC.cnDv=null}
  const card=p=>`<button class="cn-it" type="button" data-id="${esc(p.id)}"><span class="ic">${TC.ic('book')}</span><span><b>${esc(p.ten)}</b><small>${esc(p.lv)} · ${(p.b||[]).length} bước · ${(p.ck||[]).length} giấy tờ${(p.vd||[]).length?' · <span class="cn-tag">có văn bản mẫu</span>':''}${(p.bm||[]).length?' · <span class="cn-tag">có biểu mẫu</span>':''}${p.chung?' · <span class="cn-tag">kho chung</span>':''}${p.sua?' · <span class="cn-tag">đơn vị đã sửa</span>':''}${old(p)?' · <span class="cn-tag cn-warn">cần rà soát căn cứ</span>':''}</small></span></button>`;
  const intro=d=>`<div class="panel" style="margin-bottom:12px"><h2 style="margin:0 0 6px">${esc(d.ten)}</h2><p>${esc(d.gt)}</p>${d.cc?`<p class="note">Căn cứ: ${esc(d.cc)}.</p>`:''}<h3>Nhiệm vụ trọng tâm</h3><ul>${d.nv.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Việc định kỳ</h3><div style="overflow:auto"><table class="tk-tb" style="min-width:520px"><tr><th>Tần suất</th><th>Việc</th><th>Thời điểm</th></tr>${d.dk.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td></tr>`).join('')}</table></div><div class="row" style="margin-top:8px"><a class="btn alt sm" href="#t-dinhky">Mở Lịch việc định kỳ</a></div><p class="note">Nội dung khái quát để tham khảo; đơn vị điều chỉnh theo quy chế làm việc và quyết định phân công của mình.</p></div>`;
  const list=async()=>{const all=await pages();const k=norm(q('#cn-s').value.trim()),f=q('#cn-k').value;
    const inF=p=>!f||(f.startsWith('k:')?p.khoi===f.slice(2):p.dv===f);
    const L=all.filter(p=>inF(p)&&(!k||norm(pageText(p)).includes(k)));
    const units=[...DV.filter(d=>L.some(p=>p.dv===d.id)),...(L.some(p=>!dvName(p.dv))?[{id:'',ten:'Khác (trang đơn vị tự thêm)'}]:[])];
    const one=!f.startsWith('k:')&&f?DV.find(d=>d.id===f):null;
    q('#cn-v').innerHTML=(one&&!k?intro(one):'')+(L.length?units.map(d=>{const ps=L.filter(p=>d.id?p.dv===d.id:!dvName(p.dv)).sort((a,b)=>(a.lv+a.ten).localeCompare(b.lv+b.ten,'vi'));return `<section class="sec"><div class="hd"><h2>${esc(d.ten)} <small class="note">${ps.length} việc</small></h2>${d.id&&!one?`<button class="btn alt sm" type="button" data-dv="${d.id}">Giới thiệu đơn vị</button>`:''}</div><div class="cn-list">${ps.map(card).join('')}</div></section>`}).join(''):'<p class="empty">Không thấy trang phù hợp.</p>');
    $$('.cn-it',box).forEach(b=>b.onclick=()=>show(all.find(p=>p.id===b.dataset.id)));
    $$('[data-dv]',box).forEach(b=>b.onclick=()=>{q('#cn-k').value=b.dataset.dv;list();box.scrollIntoView({block:'start'})})};
  const show=p=>{
    q('#cn-v').innerHTML=`<div class="panel"><div class="row" style="justify-content:space-between"><button class="btn alt sm" id="cn-back" type="button">← Danh sách</button><span class="row"><button class="btn alt sm" id="cn-ck" type="button">Mở checklist hồ sơ</button><button class="btn alt sm" id="cn-tk" type="button">Lập kế hoạch triển khai</button><button class="btn alt sm" id="cn-dx" type="button">Lưu Word</button><button class="btn alt sm" id="cn-ed" type="button">Sửa trang</button>${TC.online&&TC.online.approved()?`<button class="btn alt sm" id="cn-pub" type="button">Đăng lên kho chung</button>`:''}${TC.online&&TC.online.isAdmin()&&p.chung?`<button class="btn alt sm" id="cn-unpub" type="button">Gỡ khỏi kho chung</button>`:''}</span></div>
     <h2 style="margin:12px 0 4px">${esc(p.ten)}</h2><p><span class="cn-tag">${esc(dvName(p.dv)||KHOI[p.khoi]||'')}</span><span class="cn-tag">${esc(p.lv)}</span>${p.chung?`<span class="cn-tag">kho chung${p.nguoiSua?' · '+esc(p.nguoiSua):''}</span>`:''}${p.raSoat?`<span class="cn-tag">rà soát ${esc(p.raSoat.split('-').reverse().join('/'))}</span>`:''}${old(p)?'<span class="cn-tag cn-warn">Quá '+RASOAT_NGAY+' ngày chưa rà soát căn cứ</span>':''}</p>
     <p>${esc(p.muc)}</p>
     <h3>Căn cứ</h3><ul>${(p.cc||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul><p class="note">${esc(NOTE_CC)} <a href="https://vbpl.vn" target="_blank" rel="noopener noreferrer">Mở vbpl.vn</a></p>
     <h3>Các bước thực hiện</h3><ol class="cn-steps">${(p.b||[]).map(s=>`<li><span><b>${esc(s.viec)}</b><small>👤 ${esc(s.ai)} · ⏱ ${esc(s.han)}</small></span></li>`).join('')}</ol>
     <h3 style="margin-top:16px">Hồ sơ cần có</h3><ul>${(p.ck||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
     ${(p.loi||[]).length?`<h3>Lỗi hay gặp</h3><ul>${p.loi.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}
     ${(p.mau||[]).length?`<h3>Mẫu văn bản</h3><div class="row">${p.mau.map((m,i)=>`<button class="btn sm" type="button" data-m="${i}">${esc(m[1])}</button>`).join('')}</div><p class="note">Mở trong công cụ Văn bản hành chính, đúng thể thức của khối ${esc(KHOI[p.khoi]||'')}.</p>`:''}
     ${(p.vd||[]).length?`<h3>Văn bản mẫu điền sẵn</h3>${p.vd.map((v,i)=>`<details class="cn-vd"><summary><b>${esc(v.ten)}</b> <small class="note">${esc(v.ty||'')}</small></summary><pre>${esc(v.nd)}</pre><div class="row"><button class="btn sm" type="button" data-vd="${i}">Soạn văn bản từ mẫu này</button><button class="btn alt sm" type="button" data-vc="${i}">Sao chép nội dung</button></div></details>`).join('')}<p class="note">Thay các chỗ "…" bằng số liệu thật; căn cứ ghi trong mẫu cần đối chiếu bản hiện hành.</p>`:''}
     ${(p.bm||[]).length?`<h3>Biểu mẫu</h3>${p.bm.map((b,i)=>`<div class="cn-bm"><b>${esc(b.ten)}</b><div style="overflow:auto"><table class="tk-tb" style="min-width:560px"><tr>${b.cot.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${(b.vd||[]).map(r=>`<tr>${b.cot.map((c,j)=>`<td>${esc(r[j]??'')}</td>`).join('')}</tr>`).join('')}</table></div><button class="btn alt sm" type="button" data-bm="${i}" style="margin-top:6px">Tải biểu Excel</button></div>`).join('')}`:''}</div>`;
    q('#cn-back').onclick=list;
    $$('[data-m]',q('#cn-v')).forEach(b=>b.onclick=()=>openMau(p,p.mau[+b.dataset.m]));
    $$('[data-vd]',q('#cn-v')).forEach(b=>b.onclick=()=>{const v=p.vd[+b.dataset.vd];const pf=TC.profiles().find(x=>x.kind===p.khoi)||TC.P();TC.prefill={profile:pf.id,loai:v.loai||'CV',trichyeu:v.ty||'',noidung:v.nd||''};TC.go('vbhc')});
    $$('[data-vc]',q('#cn-v')).forEach(b=>b.onclick=()=>TC.copy(p.vd[+b.dataset.vc].nd,b));
    $$('[data-bm]',q('#cn-v')).forEach(b=>b.onclick=()=>TC.busy(b,async()=>{const m=p.bm[+b.dataset.bm];res.clear();res.file(TC.clean(m.ten)+'.xlsx',await TC.xlsxBlob([{name:'Biểu',rows:[[m.ten.toUpperCase()],[TC.P().unitFull||''],[],m.cot,...(m.vd||[]).map(r=>m.cot.map((c,j)=>r[j]??'')),...Array.from({length:15},()=>m.cot.map(()=>''))],cols:m.cot.map(c=>Math.max(8,Math.min(40,c.length+4)))}]))},res));
    q('#cn-ck').onclick=()=>{TC.ckSeed=p.id;TC.go('checklist')};
    q('#cn-tk').onclick=()=>{TC.tkSeed=p;TC.go('trienkhai')};
    q('#cn-ed').onclick=()=>edit(p);
    const pb=q('#cn-pub');if(pb)pb.onclick=()=>TC.busy(pb,async()=>{if(!confirm('Đăng trang này lên kho cẩm nang chung? Mọi cán bộ trong xã sẽ thấy bản này.'))return;await TC.online.publishPage(p);pb.textContent='✓ Đã đăng lên kho chung'},res);
    const ub=q('#cn-unpub');if(ub)ub.onclick=()=>TC.busy(ub,async()=>{if(!confirm('Gỡ trang khỏi kho chung?'))return;await TC.online.unpublish(p.id);list()},res);
    q('#cn-dx').onclick=()=>TC.busy(q('#cn-dx'),async()=>{res.clear();res.file(TC.clean(p.ten)+'.docx',await TC.docx(TC.textBlocks(pageText(p).replace(/^# /,'')).map(b=>({...b,size:13})),{fs:13}))},res);
  };
  const edit=p=>{const f0=q('#cn-k').value;p=p||{id:'u'+TC.uid(),dv:f0&&!f0.startsWith('k:')?f0:'',khoi:TC.P().kind in KHOI?TC.P().kind:'cq',lv:'',ten:'',muc:'',cc:[],b:[],ck:[],loi:[],mau:[]};
    const ta=(id,v)=>`<textarea id="${id}" rows="5">${esc(v)}</textarea>`;
    q('#cn-v').innerHTML=`<div class="panel"><h2>${p.ten?'Sửa trang':'Thêm trang cẩm nang'}</h2>
     <div class="g2">${F('Tên việc',`<input type="text" id="e-ten" value="${esc(p.ten)}">`)}${F('Lĩnh vực',`<input type="text" id="e-lv" value="${esc(p.lv)}" placeholder="VD: Đất đai">`)}</div>
     ${F('Cơ quan, đơn vị',`<select id="e-dv">${dvOpts(p.dv||'',0)}</select>`)}
     ${F('Mục đích',`<input type="text" id="e-muc" value="${esc(p.muc)}">`)}
     ${F('Căn cứ (mỗi dòng 1 văn bản)',ta('e-cc',(p.cc||[]).join('\n')))}
     ${F('Các bước (mỗi dòng: Việc | Ai làm | Thời hạn)',ta('e-b',(p.b||[]).map(s=>[s.viec,s.ai,s.han].join(' | ')).join('\n')))}
     ${F('Hồ sơ cần có (mỗi dòng 1 giấy tờ)',ta('e-ck',(p.ck||[]).join('\n')))}
     ${F('Lỗi hay gặp (mỗi dòng 1 lỗi)',ta('e-loi',(p.loi||[]).join('\n')))}
     ${F('Mẫu văn bản (mỗi dòng: Loại | Trích yếu — loại: CV, QD, KH, BC, TTr, TB, GM, BB, NQ…)',ta('e-mau',(p.mau||[]).map(m=>m.join(' | ')).join('\n')))}
     <div class="row"><button class="btn" id="e-save" type="button">Lưu (đánh dấu đã rà soát hôm nay)</button><button class="btn alt" id="e-cancel" type="button">Huỷ</button>${p.goc||p.sua?`<button class="btn alt" id="e-reset" type="button">${p.goc?'Khôi phục bản gốc':'Xoá trang'}</button>`:''}</div></div>`;
    const lines=id=>q(id).value.split('\n').map(x=>x.trim()).filter(Boolean);
    q('#e-cancel').onclick=list;
    q('#e-save').onclick=async()=>{const dv=q('#e-dv').value;const o={id:p.id,dv,khoi:(DV.find(d=>d.id===dv)||{}).khoi||'cq',lv:q('#e-lv').value.trim()||'Khác',ten:q('#e-ten').value.trim(),muc:q('#e-muc').value.trim(),cc:lines('#e-cc'),b:lines('#e-b').map(l=>{const [viec,ai,han]=l.split('|').map(x=>(x||'').trim());return S(viec,ai||'',han||'')}),ck:lines('#e-ck'),loi:lines('#e-loi'),mau:lines('#e-mau').map(l=>{const [a,b]=l.split('|').map(x=>(x||'').trim());return [a||'CV',b||'']})};
      if(!o.ten){alert('Nhập tên việc.');return}const old_=CUSTOM&&CUSTOM.find(c=>c.id===p.id);if(old_)o.upd=old_.upd;await savePage(o);show((await pages()).find(x=>x.id===o.id))};
    const rs=q('#e-reset');if(rs)rs.onclick=async()=>{if(!confirm(p.goc?'Bỏ các chỉnh sửa, dùng lại bản gốc?':'Xoá trang này?'))return;const c=(await TC.store.list('camnang')).find(x=>x.id===p.id);if(c)await TC.store.del('camnang',c.id);if(!p.goc&&!c){}CUSTOM=null;list()};
  };
  q('#cn-s').oninput=list;q('#cn-k').onchange=list;q('#cn-new').onclick=()=>edit(null);
  q('#cn-exp').onclick=()=>TC.busy(q('#cn-exp'),async()=>{const c=await TC.store.list('camnang');res.clear();res.file('cam-nang-'+TC.clean(TC.P().unitShort||TC.place())+'-'+TC.today()+'.json',new Blob([JSON.stringify({app:'van-phong-so-camnang',v:1,trang:c},null,1)],{type:'application/json'}))},res);
  q('#cn-imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(o.app!=='van-phong-so-camnang'||!Array.isArray(o.trang))throw 0;let n=0;for(const p of o.trang){if(!p||!p.id||!p.ten)continue;await TC.store.put('camnang',{id:String(p.id),dv:DV.some(d=>d.id===p.dv)?p.dv:'',khoi:KHOI[p.khoi]?p.khoi:'cq',lv:String(p.lv||'Khác'),ten:String(p.ten),muc:String(p.muc||''),cc:(p.cc||[]).map(String),b:(p.b||[]).map(s=>S(String(s.viec||''),String(s.ai||''),String(s.han||''))),ck:(p.ck||[]).map(String),loi:(p.loi||[]).map(String),mau:(p.mau||[]).map(m=>[String(m[0]||'CV'),String(m[1]||'')]),raSoat:String(p.raSoat||''),xoa:!!p.xoa});n++}CUSTOM=null;alert('Đã nhập '+n+' trang cẩm nang.');list()}catch(err){alert('File không đúng định dạng cẩm nang.')}};
  if(TC.cnSeed){const id=TC.cnSeed;TC.cnSeed=null;pages().then(a=>{const p=a.find(x=>x.id===id);p?show(p):list()})}else list();
}});

/* ================= 2. CÁCH THỨC TRIỂN KHAI ================= */
const DEPT_MAP=[[/văn phòng/i,'vp'],[/hành chính công|một cửa/i,'hcc'],[/văn hóa|văn hoá|xã hội/i,'vhxh'],[/kinh tế/i,'kt'],[/sự nghiệp/i,'cudvsnc']];
const deptOf=s=>{for(const [re,id] of DEPT_MAP)if(re.test(s||''))return id;return ''};
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+Math.round(n));return x.toISOString().slice(0,10)};
const fmt=s=>s&&/^\d{4}-\d\d-\d\d$/.test(s)?s.split('-').reverse().join('/'):(s||'');
function khung(nhan,han,chu,ph,khoi){
  const span=Math.max(3,Math.round((new Date(han+'T00:00:00')-new Date(nhan+'T00:00:00'))/864e5));
  const T=(GD.KHUNG[khoi]||GD.KHUNG.cq||[]);
  const sub=x=>String(x).replace('{CT}',chu).replace('{PH2}',ph?'; '+ph:'').replace('{PH}',ph);
  return T.map(([viec,ct,phh,f,sp])=>({viec:sub(viec),chuTri:sub(ct),phoiHop:sub(phh),han:f===0?addDays(nhan,Math.min(1,span)):f===1?han:f<0?addDays(han,Math.max(f,-Math.floor(span/4))):addDays(nhan,Math.max(1,span*f)),sanPham:sp}));
}
add({id:'trienkhai',name:'Cách thức triển khai văn bản',desc:'Nhận văn bản cấp trên → các bước, ai chủ trì, mốc thời gian → xuất kế hoạch, giao việc sang app Theo dõi công việc',icon:'flag',hot:1,kw:'trien khai ke hoach giao viec van ban den lien thong',open(r){
  r.innerHTML='';const P=TC.P();const units=[...new Set([...String(P.units||'').split('\n').map(x=>x.trim()).filter(Boolean),...DV.map(d=>d.ten)])];
  const box=el(`<div class="two"><div class="panel"><h3>Văn bản cần triển khai</h3>
   <label class="f">Nội dung / trích yếu văn bản cấp trên<textarea id="k-in" rows="7" placeholder="Dán nội dung văn bản hoặc chọn file…"></textarea></label>
   <div class="row"><label class="btn alt sm" for="k-f">Lấy chữ từ file…</label><input type="file" id="k-f" accept=".pdf,.docx,.txt" hidden><span class="note" id="k-fn"></span></div>
   <div class="g2">${F('Số, ký hiệu văn bản','<input type="text" id="k-so" placeholder="VD: 123/UBND-KT ngày 25/11/2026">')}${F('Cơ quan ban hành','<input type="text" id="k-cq" placeholder="VD: UBND thành phố Bắc Ninh">')}</div>
   ${F('Triển khai theo quy trình của',`<select id="k-kh">${Object.entries(KHOI).map(([k,v])=>`<option value="${k}" ${k===(KHOI[P.kind]?P.kind:'cq')?'selected':''}>${esc(v)}</option>`).join('')}</select>`)}
   <div class="g2">${F('Ngày nhận','<input type="date" id="k-n">')}${F('Hạn hoàn thành / báo cáo','<input type="date" id="k-h">')}</div>
   <div class="g2">${F('Đơn vị chủ trì',`<input type="text" id="k-ct" list="k-ul" placeholder="VD: Phòng Kinh tế"><datalist id="k-ul">${units.map(u=>`<option value="${esc(u)}">`).join('')}</datalist>`)}${F('Đơn vị phối hợp','<input type="text" id="k-ph" list="k-ul" placeholder="VD: Các thôn; Công an xã">')}</div>
   <div class="row"><button class="btn" id="k-go" type="button">Tạo khung triển khai</button><button class="btn alt" id="k-ai" type="button">AI đọc văn bản, đề xuất các bước</button></div><p class="note" id="k-st">"Tạo khung" chạy ngay trên máy theo quy trình chuẩn; "AI" tách từng nhiệm vụ cụ thể trong văn bản (cần khoá AI).</p></div>
   <div class="panel"><div class="row" style="justify-content:space-between"><h3>Các bước triển khai</h3><span class="row"><button class="btn alt sm" id="k-row" type="button">+ Dòng</button></span></div>
   <div style="overflow:auto"><table class="tk-tb"><thead><tr><th>#</th><th style="min-width:200px">Việc</th><th>Chủ trì</th><th>Phối hợp</th><th style="min-width:118px">Hạn</th><th>Sản phẩm</th><th></th></tr></thead><tbody id="k-tb"><tr><td colspan="7" class="note">Nhập thông tin bên trái rồi bấm "Tạo khung triển khai".</td></tr></tbody></table></div>
   <div class="row" style="margin-top:10px"><button class="btn sm" id="k-send" type="button">Giao việc sang app Theo dõi công việc</button><button class="btn alt sm" id="k-todo" type="button">Lưu vào Việc cần làm</button><button class="btn alt sm" id="k-kh" type="button">Soạn Kế hoạch (mẫu chuẩn)</button><button class="btn alt sm" id="k-xl" type="button">Tải Excel</button></div><p class="note" id="k-st2"></p><div class="outw"></div></div></div>`);r.append(box);
  const q=s=>$(s,box);const res=TC.out(q('.outw'));res.tool='Cách thức triển khai';let rows=[];
  q('#k-n').value=TC.today();q('#k-h').value=addDays(TC.today(),14);
  if(TC.tkSeed){const p=TC.tkSeed;TC.tkSeed=null;q('#k-in').value=p.ten+'\n'+p.muc;rows=(p.b||[]).map((s,i,a)=>({viec:s.viec,chuTri:s.ai,phoiHop:'',han:addDays(q('#k-n').value,Math.round(14*(i+1)/a.length)),sanPham:''}));setTimeout(draw)}
  q('#k-f').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;q('#k-fn').textContent='Đang đọc…';try{q('#k-in').value=(await TC.fileText({file:f,name:f.name})).slice(0,60000);q('#k-fn').textContent=f.name;const m=q('#k-in').value.match(/Số:\s*([^\n]{2,40})/);if(m&&!q('#k-so').value)q('#k-so').value=m[1].trim()}catch(err){q('#k-fn').textContent='Không đọc được file: '+err.message}};
  function draw(){q('#k-tb').innerHTML=rows.length?rows.map((x,i)=>`<tr data-i="${i}"><td>${i+1}</td><td><textarea rows="2" data-k="viec">${esc(x.viec)}</textarea></td><td><input data-k="chuTri" value="${esc(x.chuTri)}"></td><td><input data-k="phoiHop" value="${esc(x.phoiHop)}"></td><td><input type="date" data-k="han" value="${esc(/^\d{4}-\d\d-\d\d$/.test(x.han)?x.han:'')}"></td><td><input data-k="sanPham" value="${esc(x.sanPham)}"></td><td><button class="btn alt sm" data-del="${i}" type="button" aria-label="Xoá dòng">✕</button></td></tr>`).join(''):'<tr><td colspan="7" class="note">Chưa có bước nào.</td></tr>';
    $$('#k-tb [data-k]',box).forEach(inp=>inp.oninput=()=>{rows[+inp.closest('tr').dataset.i][inp.dataset.k]=inp.value});
    $$('#k-tb [data-del]',box).forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.del,1);draw()})}
  const need=()=>{if(!q('#k-n').value||!q('#k-h').value){q('#k-st').textContent='Chọn ngày nhận và hạn hoàn thành.';return false}if(q('#k-h').value<q('#k-n').value){q('#k-st').textContent='Hạn hoàn thành phải sau ngày nhận.';return false}return true};
  q('#k-go').onclick=()=>{if(!need())return;rows=khung(q('#k-n').value,q('#k-h').value,q('#k-ct').value.trim()||'Đơn vị chủ trì',q('#k-ph').value.trim(),q('#k-kh').value);draw();q('#k-st').textContent='Đã tạo khung '+rows.length+' bước theo quy trình '+KHOI[q('#k-kh').value]+'. Sửa trực tiếp trong bảng nếu cần.'};
  q('#k-ai').onclick=()=>TC.busy(q('#k-ai'),async()=>{if(!need())return;const t=q('#k-in').value.trim();if(!t){q('#k-st').textContent='Dán nội dung văn bản trước.';return}
    q('#k-st').textContent='AI đang đọc văn bản…';
    const items=await TC.aiJson(`${TC.CTX}\nĐọc văn bản cấp trên dưới đây và lập các bước triển khai cụ thể cho ${P.unitFull}. Ngày nhận ${q('#k-n').value}, hạn hoàn thành ${q('#k-h').value}. Đơn vị chủ trì gợi ý: ${q('#k-ct').value||'(tự đề xuất)'}; phối hợp: ${q('#k-ph').value||'(tự đề xuất)'}. Các đơn vị của cơ quan: ${units.join(', ')}.\nYêu cầu: tách từng nhiệm vụ mà văn bản giao (không bịa nhiệm vụ không có trong văn bản), thêm bước tham mưu ban hành văn bản triển khai ở đầu và bước báo cáo kết quả ở cuối; hạn của mỗi bước nằm trong khoảng ngày nhận – hạn hoàn thành, hoặc theo đúng mốc văn bản yêu cầu.\nChỉ trả về JSON dạng [{"viec":"","chuTri":"","phoiHop":"","han":"yyyy-mm-dd","sanPham":""}].\n\nVĂN BẢN:\n${t.slice(0,50000)}`,{modelTier:'complex'});
    if(!Array.isArray(items)||!items.length)throw new Error('AI không trả về danh sách bước.');
    rows=items.slice(0,40).map(x=>({viec:String(x.viec||''),chuTri:String(x.chuTri||''),phoiHop:String(x.phoiHop||''),han:String(x.han||''),sanPham:String(x.sanPham||'')}));draw();q('#k-st').textContent='AI đề xuất '+rows.length+' bước. Hãy đọc lại, sửa trước khi giao việc.'},res);
  q('#k-row').onclick=()=>{rows.push({viec:'',chuTri:'',phoiHop:'',han:q('#k-h').value||'',sanPham:''});draw()};
  const nguon=()=>{const so=q('#k-so').value.trim(),cq=q('#k-cq').value.trim();return so?('Văn bản số '+so.replace(/^(số|văn bản số)\s*/i,'')+(cq?' của '+cq:'')):cq?('văn bản của '+cq):''};
  q('#k-send').onclick=()=>{const L=rows.filter(x=>x.viec.trim());if(!L.length){q('#k-st2').textContent='Chưa có bước nào.';return}
    const url=String(TC.C.workUrl||'').trim();if(!/^https?:\/\//.test(url)){q('#k-st2').textContent='Chưa có địa chỉ app Theo dõi công việc: vào Cài đặt > Thông tin chung để nhập.';return}
    const viec=L.map(x=>({noiDung:x.viec,yeuCau:x.sanPham,thoiHan:fmt(x.han),han:/^\d{4}-\d\d-\d\d$/.test(x.han)?x.han:'',dept:deptOf(x.chuTri)||deptOf(q('#k-ct').value),linhVuc:'',nguon:nguon()}));
    const bytes=new TextEncoder().encode(JSON.stringify({viec}));let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));
    const link=url.replace(/#.*$/,'')+'#giao='+btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(link.length>60000){q('#k-st2').textContent='Quá nhiều nội dung — hãy bớt số bước.';return}
    window.open(link,'_blank','noopener');q('#k-st2').innerHTML='Đã mở app Theo dõi công việc với '+viec.length+' việc. Đăng nhập và bấm Lưu cho từng việc. <a href="#" id="k-cpl">Sao chép liên kết</a> để gửi qua Zalo.';
    $('#k-cpl',box).onclick=e=>{e.preventDefault();TC.copy(link,e.target)}};
  q('#k-todo').onclick=()=>TC.busy(q('#k-todo'),async()=>{let n=0;for(const x of rows.filter(x=>x.viec.trim())){await TC.store.put('tasks',{title:x.viec,due:/^\d{4}-\d\d-\d\d$/.test(x.han)?x.han:'',pri:'2',area:'Khác',note:[x.chuTri&&'Chủ trì: '+x.chuTri,x.sanPham&&'SP: '+x.sanPham,nguon()].filter(Boolean).join(' · '),done:false});n++}q('#k-st2').textContent='Đã thêm '+n+' việc vào "Việc cần làm".'});
  q('#k-kh').onclick=()=>{const L=rows.filter(x=>x.viec.trim());const nd=`I. MỤC ĐÍCH, YÊU CẦU\n1. Triển khai kịp thời, đầy đủ ${nguon()||'văn bản của cấp trên'}.\n2. Phân công rõ đơn vị chủ trì, phối hợp, thời hạn và sản phẩm.\nII. NỘI DUNG, NHIỆM VỤ\n${L.map((x,i)=>`${i+1}. ${x.viec}\n- Chủ trì: ${x.chuTri||'…'}${x.phoiHop?'; phối hợp: '+x.phoiHop:''}.\n- Thời hạn: ${fmt(x.han)||'…'}.${x.sanPham?'\n- Sản phẩm: '+x.sanPham+'.':''}`).join('\n')}\nIII. TỔ CHỨC THỰC HIỆN\nCác đơn vị được giao nhiệm vụ triển khai thực hiện, báo cáo kết quả về Văn phòng trước ngày ${fmt(q('#k-h').value)} để tổng hợp, báo cáo theo quy định.`;
    TC.prefill={profile:P.id,loai:'KH',trichyeu:'Triển khai thực hiện '+(nguon()||'…'),noidung:nd};TC.go('vbhc')};
  q('#k-xl').onclick=()=>TC.busy(q('#k-xl'),async()=>{res.clear();res.file('ke-hoach-trien-khai-'+TC.today()+'.xlsx',await TC.xlsxBlob([{name:'Triển khai',rows:[['STT','Việc','Chủ trì','Phối hợp','Hạn','Sản phẩm'],...rows.map((x,i)=>[i+1,x.viec,x.chuTri,x.phoiHop,fmt(x.han),x.sanPham])],cols:[6,60,22,22,12,30]}]))},res);
  draw();
}});

/* ================= 3. CHECKLIST HỒ SƠ ================= */
add({id:'checklist',name:'Checklist hồ sơ',desc:'Đánh dấu từng giấy tờ, từng bước của một hồ sơ để không sót; lưu tiến độ, in danh mục',icon:'check',kw:'kiem tra ho so danh muc giay to',open(r){
  r.innerHTML='';const box=el(`<div class="two"><div class="panel"><h3>Tạo checklist mới</h3>${F('Loại việc','<select id="c-p"></select>')}${F('Tên hồ sơ','<input type="text" id="c-n" placeholder="VD: Hộ ông Nguyễn Văn A — thôn Vệ Hương">')}<button class="btn" id="c-add" type="button">Tạo</button><h3 style="margin-top:18px">Hồ sơ đang theo dõi</h3><div id="c-l" class="cn-list"></div></div>
   <div class="panel" id="c-v"><p class="note">Chọn hoặc tạo một hồ sơ.</p></div><div class="outw"></div></div>`);r.append(box);
  const q=s=>$(s,box);const res=TC.out(q('.outw'));res.tool='Checklist hồ sơ';let all=[],P=[],cur=null;
  const load=async()=>{P=await pages();q('#c-p').innerHTML=[...DV,{id:'',ten:'Khác'}].map(d=>{const ps=P.filter(p=>d.id?p.dv===d.id:!dvName(p.dv));return ps.length?`<optgroup label="${esc(d.ten)}">${ps.map(p=>`<option value="${esc(p.id)}">${esc(p.ten)}</option>`).join('')}</optgroup>`:''}).join('');if(TC.ckSeed){q('#c-p').value=TC.ckSeed;TC.ckSeed=null;q('#c-n').focus()}all=(await TC.store.list('checklists')).sort((a,b)=>(b.upd||0)-(a.upd||0));drawL()};
  const items=c=>{const p=P.find(x=>x.id===c.page)||{ck:[],b:[]};return [...(p.ck||[]).map(t=>({t,g:'Giấy tờ'})),...(p.b||[]).map(s=>({t:s.viec,g:'Bước thực hiện'}))]};
  const pct=c=>{const it=items(c);return it.length?Math.round(it.filter(x=>(c.done||{})[x.t]).length/it.length*100):0};
  const drawL=()=>{q('#c-l').innerHTML=all.length?all.map(c=>`<button class="cn-it" type="button" data-id="${esc(c.id)}"><span style="flex:1"><b></b><small>${esc((P.find(p=>p.id===c.page)||{}).ten||'')}</small><span class="cn-bar"><i style="width:${pct(c)}%"></i></span></span><small>${pct(c)}%</small></button>`).join(''):'<p class="note">Chưa có hồ sơ nào.</p>';
    $$('#c-l [data-id]',box).forEach(b=>{const c=all.find(x=>x.id===b.dataset.id);$('b',b).textContent=c.name;b.onclick=()=>show(c)})};
  const show=c=>{cur=c;const it=items(c);const gs=[...new Set(it.map(x=>x.g))];
    q('#c-v').innerHTML=`<div class="row" style="justify-content:space-between"><h3></h3><span class="row"><button class="btn alt sm" id="c-dx" type="button">Lưu Word</button><button class="btn alt sm" id="c-del" type="button">Xoá</button></span></div><div class="cn-bar"><i style="width:${pct(c)}%"></i></div><p class="note">${pct(c)}% hoàn thành</p>${gs.map(g=>`<h4>${esc(g)}</h4><div class="cn-ck">${it.filter(x=>x.g===g).map(x=>`<label><input type="checkbox" data-t="${esc(x.t)}" ${(c.done||{})[x.t]?'checked':''}><span>${esc(x.t)}</span></label>`).join('')}</div>`).join('')}${F('Ghi chú',`<textarea id="c-note" rows="3">${esc(c.note||'')}</textarea>`)}`;
    $('h3',q('#c-v')).textContent=c.name;
    $$('#c-v [data-t]',box).forEach(x=>x.onchange=async()=>{c.done=c.done||{};if(x.checked)c.done[x.dataset.t]=TC.today();else delete c.done[x.dataset.t];await TC.store.put('checklists',c);show(c);drawL()});
    q('#c-note').onchange=async()=>{c.note=q('#c-note').value;await TC.store.put('checklists',c)};
    q('#c-del').onclick=async()=>{if(!confirm('Xoá checklist này?'))return;await TC.store.del('checklists',c.id);q('#c-v').innerHTML='<p class="note">Đã xoá.</p>';load()};
    q('#c-dx').onclick=()=>TC.busy(q('#c-dx'),async()=>{const t=`DANH MỤC KIỂM TRA HỒ SƠ\n${c.name}\n${(P.find(p=>p.id===c.page)||{}).ten||''}\n\n`+gs.map(g=>g.toUpperCase()+'\n'+it.filter(x=>x.g===g).map(x=>`${(c.done||{})[x.t]?'[x]':'[  ]'} ${x.t}${(c.done||{})[x.t]?' ('+fmt(c.done[x.t])+')':''}`).join('\n')).join('\n\n')+(c.note?'\n\nGhi chú: '+c.note:'');res.clear();res.file(TC.clean('checklist-'+c.name)+'.docx',await TC.docx(TC.textBlocks(t).map(b=>({...b,size:13})),{fs:13}))},res)};
  q('#c-add').onclick=async()=>{const n=q('#c-n').value.trim();if(!n){q('#c-n').focus();return}const c=await TC.store.put('checklists',{name:n,page:q('#c-p').value,done:{},note:''});q('#c-n').value='';await load();show(all.find(x=>x.id===c.id)||c)};
  load();
}});

/* ================= 3b. LỊCH VIỆC ĐỊNH KỲ ================= */
const nextDue=(tan,khi)=>{const d=new Date();const y=d.getFullYear(),m=d.getMonth();const iso=x=>x.toISOString().slice(0,10);
  const mm=String(khi).match(/tháng\s*(\d{1,2})/i);
  if(/tuần/i.test(tan)){const x=new Date(d);x.setDate(x.getDate()+((5-x.getDay()+7)%7||7));return iso(x)}
  if(/ngày/i.test(tan))return iso(new Date(y,m,d.getDate()+1));
  if(/tháng/i.test(tan)&&!/6 tháng/.test(tan))return iso(new Date(y,m+1,0,12));
  if(/quý/i.test(tan)){const q=Math.floor(m/3);return iso(new Date(y,q*3+3,0,12))}
  if(/6 tháng/.test(tan))return iso(new Date(m<6?y:y,m<6?6:12,0,12));
  if(/đầu năm/i.test(khi))return iso(new Date(m===0?y:y+1,0,31,12));
  if(/cuối năm/i.test(khi))return iso(new Date(y,11,31,12));
  if(mm){const t=+mm[1]-1;return iso(new Date(t>=m?y:y+1,t+1,0,12))}
  return iso(new Date(y,11,31,12))};
add({id:'dinhky',name:'Lịch việc định kỳ theo đơn vị',desc:'Các việc phải làm hằng tuần, tháng, quý, năm của từng cơ quan, đơn vị — đưa vào Việc cần làm, tải Excel',icon:'cal',kw:'dinh ky bao cao lich cong tac thang quy nam',open(r){
  r.innerHTML='';const P=TC.P();
  const box=el(`<div class="panel"><div class="row"><select id="d-dv" style="flex:1;min-width:220px">${dvOpts(KHOI[P.kind]?'k:'+P.kind:'',1)}</select><button class="btn sm" id="d-add" type="button">Đưa mục đã chọn vào Việc cần làm</button><button class="btn alt sm" id="d-xl" type="button">Tải Excel</button></div><div id="d-v" style="overflow:auto;margin-top:10px"></div><p class="note" id="d-st">Hạn gợi ý là lần tới gần nhất; đơn vị sửa lại cho đúng lịch của cấp trên.</p><div class="outw"></div></div>`);r.append(box);
  const q=s=>$(s,box);const res=TC.out(q('.outw'));res.tool='Lịch việc định kỳ';let rows=[];
  const draw=()=>{const f=q('#d-dv').value;const ds=DV.filter(d=>!f||(f.startsWith('k:')?d.khoi===f.slice(2):d.id===f));rows=ds.flatMap(d=>d.dk.map(x=>({dv:d.ten,tan:x[0],viec:x[1],khi:x[2],han:nextDue(x[0],x[2])})));
    q('#d-v').innerHTML=`<table class="tk-tb" style="min-width:640px"><tr><th><input type="checkbox" id="d-all" aria-label="Chọn tất cả"></th><th>Đơn vị</th><th>Tần suất</th><th>Việc</th><th>Thời điểm</th><th>Hạn lần tới</th></tr>${rows.map((x,i)=>`<tr><td><input type="checkbox" data-i="${i}"></td><td>${esc(x.dv)}</td><td>${esc(x.tan)}</td><td>${esc(x.viec)}</td><td>${esc(x.khi)}</td><td><input type="date" data-h="${i}" value="${x.han}"></td></tr>`).join('')}</table>`;
    q('#d-all').onchange=e=>$$('[data-i]',box).forEach(c=>c.checked=e.target.checked);$$('[data-h]',box).forEach(i=>i.onchange=()=>rows[+i.dataset.h].han=i.value)};
  q('#d-dv').onchange=draw;draw();
  q('#d-add').onclick=()=>TC.busy(q('#d-add'),async()=>{const sel=$$('[data-i]:checked',box).map(c=>rows[+c.dataset.i]);if(!sel.length){q('#d-st').textContent='Chọn ít nhất một việc.';return}for(const x of sel)await TC.store.put('tasks',{title:x.viec,due:x.han,pri:'2',area:'Khác',note:x.dv+' · '+x.tan+' ('+x.khi+')',done:false});q('#d-st').textContent='Đã thêm '+sel.length+' việc vào "Việc cần làm".'});
  q('#d-xl').onclick=()=>TC.busy(q('#d-xl'),async()=>{res.clear();res.file('lich-viec-dinh-ky-'+TC.today()+'.xlsx',await TC.xlsxBlob([{name:'Định kỳ',rows:[['Đơn vị','Tần suất','Việc','Thời điểm','Hạn lần tới'],...rows.map(x=>[x.dv,x.tan,x.viec,x.khi,fmt(x.han)])],cols:[30,14,60,20,14]}]))},res);
}});

/* ================= 4. HỎI ĐÁP NGHIỆP VỤ ================= */
add({id:'hoidap',name:'Hỏi đáp nghiệp vụ (theo cẩm nang)',desc:'Hỏi về quy trình, hồ sơ, thời hạn — AI trả lời dựa trên sổ tay nghiệp vụ của đơn vị, ghi rõ trang nguồn',icon:'chat',kw:'hoi dap ai quy trinh',open(r){
  const self={prompt:''};
  TC.aiTool(r,{name:'Hỏi đáp nghiệp vụ',inLabel:'Câu hỏi của bạn',ph:'VD: Hòa giải tranh chấp đất đai cần những giấy tờ gì? Ai phải có mặt?',rows:4,mic:1,btn:'Hỏi',
   empty:'Câu trả lời dựa trên Sổ tay nghiệp vụ (kể cả các trang đơn vị đã sửa, bổ sung) sẽ hiện ở đây.',
   prompt:()=>self.prompt,
   init(q,ctx){q('#a-go').onclick=async()=>{const qq=q('#a-in').value.trim();if(!qq){q('#a-st').textContent='Nhập câu hỏi.';return}
     const kb=[...DV.map(d=>`# ${d.ten} — chức năng: ${d.gt}\nNhiệm vụ: ${d.nv.join('; ')}\nViệc định kỳ: ${d.dk.map(x=>x.join(' – ')).join('; ')}`),...(await pages()).map(pageText)].join('\n\n').slice(0,120000);
     self.prompt=`${TC.CTX}\nBạn là trợ lý nghiệp vụ. Trả lời câu hỏi CHỈ dựa trên SỔ TAY dưới đây, ngắn gọn, theo các bước nếu là quy trình. Cuối câu trả lời ghi "Nguồn: <tên trang sổ tay>". Nếu sổ tay không có thông tin, nói rõ "Sổ tay chưa có nội dung này" rồi gợi ý hướng tra cứu (văn bản pháp luật hiện hành, cơ quan chuyên môn cấp trên); không tự bịa số điều, số văn bản, thời hạn. Khi nêu căn cứ, nhắc đối chiếu bản hiện hành. Trả lời bằng văn bản thuần, không dùng markdown.\n\nSỔ TAY:\n${kb}\n\nCÂU HỎI: ${qq}`;
     ctx.run()}}});
}});

/* ================= 5. HƯỚNG DẪN SỬ DỤNG ================= */
const TOUR=[
 ['#nav','Menu chính','Trang chủ, tất cả công cụ, tài liệu của bạn, trợ lý AI và Cài đặt. Trên điện thoại bấm nút ☰ để mở.'],
 ['#hs','Tìm công cụ','Gõ việc cần làm, ví dụ "ghép pdf", "giấy mời", "đất đai" — kết quả hiện ngay.'],
 ['.grid.cats','Nhóm công cụ','Mỗi ô là một nhóm: PDF, Chuyển đổi, Văn bản, Scan, AI, Cẩm nang… Bấm để xem các công cụ trong nhóm.'],
 ['.pfchips','Đổi cơ quan ban hành','Nếu dùng cho nhiều cơ quan (Đảng ủy, HĐND, UBND, UBMTTQ), bấm để chuyển — mẫu văn bản đổi theo.'],
 ['a[data-h="cai-dat"]','Cài đặt','Nhập tên đơn vị, người ký, khoá AI; sao lưu dữ liệu; cài lên máy để dùng không cần mạng.']];
function tour(i=0){
  $$('.tour-hi').forEach(x=>x.classList.remove('tour-hi'));$$('.tour-tip').forEach(x=>x.remove());
  if(location.hash&&location.hash!=='#home'&&i===0){location.hash='home';setTimeout(()=>tour(0),400);return}
  while(i<TOUR.length&&!$(TOUR[i][0]))i++;
  if(i>=TOUR.length){try{localStorage.setItem('vps-tour','1')}catch(e){}return}
  const [sel,h,t]=TOUR[i];const tg=$(sel);
  if(innerWidth<900&&sel==='#nav'){const m=$('#menu');if(m&&!document.body.classList.contains('nav-open'))m.click()}
  tg.classList.add('tour-hi');tg.scrollIntoView({block:'center',behavior:'smooth'});
  const tip=el(`<div class="tour-tip" role="dialog" aria-label="Hướng dẫn"><b>${i+1}/${TOUR.length}. ${esc(h)}</b><p style="margin:6px 0 10px">${esc(t)}</p><div class="row"><button class="btn sm" type="button" data-n>${i+1<TOUR.length?'Tiếp':'Xong'}</button><button class="btn alt sm" type="button" data-x>Bỏ qua</button></div></div>`);
  document.body.append(tip);
  const place=()=>{const b=tg.getBoundingClientRect();const w=Math.min(320,innerWidth-20);let x=Math.min(Math.max(10,b.left),innerWidth-w-10),y=b.bottom+10;if(y+170>innerHeight)y=Math.max(10,b.top-180);tip.style.left=x+'px';tip.style.top=y+'px';tip.style.width=w+'px'};
  setTimeout(place,350);place();
  $('[data-n]',tip).onclick=()=>tour(i+1);$('[data-x]',tip).onclick=()=>tour(TOUR.length);
}
TC.tour=tour;
const FAQ=[
 ['Dữ liệu của tôi có bị gửi lên mạng không?','Các công cụ PDF, Word, Excel, scan, ảnh, chuyển font chạy ngay trên máy, không tải file lên đâu. Chỉ các công cụ AI gửi phần nội dung bạn nhập tới máy chủ của Anthropic để xử lý — không dùng AI cho tài liệu mật.'],
 ['Dùng được khi mất mạng không?','Được. Mở trang một lần khi có mạng rồi bấm "Cài đặt ứng dụng" (trình duyệt) hoặc dùng bản cài Windows. Chỉ AI cần mạng.'],
 ['Làm sao để văn bản ra đúng tên cơ quan, người ký?','Vào Cài đặt > Cơ quan ban hành, sửa tên, ký hiệu, người ký, nơi nhận. Mọi mẫu văn bản dùng thông tin này.'],
 ['Khoá AI là gì, có mất phí không?','Khoá Claude API do mỗi người tự tạo tại console.anthropic.com, trả phí theo lượng dùng. Không có khoá vẫn dùng được tất cả công cụ không phải AI.'],
 ['Máy dùng chung, sợ lộ khoá AI?','Vào Cài đặt > Trợ lý AI, bật "Chỉ nhớ khoá đến khi đóng trình duyệt".'],
 ['Sao lưu và chuyển dữ liệu sang máy khác thế nào?','Cài đặt > Sao lưu: tải file sao lưu, sang máy mới bấm Khôi phục. Cẩm nang riêng của đơn vị: vào Sổ tay nghiệp vụ > Chia sẻ (xuất file) rồi Nhập file ở máy khác.'],
 ['Giao việc sang app Theo dõi công việc thế nào?','Mở "Cách thức triển khai văn bản", tạo các bước, bấm "Giao việc sang app Theo dõi công việc". App mở ra với nội dung điền sẵn; đăng nhập, kiểm tra rồi bấm Lưu. Địa chỉ app đặt trong Cài đặt > Thông tin chung.'],
 ['Căn cứ pháp lý trong cẩm nang có luôn đúng không?','Cẩm nang ghi tên văn bản để tra cứu nhanh; pháp luật thay đổi thường xuyên nên luôn đối chiếu bản hiện hành. Trang nào quá '+RASOAT_NGAY+' ngày chưa rà soát sẽ có nhãn nhắc. Đơn vị sửa trang để cập nhật và đánh dấu đã rà soát.']];
add({id:'huongdan',name:'Hướng dẫn sử dụng',desc:'Xem nhanh cách dùng (1 phút), câu hỏi thường gặp, cài đặt lên máy',icon:'info',kw:'huong dan su dung faq cau hoi thuong gap',open(r){
  r.innerHTML='';const box=el(`<div class="two"><div class="panel"><h3>Bắt đầu nhanh</h3><ol><li>Vào <a href="#cai-dat">Cài đặt</a> kiểm tra tên cơ quan, người ký.</li><li>Tìm công cụ ở ô tìm kiếm trang chủ.</li><li>Kéo thả file vào công cụ, bấm nút xử lý, tải kết quả.</li><li>Muốn dùng AI: nhập khoá Claude API trong Cài đặt.</li><li>Cài lên máy để mở nhanh và dùng khi không có mạng.</li></ol><button class="btn" id="h-tour" type="button">Xem hướng dẫn trên màn hình (1 phút)</button>
   <h3 style="margin-top:18px">Cẩm nang cho cán bộ</h3><div class="row"><a class="btn alt sm" href="#t-camnang">Sổ tay nghiệp vụ</a><a class="btn alt sm" href="#t-trienkhai">Cách thức triển khai</a><a class="btn alt sm" href="#t-checklist">Checklist hồ sơ</a><a class="btn alt sm" href="#t-hoidap">Hỏi đáp nghiệp vụ</a></div></div>
   <div class="panel faq"><h3>Câu hỏi thường gặp</h3>${FAQ.map(([a,b])=>`<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}</div></div>`);r.append(box);
  $('#h-tour',box).onclick=()=>tour(0);
}});
/* Lần đầu mở trang chủ: gợi ý xem hướng dẫn */
function firstRun(){try{if(localStorage.getItem('vps-tour'))return}catch(e){return}if(location.hash&&location.hash!=='#home')return;if(!$('#hs'))return setTimeout(firstRun,500);
  const t=el(`<div class="tour-tip" style="right:16px;bottom:16px;left:auto;top:auto"><b>Mới dùng Văn phòng số?</b><p style="margin:6px 0 10px">Xem hướng dẫn trên màn hình trong 1 phút.</p><div class="row"><button class="btn sm" type="button" data-y>Xem ngay</button><button class="btn alt sm" type="button" data-n>Để sau</button></div></div>`);document.body.append(t);
  $('[data-y]',t).onclick=()=>{t.remove();tour(0)};$('[data-n]',t).onclick=()=>{t.remove();try{localStorage.setItem('vps-tour','1')}catch(e){}}}
addEventListener('load',()=>setTimeout(firstRun,1200));
})();
