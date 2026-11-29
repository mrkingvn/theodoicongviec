# Văn phòng số (Tân Chi Số) — hướng dẫn đưa lên mạng và sử dụng

Bộ 115 công cụ văn phòng chạy hoàn toàn trên trình duyệt: PDF, Word, Excel, scan, OCR, ảnh thẻ, chuyển font TCVN3/VNI, văn bản hành chính theo Nghị định 30/2020/NĐ-CP, việc cần làm, lịch, danh bạ, hoá đơn và trợ lý AI.

- Không cần máy chủ riêng, không cần cơ sở dữ liệu: chỉ là các file tĩnh.
- File người dùng xử lý **không bị tải lên đâu cả** — mọi thao tác chạy trên máy của họ.
- Cài được lên điện thoại và máy tính như một ứng dụng, chạy được khi mất mạng (trừ trợ lý AI).

## 1. Đưa ứng dụng lên mạng (chọn một cách)

### Cách A — Netlify Drop (nhanh nhất, miễn phí, khoảng 3 phút)
1. Giải nén file ZIP, được thư mục `van-phong-so`.
2. Mở https://app.netlify.com/drop và đăng nhập (bằng email hoặc tài khoản Google).
3. Kéo thả **cả thư mục** `van-phong-so` vào trang.
4. Netlify cấp một địa chỉ dạng `https://ten-ngau-nhien.netlify.app`. Có thể đổi tên trong *Site configuration → Change site name*, ví dụ `vanphongso-tanchi.netlify.app`.
5. Gửi địa chỉ này cho mọi người.

Muốn cập nhật phiên bản mới: vào trang quản lý site trên Netlify → *Deploys* → kéo thả thư mục mới.

### Cách B — GitHub Pages (miễn phí, lâu dài)
1. Tạo tài khoản tại https://github.com, bấm **New repository**, đặt tên `van-phong-so`, chọn **Public**.
2. Bấm **uploading an existing file**, kéo toàn bộ **nội dung bên trong** thư mục `van-phong-so` (index.html, js, lib, fonts, icons…) vào, bấm **Commit changes**.
3. Vào **Settings → Pages**, mục *Branch* chọn `main` / `(root)`, bấm **Save**.
4. Sau 1–2 phút ứng dụng chạy tại `https://<tên-tài-khoản>.github.io/van-phong-so/`.

### Cách C — Máy chủ / website của cơ quan
Chép nguyên thư mục lên bất kỳ máy chủ web nào (IIS, Apache, Nginx, hosting của cổng thông tin điện tử). Yêu cầu duy nhất: có **HTTPS** để cài được như ứng dụng và chạy khi mất mạng.

> Lưu ý: không mở trực tiếp file `index.html` bằng cách bấm đúp — trình duyệt chặn nhiều chức năng khi chạy từ ổ đĩa. Hãy dùng một trong ba cách trên.

## 2. Cài lên máy
- **Điện thoại Android (Chrome):** mở địa chỉ → menu ⋮ → *Thêm vào Màn hình chính* / *Cài đặt ứng dụng*.
- **iPhone, iPad (Safari):** mở địa chỉ → nút Chia sẻ → *Thêm vào MH chính*.
- **Máy tính (Chrome, Edge):** mở địa chỉ → bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc vào *Cài đặt → Cài ứng dụng* trong chính ứng dụng.

## 3. Lần đầu sử dụng
Vào **Cài đặt** để khai báo:
- Tên cơ quan (in trên văn bản), địa danh ghi ngày tháng, ký hiệu công văn, thẩm quyền ký, chức vụ và họ tên người ký.
- Danh sách phòng, đơn vị; đơn vị dưới cơ sở (thôn, tổ dân phố…).
- Có sẵn mẫu nhanh: UBND xã Tân Chi (mặc định), UBND xã chung, UBND phường, doanh nghiệp.

Mỗi người dùng cài đặt riêng trên máy của mình.

## 4. Trợ lý AI (tuỳ chọn)
Các công cụ AI (OCR, tóm tắt, dịch, soạn công văn, biên bản họp, hỏi đáp tài liệu, bảng → Excel, đọc hoá đơn…) dùng Claude API của Anthropic.
1. Tạo khoá tại https://console.anthropic.com (cần nạp tiền, trả theo lượng dùng).
2. Dán khoá vào **Cài đặt → Trợ lý AI**, bấm *Thử kết nối*.

Không có khoá, mọi công cụ khác vẫn chạy bình thường. Khoá chỉ lưu trên máy người dùng; nội dung gửi cho AI đi qua Internet tới Anthropic, vì vậy **không gửi tài liệu mật**.

## 5. Dữ liệu và sao lưu
Việc cần làm, lịch, ghi chú, danh bạ, sổ hoá đơn, chữ ký đã lưu và cài đặt nằm trong trình duyệt của từng máy. Xoá dữ liệu trình duyệt sẽ mất các mục này — hãy dùng **Cài đặt → Sao lưu dữ liệu** định kỳ, và dùng *Khôi phục* khi chuyển sang máy mới.

## 6. Giới hạn hiện tại
- Chưa đặt/mở mật khẩu PDF, chưa giải nén RAR/7Z, chưa xác minh chữ ký số.
- Tách nền ảnh thẻ chỉ chính xác khi chụp trước phông trơn.
- Trộn thư từ mẫu Word thay toàn bộ đoạn có trường `{{…}}` bằng một kiểu chữ.
- Con dấu, chữ ký chỉ dùng của chính cơ quan, người có thẩm quyền.

## Cấu trúc thư mục
```
index.html            giao diện chính
manifest.webmanifest  thông tin cài đặt ứng dụng
sw.js                 chạy khi mất mạng
js/                   mã các công cụ
lib/                  thư viện xử lý PDF, Excel, Word, mã QR
fonts/                phông chữ tiếng Việt (Tinos ≈ Times New Roman, Be Vietnam Pro)
icons/                biểu tượng ứng dụng
```
Thư viện dùng: pdf-lib, PDF.js, SheetJS, JSZip, mammoth, jsQR, qrcode-generator, JsBarcode, heic2any (giấy phép MIT/Apache); phông Tinos (Apache 2.0) và Be Vietnam Pro (OFL).
