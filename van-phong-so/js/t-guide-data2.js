/* Cẩm nang — cập nhật 12/2026: chức năng, nhiệm vụ theo NĐ 150/2025/NĐ-CP (sửa đổi bởi NĐ 370/2025/NĐ-CP),
   Quy định 299-QĐ/TW (cơ quan tham mưu Đảng ủy xã), các quy định 208, 212, 225-QĐ/TW năm 2026 của Đảng;
   bổ sung quy trình, văn bản mẫu điền sẵn (vd) và biểu mẫu Excel (bm). Đơn vị sửa, bổ sung được trong app. */
(function(){
const GD=window.TC_GUIDE_DATA;if(!GD)return;
const S=(viec,ai,han)=>({viec,ai,han});
const CC_DANG='Điều lệ Đảng; Quy định số 208-QĐ/TW ngày 26/7/2026 của Ban Chấp hành Trung ương về thi hành Điều lệ Đảng';
const CC_KT='Quy định số 225-QĐ/TW ngày 14/10/2026 của Ban Chấp hành Trung ương về công tác kiểm tra, giám sát và kỷ luật của Đảng';
const CC_KL='Quy định số 212-QĐ/TW ngày 17/8/2026 của Bộ Chính trị về kỷ luật tổ chức đảng, đảng viên vi phạm';
const CC_299='Quy định số 299-QĐ/TW ngày 9/6/2025 của Ban Bí thư về chức năng, nhiệm vụ, tổ chức bộ máy cơ quan chuyên trách tham mưu, giúp việc đảng ủy xã, phường, đặc khu';
const CC_150='Nghị định số 150/2025/NĐ-CP ngày 12/6/2025 của Chính phủ (sửa đổi, bổ sung bởi Nghị định số 370/2025/NĐ-CP) về tổ chức cơ quan chuyên môn thuộc UBND cấp tỉnh, cấp xã';

/* ===== CƠ QUAN, ĐƠN VỊ (thứ tự: Đảng ủy, HĐND, UBND, UBMTTQ) ===== */
GD.DV=[
 {id:'vpdu',khoi:'dang',ten:'Văn phòng Đảng ủy',cc:CC_299,gt:'Cơ quan tham mưu, giúp việc Ban Chấp hành, Ban Thường vụ, Thường trực Đảng ủy về tổng hợp, điều phối chương trình công tác; văn thư - lưu trữ, cơ yếu, công nghệ thông tin của Đảng; tài chính, tài sản của Đảng ủy; bảo đảm điều kiện hoạt động của cấp ủy.',
  nv:['Xây dựng, theo dõi, đôn đốc chương trình công tác toàn khóa, năm, quý, tháng; lịch làm việc của Thường trực','Tổng hợp tình hình, báo cáo định kỳ, đột xuất gửi Thành ủy; chuẩn bị nội dung hội nghị Ban Chấp hành, Ban Thường vụ','Thẩm định thể thức, kỹ thuật trình bày văn bản trước khi trình ký; quản lý văn bản đi, đến, con dấu','Văn thư, lưu trữ; bảo vệ bí mật; ứng dụng CNTT, chuyển đổi số trong cơ quan Đảng','Quản lý tài chính, tài sản; thu, nộp đảng phí; quyết toán ngân sách của Đảng ủy','Theo dõi, đôn đốc thực hiện kết luận, chỉ đạo của Thường trực, Ban Thường vụ','Bảo đảm hậu cần, phục vụ hoạt động của cấp ủy'],
  dk:[['Hằng tuần','Lịch làm việc của Thường trực Đảng ủy','Chiều thứ Sáu'],['Hằng tháng','Báo cáo tình hình tháng gửi Thành ủy','Theo lịch Thành ủy'],['Hằng tháng','Chương trình công tác tháng sau của Ban Thường vụ','Cuối tháng'],['Hằng tháng','Tổng hợp việc thực hiện kết luận của Thường trực, Ban Thường vụ','Cuối tháng'],['Hằng quý','Tổng hợp thu, nộp đảng phí; báo cáo tài chính đảng','Cuối quý'],['6 tháng','Báo cáo sơ kết 6 tháng','Tháng 6'],['Hằng năm','Báo cáo tổng kết năm, chương trình công tác năm sau','Tháng 11–12'],['Hằng năm','Dự toán, quyết toán ngân sách Đảng ủy','Theo hướng dẫn'],['Hằng năm','Lập danh mục hồ sơ, nộp lưu tài liệu vào lưu trữ','Đầu năm']]},
 {id:'ubkt',khoi:'dang',ten:'Ủy ban Kiểm tra Đảng ủy',cc:CC_KT,gt:'Thực hiện nhiệm vụ kiểm tra, giám sát, thi hành kỷ luật, giải quyết tố cáo, khiếu nại kỷ luật trong Đảng theo Điều lệ Đảng và nhiệm vụ do Đảng ủy, Ban Thường vụ giao; cơ quan Ủy ban Kiểm tra là cơ quan tham mưu, giúp việc.',
  nv:['Kiểm tra tổ chức đảng, đảng viên khi có dấu hiệu vi phạm','Kiểm tra tổ chức đảng cấp dưới thực hiện nhiệm vụ kiểm tra, giám sát, thi hành kỷ luật','Giám sát thường xuyên và giám sát chuyên đề','Giải quyết tố cáo đối với tổ chức đảng, đảng viên; giải quyết khiếu nại kỷ luật theo thẩm quyền','Xem xét, thi hành hoặc đề nghị thi hành kỷ luật','Kiểm tra tài chính của cấp ủy cấp dưới và của cơ quan tài chính cùng cấp; kiểm tra thu, nộp đảng phí','Tham mưu chương trình kiểm tra, giám sát của Đảng ủy; theo dõi việc thực hiện kết luận sau kiểm tra, giám sát'],
  dk:[['Hằng năm','Chương trình kiểm tra, giám sát năm của Đảng ủy và Ủy ban Kiểm tra','Đầu năm'],['Hằng tháng','Giám sát thường xuyên: dự sinh hoạt chi bộ, nắm tình hình, theo dõi đơn thư','Hằng tháng'],['Hằng quý','Báo cáo công tác kiểm tra, giám sát, thi hành kỷ luật gửi Ủy ban Kiểm tra Thành ủy','Cuối quý'],['6 tháng','Sơ kết công tác kiểm tra, giám sát','Tháng 6'],['Hằng năm','Tổng kết công tác kiểm tra, giám sát, kỷ luật đảng','Tháng 12']]},
 {id:'bxdd',khoi:'dang',ten:'Ban Xây dựng Đảng',cc:CC_299,gt:'Cơ quan tham mưu, giúp việc Đảng ủy về tổ chức, cán bộ, đảng viên, bảo vệ chính trị nội bộ; đồng thời là cơ quan chuyên môn về chính trị - tư tưởng, tuyên giáo, dân vận, dân tộc, tôn giáo; thường trực về thi đua, khen thưởng và về quy chế dân chủ ở cơ sở.',
  nv:['Tham mưu nghị quyết, quy định, kế hoạch về tổ chức, cán bộ, đảng viên, bảo vệ chính trị nội bộ','Quản lý hồ sơ đảng viên; kết nạp, chuyển sinh hoạt, thẻ đảng, Huy hiệu Đảng, xóa tên, khiếu nại về đảng tịch','Thẩm định nhân sự: quy hoạch, đào tạo, bổ nhiệm, luân chuyển, khen thưởng, kỷ luật; thẩm định trước khi trình Ban Thường vụ','Kiểm điểm, đánh giá, xếp loại tổ chức đảng, đảng viên; thống kê đảng viên, tổ chức đảng','Nắm tình hình tư tưởng, dư luận xã hội; tuyên truyền, học tập nghị quyết; biên soạn lịch sử Đảng bộ','Công tác dân vận; theo dõi, hướng dẫn MTTQ và các đoàn thể; thường trực quy chế dân chủ ở cơ sở','Thường trực thi đua, khen thưởng của Đảng ủy; phối hợp Phòng Văn hóa - Xã hội về nội vụ'],
  dk:[['Hằng tháng','Cập nhật biến động đảng viên (kết nạp, chuyển đi, chuyển đến, từ trần)','Cuối tháng'],['Hằng quý','Báo cáo tình hình tư tưởng, dư luận xã hội','Cuối quý'],['Hằng năm','Kế hoạch phát triển đảng viên','Đầu năm'],['Hằng năm','Xét tặng Huy hiệu Đảng (đợt 3/2, 19/5, 2/9, 7/11)','Trước mỗi đợt 2 tháng'],['Hằng năm','Kiểm điểm, đánh giá, xếp loại chất lượng tổ chức đảng, đảng viên','Tháng 11–12'],['Hằng năm','Thống kê, báo cáo số lượng, chất lượng đảng viên','Theo hướng dẫn'],['Hằng năm','Sơ kết, tổng kết thực hiện quy chế dân chủ ở cơ sở','Cuối năm']]},
 {id:'tthd',khoi:'hd',ten:'Thường trực HĐND',gt:'Điều hòa, phối hợp hoạt động của các Ban, đại biểu HĐND; triệu tập, chủ tọa kỳ họp; tổ chức giám sát, tiếp xúc cử tri, tiếp công dân của đại biểu; giữ mối liên hệ với UBND, Ủy ban MTTQ.',
  nv:['Chuẩn bị, triệu tập, chủ tọa kỳ họp thường lệ, chuyên đề','Chương trình giám sát năm; phiên giải trình','Tiếp xúc cử tri, tổng hợp và theo dõi trả lời kiến nghị','Chất vấn; theo dõi thực hiện nghị quyết','Bồi dưỡng, phục vụ hoạt động của đại biểu'],
  dk:[['Hằng tháng','Phiên họp Thường trực HĐND','Theo chương trình'],['6 tháng','Kỳ họp thường lệ giữa năm','Tháng 6–7'],['Hằng năm','Kỳ họp thường lệ cuối năm','Tháng 12'],['Hằng năm','Nghị quyết chương trình giám sát năm sau','Kỳ họp giữa năm'],['Trước mỗi kỳ họp','Tiếp xúc cử tri, tổng hợp kiến nghị','Trước kỳ họp 15–20 ngày']]},
 {id:'bktns',khoi:'hd',ten:'Ban Kinh tế - Ngân sách HĐND',gt:'Thẩm tra báo cáo, đề án, dự thảo nghị quyết về kinh tế, ngân sách, đầu tư, đất đai, xây dựng; giám sát thuộc lĩnh vực phụ trách.',
  nv:['Thẩm tra dự toán, phân bổ, quyết toán ngân sách xã','Thẩm tra kế hoạch đầu tư công, chủ trương đầu tư','Giám sát chuyên đề kinh tế - ngân sách','Theo dõi thực hiện nghị quyết lĩnh vực kinh tế'],
  dk:[['Hằng năm','Thẩm tra dự toán ngân sách năm sau','Trước kỳ họp cuối năm'],['Hằng năm','Thẩm tra quyết toán ngân sách năm trước','Kỳ họp giữa năm'],['Hằng năm','Giám sát chuyên đề theo chương trình','Theo kế hoạch']]},
 {id:'bvhxh',khoi:'hd',ten:'Ban Văn hóa - Xã hội HĐND',gt:'Thẩm tra báo cáo, đề án, dự thảo nghị quyết về văn hóa, giáo dục, y tế, xã hội, chính sách; giám sát thuộc lĩnh vực phụ trách.',
  nv:['Thẩm tra nội dung văn hóa - xã hội trình kỳ họp','Giám sát chính sách an sinh, giáo dục, y tế','Theo dõi kiến nghị cử tri lĩnh vực xã hội'],
  dk:[['Trước mỗi kỳ họp','Thẩm tra tờ trình, báo cáo lĩnh vực văn hóa - xã hội','Trước kỳ họp'],['Hằng năm','Giám sát chuyên đề theo chương trình','Theo kế hoạch']]},
 {id:'vp',khoi:'cq',ten:'Văn phòng HĐND và UBND',cc:CC_150,gt:'Tham mưu, giúp UBND xã về lĩnh vực văn phòng (chương trình công tác của HĐND, Thường trực HĐND, UBND; phục vụ chỉ đạo, điều hành của Chủ tịch; thông tin, quản trị nội bộ), lĩnh vực tư pháp và lĩnh vực ngoại vụ.',
  nv:['Văn phòng: chương trình, lịch công tác; tổng hợp báo cáo; phục vụ kỳ họp, cuộc họp; văn thư, lưu trữ; quản trị, tài chính nội bộ','Tiếp công dân, xử lý đơn thư (phối hợp các phòng)','Tư pháp: xây dựng, rà soát, kiểm tra văn bản quy phạm pháp luật; phổ biến, giáo dục pháp luật; theo dõi thi hành pháp luật','Tư pháp: hòa giải ở cơ sở; trợ giúp pháp lý; nuôi con nuôi; hộ tịch; chứng thực','Theo dõi thi hành pháp luật về xử lý vi phạm hành chính','Công tác ngoại vụ ở địa phương'],
  dk:[['Hằng tuần','Lịch công tác tuần của lãnh đạo HĐND, UBND','Chiều thứ Sáu'],['Hằng tháng','Báo cáo tình hình kinh tế - xã hội, quốc phòng - an ninh','Theo lịch của thành phố'],['Hằng tháng','Tổng hợp việc thực hiện ý kiến chỉ đạo của Chủ tịch','Cuối tháng'],['Hằng quý','Báo cáo tiếp công dân, xử lý đơn thư','Cuối quý'],['Hằng quý','Thống kê hộ tịch, chứng thực','Cuối quý'],['Hằng năm','Kế hoạch phổ biến, giáo dục pháp luật; hòa giải ở cơ sở','Đầu năm'],['Hằng năm','Rà soát, hệ thống hóa văn bản quy phạm pháp luật của xã','Theo kế hoạch'],['Hằng năm','Lập danh mục hồ sơ, nộp lưu vào lưu trữ cơ quan','Đầu năm']]},
 {id:'kt',khoi:'cq',ten:'Phòng Kinh tế',cc:CC_150,gt:'Tham mưu, giúp UBND xã quản lý nhà nước về tài chính - ngân sách, kế hoạch - đầu tư, thống kê; xây dựng, quy hoạch, giao thông, nhà ở, công thương; đất đai, tài nguyên, môi trường; nông nghiệp, thủy lợi, phòng chống thiên tai, phát triển nông thôn, giảm nghèo.',
  nv:['Tài chính: lập, chấp hành, quyết toán ngân sách xã; quản lý tài sản công','Kế hoạch - đầu tư: kế hoạch phát triển kinh tế - xã hội, đầu tư công; thống kê; đăng ký hộ kinh doanh, tổ hợp tác, hợp tác xã; hỗ trợ doanh nghiệp','Xây dựng: quy hoạch, cấp phép xây dựng theo phân cấp, trật tự xây dựng; hạ tầng, giao thông, nhà ở, công sở, nghĩa trang (trừ nghĩa trang liệt sĩ); công thương, tiểu thủ công nghiệp','Đất đai, tài nguyên nước, khoáng sản, môi trường','Nông nghiệp, thủy lợi, phòng chống thiên tai; xây dựng nông thôn mới; kinh tế hộ, trang trại, kinh tế tập thể, làng nghề','Giảm nghèo: rà soát, công nhận hộ nghèo, cận nghèo, thoát nghèo; chính sách giảm nghèo','An toàn thực phẩm đối với nông, lâm, thủy sản'],
  dk:[['Hằng tháng','Báo cáo tiến độ giải ngân vốn đầu tư công','Theo lịch cấp trên'],['Hằng tháng','Kiểm tra trật tự xây dựng, sử dụng đất tại các thôn','Định kỳ'],['Hằng quý','Báo cáo thực hiện dự toán thu, chi ngân sách','Cuối quý'],['Hằng năm','Báo cáo kê khai, tình hình quản lý, sử dụng tài sản công','Theo hướng dẫn'],['Hằng năm','Kiểm kê, thống kê đất đai','Theo kế hoạch'],['Hằng năm','Rà soát hộ nghèo, hộ cận nghèo định kỳ','Quý IV'],['Hằng năm','Phương án phòng chống thiên tai; kiện toàn Ban chỉ huy','Trước mùa mưa bão'],['Hằng năm','Lập dự toán ngân sách năm sau','Quý III–IV']]},
 {id:'vhxh',khoi:'cq',ten:'Phòng Văn hóa - Xã hội',cc:CC_150,gt:'Tham mưu, giúp UBND xã quản lý nhà nước về nội vụ; giáo dục mầm non, tiểu học, trung học cơ sở; văn hóa, gia đình, thể thao, du lịch, thông tin cơ sở, khoa học công nghệ, chuyển đổi số; y tế (gồm dân số, bảo trợ xã hội, phòng chống tệ nạn xã hội, an toàn thực phẩm, bảo hiểm y tế).',
  nv:['Nội vụ: tổ chức bộ máy, vị trí việc làm, cán bộ, công chức, viên chức; cải cách hành chính; hội; thi đua, khen thưởng; lưu trữ; thanh niên','Lao động, tiền lương, việc làm, bảo hiểm xã hội; người có công; bình đẳng giới; dân tộc, tôn giáo','Giáo dục mầm non, tiểu học, trung học cơ sở; phổ cập giáo dục','Văn hóa, gia đình, thể thao, du lịch; quản lý di tích, lễ hội; thông tin cơ sở, truyền thanh','Khoa học, công nghệ, đổi mới sáng tạo; chuyển đổi số, chính quyền số','Y tế dự phòng, khám chữa bệnh, dân số; bảo trợ xã hội; phòng chống tệ nạn xã hội; an toàn thực phẩm; bảo hiểm y tế'],
  dk:[['Hằng tháng','Lập danh sách chi trả trợ cấp xã hội, ưu đãi người có công','Đầu tháng'],['Hằng quý','Rà soát biến động đối tượng hưởng chính sách','Cuối quý'],['Hằng quý','Báo cáo cải cách hành chính, chuyển đổi số','Cuối quý'],['Hằng năm','Đánh giá, xếp loại cán bộ, công chức, viên chức','Tháng 12'],['Hằng năm','Tổng kết thi đua, khen thưởng','Cuối năm'],['Hằng năm','Kế hoạch tổ chức lễ hội, hoạt động văn hóa, thể thao','Đầu năm'],['Hằng năm','Kiểm tra công nhận phổ cập giáo dục','Theo kế hoạch']]},
 {id:'hcc',khoi:'cq',ten:'Trung tâm Phục vụ hành chính công',gt:'Đầu mối hướng dẫn, tiếp nhận hồ sơ, trả kết quả thủ tục hành chính theo cơ chế một cửa, một cửa liên thông; số hóa hồ sơ, kết quả; hỗ trợ dịch vụ công trực tuyến.',
  nv:['Hướng dẫn, tiếp nhận, trả kết quả TTHC; tiếp nhận hồ sơ đề nghị rà soát hộ nghèo và các thủ tục khác','Số hóa hồ sơ, kết quả giải quyết TTHC','Theo dõi, đôn đốc hồ sơ đúng hẹn; xin lỗi khi trễ hạn','Thu phí, lệ phí theo quy định','Lấy ý kiến hài lòng của người dân'],
  dk:[['Hằng ngày','Rà soát hồ sơ sắp đến hạn, quá hạn trên hệ thống','Đầu giờ sáng'],['Hằng tháng','Báo cáo kết quả giải quyết TTHC','Theo lịch'],['Hằng quý','Tổng hợp mức độ hài lòng, kiến nghị','Cuối quý'],['Khi có quyết định công bố','Niêm yết, cập nhật danh mục TTHC','Ngay khi có']]},
 {id:'dvsnc',khoi:'cq',ten:'Trung tâm Cung ứng dịch vụ sự nghiệp công',gt:'Cung ứng các dịch vụ sự nghiệp công được giao trên địa bàn (văn hóa, thể thao, thông tin, nông nghiệp, môi trường… theo quyết định thành lập); quản lý tài sản, thiết chế được giao.',
  nv:['Vận hành nhà văn hóa, sân thể thao, đài truyền thanh, thiết chế được giao','Dịch vụ kỹ thuật nông nghiệp, môi trường theo phân công','Quản lý tài sản, hợp đồng dịch vụ','Xây dựng phương án tự chủ, giá dịch vụ (nếu có)'],
  dk:[['Hằng tháng','Kiểm tra tình trạng tài sản, thiết bị','Cuối tháng'],['Hằng quý','Báo cáo kết quả cung ứng dịch vụ','Cuối quý'],['Hằng năm','Kiểm kê tài sản','Cuối năm'],['Hằng năm','Kế hoạch bảo trì, sửa chữa','Đầu năm']]},
 {id:'mttq',khoi:'mt',ten:'Ủy ban MTTQ Việt Nam xã',gt:'Tập hợp, phát huy khối đại đoàn kết toàn dân; giám sát và phản biện xã hội; tham gia xây dựng Đảng, chính quyền; chủ trì, hướng dẫn hoạt động của Ban công tác Mặt trận, Ban Thanh tra nhân dân, Ban Giám sát đầu tư của cộng đồng; các đoàn thể chính trị - xã hội hoạt động trong cơ quan Ủy ban MTTQ.',
  nv:['Cuộc vận động "Toàn dân đoàn kết xây dựng nông thôn mới, đô thị văn minh"','Giám sát, phản biện xã hội; hướng dẫn Ban Thanh tra nhân dân, Ban Giám sát đầu tư của cộng đồng','Quỹ "Vì người nghèo", an sinh xã hội','Phối hợp tiếp xúc cử tri, tổng hợp ý kiến, kiến nghị của nhân dân','Ngày hội Đại đoàn kết ở khu dân cư','Tham gia rà soát hộ nghèo, giám sát thực hiện chính sách'],
  dk:[['Hằng tháng','Họp Ban Thường trực, giao ban các đoàn thể','Đầu tháng'],['Hằng năm','Chương trình giám sát, phản biện xã hội','Đầu năm'],['Hằng năm','Tháng cao điểm "Vì người nghèo"','17/10–18/11'],['Hằng năm','Ngày hội Đại đoàn kết ở khu dân cư','Quanh 18/11'],['Trước kỳ họp HĐND','Tổng hợp ý kiến, kiến nghị của cử tri và nhân dân','Trước kỳ họp']]},
 {id:'doanthe',khoi:'mt',ten:'Các đoàn thể chính trị - xã hội',gt:'Đoàn Thanh niên, Hội Liên hiệp Phụ nữ, Hội Nông dân, Hội Cựu chiến binh (và Công đoàn nếu có) — người đứng đầu đồng thời là Phó Chủ tịch Ủy ban MTTQ xã; hoạt động theo điều lệ của từng tổ chức.',
  nv:['Phát triển, quản lý đoàn viên, hội viên; thu, nộp hội phí, đoàn phí','Phong trào thi đua, mô hình tại thôn','Tham gia giám sát, phản biện, an sinh xã hội','Phối hợp Mặt trận trong các cuộc vận động'],
  dk:[['Hằng tháng','Sinh hoạt chi đoàn, chi hội','Theo lịch'],['Hằng quý','Thu, nộp hội phí, đoàn phí; báo cáo cấp trên','Cuối quý'],['Hằng năm','Tổng kết, đánh giá xếp loại đoàn viên, hội viên','Cuối năm']]}
];
/* Chuyển trang theo đúng phân công của NĐ 150/2025 */
Object.assign(GD.MAP,{hngheo:'kt',tcd:'vp',tdkt:'vhxh'});

/* ===== Cập nhật căn cứ các trang Ủy ban Kiểm tra ===== */
GD.P.forEach(p=>{
  if(p.dv==='ubkt'){p.cc=['Điều lệ Đảng',CC_KT,...(p.id==='ubkt-kl'?[CC_KL]:[]),'Hướng dẫn nghiệp vụ của Ủy ban Kiểm tra Trung ương, Ủy ban Kiểm tra Thành ủy (bản hiện hành)']}
  if(p.dv==='bxdd'||p.dv==='vpdu'){p.cc=[CC_DANG,CC_299,...p.cc.filter(c=>!/Điều lệ Đảng/.test(c))]}
  if(p.id==='hcc-ht')p.dv='vp';
});

/* ===== Trang mới / viết lại ===== */
const add=p=>{const i=GD.P.findIndex(x=>x.id===p.id);if(i>=0)GD.P[i]=p;else GD.P.push(p)};

add({id:'hngheo',khoi:'cq',dv:'kt',lv:'Giảm nghèo',ten:'Rà soát, công nhận hộ nghèo, hộ cận nghèo, hộ thoát nghèo',muc:'Xác định đúng, đủ hộ nghèo, cận nghèo, thoát nghèo theo chuẩn nghèo đa chiều làm căn cứ thực hiện chính sách; thực hiện tại cấp xã.',
 cc:['Nghị định số 351/2025/NĐ-CP ngày 30/12/2025 quy định chuẩn nghèo đa chiều quốc gia giai đoạn 2026–2030 (năm 2026 vẫn rà soát theo chuẩn giai đoạn 2022–2025)','Thông tư số 25/2026/TT-BNNMT ngày 27/5/2026 hướng dẫn quy trình, phương pháp rà soát, công nhận hộ nghèo, hộ cận nghèo, hộ thoát nghèo giai đoạn 2027–2030 (hiệu lực 01/9/2026)','Kế hoạch, hướng dẫn rà soát hằng năm của UBND thành phố'],
 b:[S('Ban hành kế hoạch rà soát; thành lập Ban chỉ đạo, tổ rà soát','Phòng Kinh tế tham mưu, Chủ tịch UBND ký','Theo kế hoạch của thành phố'),S('Tập huấn rà soát viên (Trưởng thôn, chi hội trưởng, cán bộ Mặt trận)','Phòng Kinh tế','Trước khi rà soát'),S('Tiếp nhận đề nghị của hộ gia đình (Mẫu số 01) qua Trung tâm PVHCC; lập danh sách hộ cần rà soát','Trung tâm PVHCC, Phòng Kinh tế','Thường xuyên / đợt định kỳ'),S('Rà soát viên đến hộ, thu thập thông tin theo phiếu, chấm điểm','Tổ rà soát, thôn','Theo kế hoạch'),S('Họp dân thống nhất kết quả, lập biên bản; niêm yết công khai','Thôn, Ủy ban MTTQ, UBND','Theo quy định'),S('Tổng hợp, báo cáo; Chủ tịch UBND quyết định công nhận, cấp giấy chứng nhận (nếu có)','Phòng Kinh tế, Chủ tịch UBND','Theo hạn của thành phố'),S('Cập nhật cơ sở dữ liệu hộ nghèo; báo cáo kết quả','Phòng Kinh tế','Sau công nhận')],
 ck:['Kế hoạch rà soát, quyết định thành lập Ban chỉ đạo','Đơn đề nghị rà soát của hộ (Mẫu số 01)','Phiếu rà soát, chấm điểm từng hộ','Biên bản họp dân từng thôn','Biên bản niêm yết công khai','Báo cáo kết quả, quyết định công nhận','Dữ liệu đã cập nhật lên hệ thống'],
 loi:['Bình xét theo cảm tính, không theo chỉ số','Không họp dân hoặc biên bản họp dân thiếu chữ ký','Số liệu thôn và xã chênh lệch','Áp nhầm chuẩn nghèo của giai đoạn khác'],
 mau:[['KH','Rà soát hộ nghèo, hộ cận nghèo năm …'],['QD','Công nhận hộ nghèo, hộ cận nghèo năm …'],['BC','Kết quả rà soát hộ nghèo, hộ cận nghèo năm …']],
 vd:[{ten:'Kế hoạch rà soát hộ nghèo, hộ cận nghèo',loai:'KH',ty:'Rà soát hộ nghèo, hộ cận nghèo năm 2026 trên địa bàn xã Tân Chi',nd:`Căn cứ Nghị định số 351/2025/NĐ-CP ngày 30/12/2025 của Chính phủ quy định chuẩn nghèo đa chiều quốc gia giai đoạn 2026–2030;
Căn cứ Kế hoạch số …/KH-UBND ngày …/…/2026 của UBND thành phố Bắc Ninh về rà soát hộ nghèo, hộ cận nghèo năm 2026;
Ủy ban nhân dân xã Tân Chi xây dựng Kế hoạch rà soát hộ nghèo, hộ cận nghèo năm 2026 như sau:
I. MỤC ĐÍCH, YÊU CẦU
1. Xác định chính xác số hộ nghèo, hộ cận nghèo, hộ thoát nghèo trên địa bàn xã làm cơ sở thực hiện chính sách giảm nghèo, an sinh xã hội năm 2027.
2. Việc rà soát bảo đảm dân chủ, công khai, đúng quy trình, có sự tham gia của người dân và giám sát của Ủy ban MTTQ xã.
II. NỘI DUNG
1. Đối tượng: tất cả các hộ có đề nghị rà soát và hộ thuộc danh sách hộ nghèo, hộ cận nghèo đang quản lý.
2. Phạm vi: 100% thôn trên địa bàn xã.
3. Công cụ: Phiếu rà soát theo hướng dẫn của cấp trên.
III. CÁC BƯỚC VÀ THỜI GIAN THỰC HIỆN
1. Kiện toàn Ban chỉ đạo, tổ rà soát các thôn: hoàn thành trước ngày …/…/2026.
2. Tập huấn rà soát viên: ngày …/…/2026 tại hội trường UBND xã.
3. Lập danh sách hộ cần rà soát; rà soát, chấm điểm tại hộ: từ ngày … đến ngày …/…/2026.
4. Họp dân thống nhất kết quả tại các thôn; niêm yết công khai: từ ngày … đến ngày …/…/2026.
5. Tổng hợp, báo cáo kết quả; Chủ tịch UBND xã công nhận: trước ngày …/…/2026.
IV. TỔ CHỨC THỰC HIỆN
1. Phòng Kinh tế: thường trực Ban chỉ đạo; hướng dẫn nghiệp vụ, tổng hợp kết quả, tham mưu quyết định công nhận, cập nhật cơ sở dữ liệu.
2. Trung tâm Phục vụ hành chính công: tiếp nhận đề nghị rà soát của hộ gia đình, chuyển Phòng Kinh tế.
3. Ủy ban MTTQ xã: tham gia rà soát, giám sát quá trình bình xét ở khu dân cư.
4. Trưởng thôn: chủ trì họp dân, niêm yết công khai, chịu trách nhiệm về kết quả rà soát tại thôn.
Trong quá trình thực hiện, nếu có vướng mắc, các đơn vị báo cáo về Phòng Kinh tế để tổng hợp, báo cáo Chủ tịch UBND xã xem xét, giải quyết./.`}],
 bm:[{ten:'Danh sách hộ đề nghị rà soát',cot:['STT','Họ tên chủ hộ','Thôn','Số nhân khẩu','Loại đề nghị (nghèo / cận nghèo / thoát nghèo)','Ngày nhận đề nghị','Kết quả rà soát','Ghi chú'],vd:[[1,'Nguyễn Văn A','Vệ Hương',4,'Thoát nghèo','05/11/2026','',''],[2,'Trần Thị B','…',2,'Cận nghèo','08/11/2026','','']]}]});

add({id:'kt-tsc',khoi:'cq',dv:'kt',lv:'Tài chính',ten:'Quản lý, sử dụng tài sản công tại UBND xã',muc:'Tài sản công được giao, sử dụng đúng tiêu chuẩn, định mức; theo dõi, kê khai, báo cáo đầy đủ; xử lý tài sản đúng thẩm quyền.',
 cc:['Luật Quản lý, sử dụng tài sản công 2017 (đã sửa đổi, bổ sung)','Nghị định quy định chi tiết Luật Quản lý, sử dụng tài sản công (bản hiện hành)','Quy định phân cấp quản lý tài sản công của HĐND, UBND thành phố'],
 b:[S('Lập, ban hành quy chế quản lý, sử dụng tài sản công của cơ quan','Phòng Kinh tế tham mưu','Đầu năm / khi thay đổi'),S('Mở sổ, thẻ theo dõi tài sản; gắn mã, giao cho bộ phận sử dụng','Phòng Kinh tế, đơn vị sử dụng','Khi tiếp nhận tài sản'),S('Kê khai, cập nhật cơ sở dữ liệu quốc gia về tài sản công','Phòng Kinh tế','Khi có biến động; theo thời hạn'),S('Kiểm kê định kỳ, đối chiếu sổ sách','Hội đồng kiểm kê','Cuối năm'),S('Đề xuất mua sắm, điều chuyển, thanh lý, tiêu hủy theo thẩm quyền','Phòng Kinh tế','Khi phát sinh'),S('Báo cáo tình hình quản lý, sử dụng tài sản công','Phòng Kinh tế','Hằng năm')],
 ck:['Quy chế quản lý, sử dụng tài sản công','Sổ / thẻ tài sản cố định','Biên bản giao nhận tài sản','Hồ sơ kê khai, dữ liệu trên phần mềm','Biên bản kiểm kê','Quyết định xử lý tài sản (nếu có)','Báo cáo năm'],
 loi:['Tài sản không có biên bản giao, không rõ người chịu trách nhiệm','Chậm kê khai biến động lên cơ sở dữ liệu','Thanh lý không đúng thẩm quyền, trình tự'],
 mau:[['QD','Ban hành Quy chế quản lý, sử dụng tài sản công của UBND xã'],['BC','Tình hình quản lý, sử dụng tài sản công năm …'],['BB','Biên bản kiểm kê tài sản năm …']],
 bm:[{ten:'Sổ theo dõi tài sản công',cot:['STT','Mã tài sản','Tên tài sản','Năm đưa vào sử dụng','Nguyên giá (đồng)','Bộ phận / người sử dụng','Tình trạng','Ghi chú'],vd:[[1,'TS-001','Máy tính để bàn','2024',15000000,'Văn phòng HĐND và UBND','Tốt',''],[2,'TS-002','Máy photocopy','2021',45000000,'Trung tâm PVHCC','Cần bảo dưỡng','']]}]});

add({id:'kt-hkd',khoi:'cq',dv:'kt',lv:'Kế hoạch - đầu tư',ten:'Đăng ký hộ kinh doanh, hợp tác xã',muc:'Đăng ký đúng, nhanh; quản lý, hỗ trợ hộ kinh doanh, kinh tế tập thể trên địa bàn.',
 cc:['Luật Doanh nghiệp, Luật Hợp tác xã và văn bản hướng dẫn về đăng ký hộ kinh doanh, hợp tác xã (bản hiện hành)','Quyết định công bố thủ tục hành chính cấp xã của UBND thành phố'],
 b:[S('Hướng dẫn, tiếp nhận hồ sơ (trực tiếp, trực tuyến)','Trung tâm PVHCC','Khi nhận'),S('Kiểm tra tính hợp lệ, tên hộ kinh doanh, ngành nghề','Phòng Kinh tế','Theo thời hạn thủ tục'),S('Cấp giấy chứng nhận / thông báo bổ sung','Phòng Kinh tế, lãnh đạo UBND','Đúng hẹn'),S('Cập nhật hệ thống thông tin đăng ký; gửi thông tin cho cơ quan thuế','Phòng Kinh tế','Sau khi cấp'),S('Theo dõi, hậu kiểm; hỗ trợ chuyển đổi lên doanh nghiệp','Phòng Kinh tế','Định kỳ')],
 ck:['Giấy đề nghị đăng ký','Giấy tờ pháp lý của chủ hộ','Hợp đồng thuê địa điểm (nếu có)','Giấy chứng nhận đăng ký','Sổ theo dõi'],
 loi:['Yêu cầu giấy tờ ngoài danh mục','Không cập nhật thay đổi lên hệ thống'],mau:[]});

add({id:'kt-ntm',khoi:'cq',dv:'kt',lv:'Nông nghiệp - nông thôn',ten:'Xây dựng nông thôn mới giai đoạn 2026–2030',muc:'Duy trì, nâng cao chất lượng tiêu chí; hướng tới nông thôn mới hiện đại gắn với mục tiêu lên phường.',
 cc:['Quyết định số 19/2026/QĐ-TTg của Thủ tướng Chính phủ về điều kiện công nhận, thu hồi quyết định công nhận xã đạt chuẩn nông thôn mới, nông thôn mới hiện đại giai đoạn 2026–2030','Bộ tiêu chí quốc gia về nông thôn mới giai đoạn 2026–2030 và hướng dẫn của các bộ (như Thông tư 14/2026/TT-BNNMT)','Kế hoạch của UBND thành phố'],
 b:[S('Rà soát hiện trạng từng tiêu chí, chỉ tiêu; xác định tiêu chí chưa đạt','Phòng Kinh tế, các phòng theo lĩnh vực','Đầu năm'),S('Xây dựng kế hoạch, phân công phụ trách từng tiêu chí','Phòng Kinh tế tham mưu','Quý I'),S('Huy động nguồn lực, lồng ghép chương trình; vận động nhân dân','UBND, Ủy ban MTTQ','Trong năm'),S('Theo dõi, đánh giá định kỳ; báo cáo Ban chỉ đạo','Phòng Kinh tế','Hằng quý'),S('Hoàn thiện hồ sơ đề nghị thẩm định, công nhận (khi đủ điều kiện)','Phòng Kinh tế','Theo kế hoạch'),S('Công khai, lấy ý kiến hài lòng của người dân','UBND, Ủy ban MTTQ','Trước khi đề nghị')],
 ck:['Báo cáo rà soát tiêu chí','Kế hoạch thực hiện năm','Bảng phân công phụ trách tiêu chí','Báo cáo kết quả từng tiêu chí, minh chứng','Kết quả lấy ý kiến người dân','Hồ sơ đề nghị công nhận'],
 loi:['Minh chứng thiếu, không thống nhất số liệu','Không lấy ý kiến hài lòng của người dân đúng quy định'],
 mau:[['KH','Xây dựng nông thôn mới năm …'],['BC','Kết quả thực hiện các tiêu chí nông thôn mới năm …']],
 bm:[{ten:'Bảng theo dõi tiêu chí nông thôn mới',cot:['STT','Tiêu chí / chỉ tiêu','Yêu cầu','Hiện trạng','Đánh giá (đạt / chưa)','Đơn vị phụ trách','Hạn hoàn thành','Ghi chú'],vd:[[1,'Quy hoạch','…','…','','Phòng Kinh tế','',''],[2,'Giao thông','…','…','','Phòng Kinh tế','','']]}]});

add({id:'vp-ct',khoi:'cq',dv:'vp',lv:'Tư pháp',ten:'Chứng thực bản sao, chữ ký, hợp đồng',muc:'Chứng thực đúng thẩm quyền, đúng hồ sơ; ghi sổ, lưu trữ đầy đủ; không để giả mạo giấy tờ.',
 cc:['Nghị định về cấp bản sao từ sổ gốc, chứng thực bản sao từ bản chính, chứng thực chữ ký, hợp đồng, giao dịch (bản hiện hành)','Thông tư hướng dẫn về chứng thực của Bộ Tư pháp (bản hiện hành)'],
 b:[S('Tiếp nhận yêu cầu tại Trung tâm PVHCC; kiểm tra giấy tờ tùy thân','Trung tâm PVHCC','Khi nhận'),S('Đối chiếu bản sao với bản chính / chứng kiến người yêu cầu ký','Công chức tư pháp - hộ tịch','Ngay trong ngày'),S('Ghi lời chứng, ký, đóng dấu; ghi sổ chứng thực','Người có thẩm quyền ký','Trong ngày (trừ trường hợp phức tạp)'),S('Thu phí; trả kết quả','Trung tâm PVHCC','Đúng hẹn'),S('Lưu hồ sơ chứng thực hợp đồng, giao dịch; báo cáo thống kê','Công chức tư pháp - hộ tịch','Định kỳ')],
 ck:['Sổ chứng thực','Bản chính, bản sao','Giấy tờ tùy thân người yêu cầu','Hồ sơ hợp đồng, giao dịch (lưu)'],
 loi:['Chứng thực giấy tờ bị tẩy xóa, sửa chữa','Ghi sổ không đầy đủ','Chứng thực hợp đồng liên quan tài sản không đúng thẩm quyền'],mau:[]});

add({id:'vp-hgcs',khoi:'cq',dv:'vp',lv:'Tư pháp',ten:'Hòa giải ở cơ sở',muc:'Tổ hòa giải ở thôn hoạt động hiệu quả; mâu thuẫn nhỏ được giải quyết ngay tại cộng đồng.',
 cc:['Luật Hòa giải ở cơ sở 2013 và văn bản hướng dẫn (bản hiện hành)'],
 b:[S('Kiện toàn tổ hòa giải ở các thôn; công nhận hòa giải viên','Văn phòng (tư pháp), Ủy ban MTTQ','Khi cần'),S('Tập huấn kỹ năng, cung cấp tài liệu cho hòa giải viên','Văn phòng (tư pháp)','Hằng năm'),S('Tổ hòa giải tiến hành hòa giải khi có yêu cầu hoặc phát hiện mâu thuẫn','Tổ hòa giải thôn','Kịp thời'),S('Ghi sổ theo dõi hoạt động hòa giải','Tổ trưởng tổ hòa giải','Sau mỗi vụ việc'),S('Thống kê, báo cáo; chi thù lao, hỗ trợ theo quy định','Văn phòng (tư pháp), Phòng Kinh tế','Hằng năm')],
 ck:['Quyết định công nhận tổ trưởng, hòa giải viên','Sổ theo dõi hoạt động hòa giải','Biên bản hòa giải thành (nếu các bên yêu cầu)','Báo cáo thống kê'],
 loi:['Tổ hòa giải chỉ có tên, không hoạt động','Không ghi sổ nên không có số liệu báo cáo'],
 mau:[['QD','Công nhận hòa giải viên thôn …'],['BC','Kết quả công tác hòa giải ở cơ sở năm …']]});

add({id:'vhxh-ncc',khoi:'cq',dv:'vhxh',lv:'Người có công',ten:'Chính sách ưu đãi người có công với cách mạng',muc:'Giải quyết, chi trả chế độ đúng, đủ, kịp thời; chăm lo đời sống người có công.',
 cc:['Pháp lệnh Ưu đãi người có công với cách mạng 2020','Nghị định quy định chi tiết, hướng dẫn thi hành Pháp lệnh (bản hiện hành)','Nghị định quy định mức trợ cấp, phụ cấp ưu đãi (bản hiện hành)'],
 b:[S('Tiếp nhận hồ sơ đề nghị (qua Trung tâm PVHCC), xác nhận theo thẩm quyền','Trung tâm PVHCC, Phòng VH-XH','Khi nhận'),S('Kiểm tra, lập danh sách, chuyển cơ quan có thẩm quyền cấp trên giải quyết','Phòng VH-XH','Theo thời hạn thủ tục'),S('Lập danh sách chi trả, phối hợp đơn vị chi trả','Phòng VH-XH','Hằng tháng'),S('Thăm hỏi, tặng quà dịp 27/7, Tết','UBND, Ủy ban MTTQ','Theo kế hoạch'),S('Quản lý, chăm sóc nghĩa trang liệt sĩ, công trình ghi công','Phòng VH-XH, Phòng Kinh tế','Thường xuyên'),S('Rà soát biến động (chết, chuyển đi), báo cáo','Phòng VH-XH','Hằng quý')],
 ck:['Hồ sơ người có công','Danh sách chi trả có ký nhận','Báo cáo biến động','Danh sách tặng quà'],
 loi:['Chậm báo giảm khi đối tượng chết dẫn tới chi sai','Sai sót thông tin cá nhân giữa các hồ sơ'],
 mau:[['KH','Tổ chức các hoạt động kỷ niệm Ngày Thương binh - Liệt sĩ 27/7']]});

add({id:'vhxh-cds',khoi:'cq',dv:'vhxh',lv:'Chuyển đổi số',ten:'Chuyển đổi số, chính quyền số cấp xã',muc:'Hồ sơ, văn bản xử lý trên môi trường điện tử; người dân được hỗ trợ dùng dịch vụ công trực tuyến; dữ liệu được khai thác dùng chung.',
 cc:['Luật Giao dịch điện tử 2023','Luật Dữ liệu 2024','Kế hoạch chuyển đổi số của UBND thành phố năm hiện hành'],
 b:[S('Xây dựng kế hoạch chuyển đổi số năm của xã','Phòng VH-XH','Đầu năm'),S('Kiện toàn Tổ công nghệ số cộng đồng ở các thôn','Phòng VH-XH, Ủy ban MTTQ, Đoàn Thanh niên','Quý I'),S('Hỗ trợ người dân cài, dùng ứng dụng định danh, dịch vụ công trực tuyến, thanh toán không tiền mặt','Tổ công nghệ số, Trung tâm PVHCC','Thường xuyên'),S('Theo dõi chỉ số: tỷ lệ hồ sơ trực tuyến, văn bản ký số, số hóa kết quả','Phòng VH-XH, Trung tâm PVHCC','Hằng tháng'),S('Bảo đảm an toàn thông tin: mật khẩu, sao lưu, không lưu tài liệu mật trên máy kết nối mạng','Các phòng','Thường xuyên'),S('Báo cáo kết quả chuyển đổi số','Phòng VH-XH','Hằng quý')],
 ck:['Kế hoạch chuyển đổi số năm','Quyết định kiện toàn Tổ công nghệ số cộng đồng','Bảng theo dõi chỉ số','Báo cáo quý'],
 loi:['Chỉ báo cáo hình thức, không theo dõi số liệu','Dùng chung tài khoản, mật khẩu đơn giản'],
 mau:[['KH','Chuyển đổi số, xây dựng chính quyền số xã Tân Chi năm …']]});

add({id:'vhxh-dg',khoi:'cq',dv:'vhxh',lv:'Nội vụ',ten:'Đánh giá, xếp loại chất lượng cán bộ, công chức, viên chức',muc:'Đánh giá thực chất, gắn với kết quả công việc, sản phẩm cụ thể; làm căn cứ bố trí, khen thưởng, kỷ luật.',
 cc:['Nghị định về đánh giá, xếp loại chất lượng cán bộ, công chức, viên chức (bản hiện hành)','Hướng dẫn của Sở Nội vụ thành phố năm hiện hành'],
 b:[S('Ban hành kế hoạch, hướng dẫn đánh giá cuối năm','Phòng VH-XH (nội vụ)','Tháng 11'),S('Cá nhân tự đánh giá theo mẫu, kèm kết quả nhiệm vụ','Cán bộ, công chức, viên chức','Theo kế hoạch'),S('Họp đơn vị nhận xét, lấy phiếu tín nhiệm','Các phòng, trung tâm','Theo kế hoạch'),S('Người có thẩm quyền quyết định mức xếp loại','Chủ tịch UBND / người đứng đầu','Trước 31/12'),S('Thông báo kết quả, lưu hồ sơ cá nhân','Phòng VH-XH','Sau khi quyết định')],
 ck:['Phiếu tự đánh giá','Biên bản họp đơn vị, kết quả phiếu','Văn bản xếp loại','Thông báo kết quả'],
 loi:['Đánh giá chung chung, không có sản phẩm','Tỷ lệ "hoàn thành xuất sắc" vượt quy định'],
 mau:[['KH','Đánh giá, xếp loại chất lượng cán bộ, công chức, viên chức năm …']]});

add({id:'hcc-sh',khoi:'cq',dv:'hcc',lv:'Một cửa',ten:'Số hóa hồ sơ, kết quả giải quyết thủ tục hành chính',muc:'Hồ sơ, kết quả được số hóa, ký số, lưu trên hệ thống để tái sử dụng; người dân không phải nộp lại giấy tờ đã có.',
 cc:['Nghị định số 118/2025/NĐ-CP ngày 09/6/2025 về thực hiện thủ tục hành chính theo cơ chế một cửa, một cửa liên thông','Hướng dẫn số hóa của UBND thành phố'],
 b:[S('Tiếp nhận hồ sơ giấy: scan, ký số, gắn mã hồ sơ','Trung tâm PVHCC','Khi tiếp nhận'),S('Cập nhật thành phần hồ sơ đã số hóa vào kho dữ liệu cá nhân, tổ chức','Trung tâm PVHCC','Trong ngày'),S('Kết quả giải quyết được ký số, số hóa, trả bản điện tử','Phòng chuyên môn, Trung tâm PVHCC','Khi trả kết quả'),S('Theo dõi tỷ lệ số hóa, báo cáo','Trung tâm PVHCC','Hằng tháng')],
 ck:['Bản scan rõ, đủ trang','Chữ ký số của cán bộ tiếp nhận','Kết quả điện tử đã ký số'],
 loi:['File scan mờ, thiếu trang','Không gắn kết quả số hóa vào kho dữ liệu nên người dân phải nộp lại'],mau:[]});

add({id:'bxdd-bvct',khoi:'dang',dv:'bxdd',lv:'Bảo vệ chính trị nội bộ',ten:'Bảo vệ chính trị nội bộ, thẩm định nhân sự',muc:'Thẩm định, kết luận tiêu chuẩn chính trị đúng quy định trước khi kết nạp, quy hoạch, bổ nhiệm; quản lý hồ sơ, thông tin.',
 cc:[CC_DANG,'Quy định của Bộ Chính trị về bảo vệ chính trị nội bộ Đảng và về tiêu chuẩn chính trị (bản hiện hành)',CC_299],
 b:[S('Xác định trường hợp phải thẩm định, xác minh tiêu chuẩn chính trị','Ban Xây dựng Đảng','Khi có đề nghị nhân sự'),S('Thu thập, xác minh thông tin, lý lịch (phối hợp các cơ quan liên quan)','Ban Xây dựng Đảng','Theo thời hạn'),S('Báo cáo kết luận tiêu chuẩn chính trị trình Ban Thường vụ','Ban Xây dựng Đảng','Trước khi xem xét nhân sự'),S('Quản lý, bảo mật hồ sơ; cập nhật thông tin','Ban Xây dựng Đảng','Thường xuyên')],
 ck:['Lý lịch, bản tự khai','Văn bản xác minh','Báo cáo, kết luận tiêu chuẩn chính trị'],
 loi:['Xác minh chưa đủ trước khi kết luận','Để lộ thông tin cá nhân'],mau:[]});

add({id:'bxdd-tdkt',khoi:'dang',dv:'bxdd',lv:'Thi đua, khen thưởng',ten:'Thi đua, khen thưởng trong Đảng bộ',muc:'Khen thưởng tổ chức đảng, đảng viên đúng tiêu chuẩn, đúng thời điểm; biểu dương điển hình.',
 cc:[CC_DANG,'Quy định về khen thưởng tổ chức đảng, đảng viên (bản hiện hành)',CC_299],
 b:[S('Hướng dẫn tiêu chuẩn, thời hạn đề nghị cho các chi bộ, đảng bộ trực thuộc','Ban Xây dựng Đảng','Cuối năm / dịp kỷ niệm'),S('Chi bộ bình xét, đề nghị','Chi bộ','Theo hướng dẫn'),S('Tổng hợp, thẩm định, trình Ban Thường vụ','Ban Xây dựng Đảng','Theo hạn'),S('Ban hành quyết định khen thưởng / đề nghị cấp trên','Ban Thường vụ','Theo thẩm quyền'),S('Tổ chức trao thưởng, lưu hồ sơ','Văn phòng, Ban XDĐ','Hội nghị tổng kết')],
 ck:['Tờ trình đề nghị','Biên bản bình xét','Báo cáo thành tích','Quyết định khen thưởng'],
 loi:['Khen tràn lan, thiếu tiêu chí'],mau:[['TTr','Đề nghị khen thưởng tổ chức đảng, đảng viên năm …']]});

add({id:'mt-ttnd',khoi:'mt',dv:'mttq',lv:'Giám sát, phản biện',ten:'Ban Thanh tra nhân dân và Ban Giám sát đầu tư của cộng đồng',muc:'Hai ban hoạt động thực chất; giám sát việc thực hiện chính sách, công trình đầu tư trên địa bàn.',
 cc:['Luật Thực hiện dân chủ ở cơ sở 2022','Văn bản hướng dẫn của Ủy ban Trung ương MTTQ Việt Nam về tổ chức, hoạt động của Ban Thanh tra nhân dân, Ban Giám sát đầu tư của cộng đồng'],
 b:[S('Kiện toàn, công nhận thành viên hai ban','Ủy ban MTTQ xã','Theo nhiệm kỳ / khi cần'),S('Xây dựng chương trình giám sát năm','Ban Thanh tra nhân dân, Ban GSĐTCĐ','Đầu năm'),S('Tham gia giám sát công trình: nhận hồ sơ thiết kế, dự toán; theo dõi thi công, nghiệm thu','Ban GSĐTCĐ','Suốt thời gian thi công'),S('Kiến nghị khi phát hiện sai phạm; theo dõi kết quả xử lý','Hai ban, Ủy ban MTTQ','Kịp thời'),S('Báo cáo kết quả trước hội nghị nhân dân / Ủy ban MTTQ','Hai ban','6 tháng, năm')],
 ck:['Quyết định công nhận thành viên','Chương trình giám sát','Biên bản giám sát công trình','Văn bản kiến nghị','Báo cáo kết quả'],
 loi:['Không được cung cấp hồ sơ công trình','Giám sát hình thức, chỉ ký biên bản nghiệm thu'],
 mau:[['KH','Giám sát đầu tư của cộng đồng công trình …'],['BC','Kết quả hoạt động của Ban Thanh tra nhân dân năm …']]});

/* ===== Văn bản mẫu điền sẵn (vd) và biểu mẫu (bm) cho các trang có sẵn ===== */
const VD={
 ttxd:{vd:[{ten:'Báo cáo kết quả kiểm tra trật tự xây dựng tháng',loai:'BC',ty:'Kết quả kiểm tra, xử lý vi phạm trật tự xây dựng tháng … năm 2026',nd:`Thực hiện chỉ đạo của UBND thành phố Bắc Ninh về tăng cường quản lý trật tự xây dựng, UBND xã Tân Chi báo cáo kết quả tháng … năm 2026 như sau:
I. KẾT QUẢ THỰC HIỆN
1. Công tác kiểm tra: Tổ kiểm tra đã tiến hành … lượt kiểm tra tại … thôn; phát hiện … trường hợp xây dựng không phép, sai phép.
2. Công tác xử lý:
- Lập biên bản vi phạm hành chính: … trường hợp.
- Ban hành quyết định xử phạt: … quyết định, số tiền … đồng.
- Buộc khắc phục hậu quả, tự tháo dỡ: … trường hợp; đã khắc phục … trường hợp.
- Cưỡng chế: … trường hợp.
3. Cấp giấy phép xây dựng nhà ở riêng lẻ: … giấy phép.
II. TỒN TẠI, KHÓ KHĂN
- …
III. NHIỆM VỤ THÁNG TỚI
1. Tiếp tục kiểm tra thường xuyên tại các thôn, tập trung khu vực …
2. Hoàn thành xử lý dứt điểm … trường hợp tồn đọng trước ngày …/…/2026.
3. Tuyên truyền người dân xin phép trước khi xây dựng./.`}],
  bm:[{ten:'Sổ theo dõi công trình vi phạm trật tự xây dựng',cot:['STT','Ngày phát hiện','Chủ công trình','Thôn','Hành vi vi phạm','Số biên bản','Số QĐ xử phạt','Hạn khắc phục','Kết quả','Cán bộ theo dõi'],vd:[[1,'05/11/2026','Nguyễn Văn C','Lạc Vệ','Xây dựng không phép','…/BB-VPHC','…/QĐ-XPHC','05/12/2026','Đang theo dõi','…']]}]},
 hgdd:{vd:[{ten:'Quyết định thành lập Hội đồng hòa giải tranh chấp đất đai',loai:'QD',ty:'Thành lập Hội đồng hòa giải tranh chấp đất đai giữa hộ ông … và hộ ông … tại thôn …',nd:`Căn cứ Luật Tổ chức chính quyền địa phương ngày 16 tháng 6 năm 2025;
Căn cứ Luật Đất đai ngày 18 tháng 01 năm 2024 và các văn bản hướng dẫn thi hành;
Xét Đơn yêu cầu hòa giải tranh chấp đất đai của ông/bà … ngày …/…/2026;
Theo đề nghị của Trưởng phòng Kinh tế.
QUYẾT ĐỊNH:
Điều 1. Thành lập Hội đồng hòa giải tranh chấp đất đai giữa hộ ông/bà … và hộ ông/bà … tại thôn …, xã Tân Chi, gồm:
1. Ông/bà …, Phó Chủ tịch UBND xã — Chủ tịch Hội đồng;
2. Ông/bà …, đại diện Ủy ban MTTQ Việt Nam xã — Thành viên;
3. Ông/bà …, công chức Phòng Kinh tế (địa chính) — Thành viên;
4. Ông/bà …, Trưởng thôn … — Thành viên;
5. Ông/bà …, người có uy tín tại khu dân cư — Thành viên.
Điều 2. Hội đồng có nhiệm vụ thẩm tra, xác minh nguồn gốc, quá trình sử dụng đất; tổ chức hòa giải theo quy định; lập biên bản hòa giải và gửi các bên. Hội đồng tự giải thể sau khi hoàn thành nhiệm vụ.
Điều 3. Quyết định có hiệu lực kể từ ngày ký. Văn phòng HĐND và UBND, Phòng Kinh tế, các thành viên có tên tại Điều 1 và các hộ gia đình liên quan chịu trách nhiệm thi hành Quyết định này./.`}]},
 vbden:{vd:[{ten:'Thông báo kết luận của Chủ tịch UBND tại cuộc họp',loai:'TB',ty:'Kết luận của Chủ tịch UBND xã tại cuộc họp giao ban tháng … năm 2026',nd:`Ngày …/…/2026, đồng chí …, Chủ tịch UBND xã chủ trì cuộc họp giao ban tháng … Tham dự có các đồng chí Phó Chủ tịch UBND xã, Trưởng các phòng, trung tâm. Sau khi nghe báo cáo và ý kiến của các đại biểu, Chủ tịch UBND xã kết luận như sau:
1. Đánh giá chung: …
2. Nhiệm vụ trọng tâm tháng tới:
2.1. Phòng Kinh tế: hoàn thành … ; báo cáo kết quả trước ngày …/…/2026.
2.2. Phòng Văn hóa - Xã hội: tổ chức … ; hoàn thành trước ngày …/…/2026.
2.3. Văn phòng HĐND và UBND: theo dõi, đôn đốc việc thực hiện các nội dung kết luận này; tổng hợp báo cáo tại cuộc họp giao ban tháng sau.
3. Yêu cầu các đơn vị chủ động triển khai, báo cáo khó khăn, vướng mắc (nếu có) về Văn phòng trước ngày …
Văn phòng HĐND và UBND xã thông báo để các đơn vị biết, thực hiện./.`}]},
 hop:{bm:[{ten:'Bảng theo dõi thực hiện kết luận cuộc họp',cot:['STT','Nội dung kết luận','Đơn vị chủ trì','Đơn vị phối hợp','Hạn hoàn thành','Kết quả','Ghi chú'],vd:[[1,'Hoàn thành hồ sơ …','Phòng Kinh tế','Văn phòng','20/12/2026','','']]}]},
 tdkt:{bm:[{ten:'Danh sách trích ngang đề nghị khen thưởng',cot:['STT','Họ và tên','Chức vụ, đơn vị','Hình thức đề nghị','Tóm tắt thành tích','Ghi chú'],vd:[[1,'Nguyễn Văn D','Chuyên viên Phòng Kinh tế','Lao động tiên tiến','Hoàn thành tốt nhiệm vụ …','']]}]},
 tgxh:{vd:[{ten:'Thông báo niêm yết danh sách đề nghị hưởng trợ cấp xã hội',loai:'TB',ty:'Niêm yết công khai danh sách đối tượng đề nghị hưởng trợ cấp xã hội hằng tháng đợt … năm 2026',nd:`Thực hiện quy định về chính sách trợ giúp xã hội đối với đối tượng bảo trợ xã hội, UBND xã Tân Chi thông báo:
1. Niêm yết công khai danh sách … đối tượng đề nghị hưởng trợ cấp xã hội hằng tháng (có danh sách kèm theo) tại trụ sở UBND xã, nhà văn hóa các thôn và trên trang thông tin điện tử của xã.
2. Thời gian niêm yết: từ ngày …/…/2026 đến hết ngày …/…/2026.
3. Trong thời gian niêm yết, nếu có ý kiến, đề nghị tổ chức, cá nhân phản ánh về Phòng Văn hóa - Xã hội (điện thoại …) hoặc gửi trực tiếp tại Trung tâm Phục vụ hành chính công xã.
Hết thời gian niêm yết, UBND xã tổng hợp, xem xét quyết định theo quy định./.`}],
  bm:[{ten:'Danh sách đối tượng đề nghị hưởng trợ cấp xã hội',cot:['STT','Họ và tên','Năm sinh','Thôn','Nhóm đối tượng','Hệ số đề nghị','Ghi chú'],vd:[[1,'Lê Thị E','1940','Vệ Hương','Người cao tuổi','1,0','']]}]},
 'hd-ns':{vd:[{ten:'Báo cáo thẩm tra (Ban Kinh tế - Ngân sách)',loai:'BCTT',ty:'Thẩm tra Tờ trình số …/TTr-UBND ngày …/…/2026 của UBND xã về dự toán ngân sách xã năm 2027',nd:`Thực hiện sự phân công của Thường trực HĐND xã, ngày …/…/2026, Ban Kinh tế - Ngân sách HĐND xã đã họp thẩm tra Tờ trình số …/TTr-UBND của UBND xã về dự toán thu, chi ngân sách xã năm 2027. Ban báo cáo kết quả thẩm tra như sau:
I. VỀ CĂN CỨ, HỒ SƠ
Hồ sơ trình đầy đủ, đúng thời hạn; căn cứ pháp lý phù hợp quy định của Luật Ngân sách nhà nước và hướng dẫn của thành phố.
II. NỘI DUNG THẨM TRA
1. Dự toán thu: tổng thu … triệu đồng, tăng …% so với ước thực hiện năm 2026. Ban nhất trí; đề nghị UBND có giải pháp …
2. Dự toán chi: tổng chi … triệu đồng, trong đó chi đầu tư phát triển … triệu đồng; chi thường xuyên … triệu đồng; dự phòng … triệu đồng. Ban nhất trí; lưu ý …
III. KIẾN NGHỊ
1. Đề nghị UBND xã …
2. Đề nghị HĐND xã xem xét, thông qua dự thảo nghị quyết.
Trên đây là báo cáo thẩm tra của Ban Kinh tế - Ngân sách, kính trình HĐND xã xem xét, quyết định./.`}]},
 'vpdu-ctr':{vd:[{ten:'Chương trình công tác tháng của Ban Thường vụ Đảng ủy',loai:'CTr',ty:'Chương trình công tác tháng … năm 2026',nd:`I. NHIỆM VỤ TRỌNG TÂM
1. Lãnh đạo hoàn thành các chỉ tiêu kinh tế - xã hội năm 2026; chuẩn bị nội dung kỳ họp cuối năm HĐND xã.
2. Chỉ đạo kiểm điểm, đánh giá, xếp loại chất lượng tổ chức đảng, đảng viên năm 2026.
3. …
II. LỊCH CÔNG TÁC CỤ THỂ
1. Tuần 1 (từ …/… đến …/…): Hội nghị Ban Thường vụ cho ý kiến về … Chuẩn bị: Ban Xây dựng Đảng. Dự: Ban Thường vụ.
2. Tuần 2: Làm việc với Đảng ủy UBND xã về tiến độ … Chuẩn bị: Văn phòng Đảng ủy.
3. Tuần 3: Ủy ban Kiểm tra giám sát chuyên đề tại Chi bộ thôn … Chuẩn bị: Ủy ban Kiểm tra.
4. Tuần 4: Hội nghị Ban Chấp hành Đảng bộ xã thường kỳ. Chuẩn bị: Văn phòng Đảng ủy, các ban.
III. TỔ CHỨC THỰC HIỆN
Văn phòng Đảng ủy theo dõi, đôn đốc; các ban, chi bộ, đảng bộ trực thuộc chủ động chuẩn bị nội dung, gửi tài liệu về Văn phòng trước ngày tổ chức ít nhất 03 ngày. Khi có thay đổi, Văn phòng thông báo kịp thời./.`}]},
 'ubkt-gs':{vd:[{ten:'Kế hoạch giám sát chuyên đề',loai:'KH',ty:'Giám sát chuyên đề đối với Chi bộ thôn … về việc thực hiện chế độ sinh hoạt chi bộ năm 2026',nd:`Thực hiện Chương trình kiểm tra, giám sát năm 2026 và Quyết định số …-QĐ/UBKTĐU ngày …/…/2026 của Ủy ban Kiểm tra Đảng ủy xã, Ủy ban Kiểm tra xây dựng Kế hoạch giám sát như sau:
I. MỤC ĐÍCH, YÊU CẦU
Đánh giá việc chấp hành chế độ sinh hoạt, chất lượng sinh hoạt chi bộ; kịp thời nhắc nhở, uốn nắn, phòng ngừa vi phạm. Giám sát đúng nguyên tắc, khách quan; không làm ảnh hưởng hoạt động bình thường của chi bộ.
II. ĐỐI TƯỢNG, NỘI DUNG, THỜI KỲ GIÁM SÁT
1. Đối tượng: Chi bộ thôn …
2. Nội dung: việc chấp hành chế độ sinh hoạt định kỳ, chuyên đề; nội dung, chất lượng nghị quyết chi bộ; thu, nộp đảng phí.
3. Thời kỳ giám sát: từ ngày 01/01/2026 đến thời điểm giám sát.
III. PHƯƠNG PHÁP TIẾN HÀNH
1. Chi bộ xây dựng báo cáo theo đề cương, gửi Đoàn giám sát trước ngày …/…/2026.
2. Đoàn giám sát nghiên cứu sổ biên bản, nghị quyết, sổ thu đảng phí; làm việc với chi ủy.
3. Đoàn giám sát báo cáo kết quả; Ủy ban Kiểm tra thông báo kết quả giám sát.
IV. TỔ CHỨC THỰC HIỆN
1. Đoàn giám sát gồm: đồng chí …, Phó Chủ nhiệm UBKT — Trưởng đoàn; đồng chí … — thành viên.
2. Thời gian: tháng … năm 2026./.`}]},
 'bxdd-hh':{vd:[{ten:'Tờ trình đề nghị tặng Huy hiệu Đảng',loai:'TTr',ty:'Đề nghị tặng Huy hiệu Đảng đợt 3/2/2027',nd:`Căn cứ Quy định của Ban Bí thư về Huy hiệu Đảng và hướng dẫn của Ban Tổ chức Thành ủy;
Căn cứ đề nghị của các chi bộ trực thuộc và kết quả thẩm định của Ban Xây dựng Đảng,
Ban Thường vụ Đảng ủy xã Tân Chi kính trình Ban Thường vụ Thành ủy xem xét, tặng Huy hiệu Đảng đợt 3/2/2027 cho … đồng chí đảng viên, gồm:
- Huy hiệu 30 năm tuổi đảng: … đồng chí;
- Huy hiệu 40 năm tuổi đảng: … đồng chí;
- Huy hiệu 50 năm tuổi đảng: … đồng chí;
(có danh sách trích ngang và hồ sơ kèm theo).
Các đồng chí trong danh sách đã được chi bộ xét, đủ tiêu chuẩn theo quy định.
Kính đề nghị Ban Thường vụ Thành ủy xem xét, quyết định./.`}],
  bm:[{ten:'Danh sách đề nghị tặng Huy hiệu Đảng',cot:['STT','Họ và tên','Năm sinh','Ngày vào Đảng','Ngày chính thức','Chi bộ','Loại huy hiệu','Ghi chú'],vd:[[1,'Nguyễn Văn G','1950','03/02/1977','03/02/1978','Chi bộ thôn Vệ Hương','50 năm','']]}]},
 'vpdu-tc':{bm:[{ten:'Bảng tổng hợp thu, nộp đảng phí',cot:['STT','Chi bộ','Số đảng viên','Số tiền thu (đồng)','Trích giữ lại (đồng)','Nộp cấp trên (đồng)','Ngày nộp','Ghi chú'],vd:[[1,'Chi bộ thôn …',35,1250000,'','','','']]}]},
 gsmt:{vd:[{ten:'Kế hoạch giám sát của Ủy ban MTTQ',loai:'KH',ty:'Giám sát việc thực hiện chính sách hỗ trợ hộ nghèo, hộ cận nghèo năm 2026',nd:`Thực hiện Chương trình giám sát, phản biện xã hội năm 2026, Ban Thường trực Ủy ban MTTQ Việt Nam xã Tân Chi xây dựng kế hoạch giám sát như sau:
I. MỤC ĐÍCH, YÊU CẦU
Giám sát việc thực hiện chính sách hỗ trợ hộ nghèo, hộ cận nghèo; phát hiện, kiến nghị khắc phục hạn chế; bảo vệ quyền lợi hợp pháp của nhân dân. Giám sát khách quan, đúng quy định, không chồng chéo.
II. NỘI DUNG, ĐỐI TƯỢNG
1. Nội dung: việc rà soát, công nhận hộ nghèo, cận nghèo; việc chi trả các chế độ hỗ trợ.
2. Đối tượng: UBND xã (Phòng Kinh tế), Trưởng các thôn …
III. HÌNH THỨC, THỜI GIAN
Nghiên cứu báo cáo, làm việc trực tiếp, khảo sát tại hộ dân; trong tháng … năm 2026.
IV. THÀNH PHẦN ĐOÀN GIÁM SÁT
Trưởng đoàn: đồng chí …, Phó Chủ tịch Ủy ban MTTQ xã; thành viên: đại diện các đoàn thể, Ban Thanh tra nhân dân.
V. TỔ CHỨC THỰC HIỆN
Đoàn giám sát báo cáo kết quả, ban hành văn bản kiến nghị; Ban Thường trực theo dõi việc tiếp thu, giải quyết kiến nghị./.`}]}
};
Object.entries(VD).forEach(([id,o])=>{const p=GD.P.find(x=>x.id===id);if(p)Object.assign(p,o);else (GD.EXTRA=GD.EXTRA||{})[id]=o});
})();
