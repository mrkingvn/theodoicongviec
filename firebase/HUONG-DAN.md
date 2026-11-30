# Cấu hình Firebase cho app Theo dõi công việc

## 1. Bật đăng nhập Google
Firebase Console → dự án `ubnd-xa-tan-chi` → **Authentication** → **Sign-in method** → **Google** → Enable → Save.

Tiếp theo vào **Authentication → Settings → Authorized domains** → **Add domain** → nhập `mrkingvn.github.io`.

## 2. Quy tắc bảo mật
- **Firestore Database → Rules**: dán nội dung file `firestore.rules`. Thay `UID_QUAN_TRI_KHOI_TAO` bằng UID tài khoản Google của quản trị. UID xem ở Authentication → Users sau khi người đó đăng nhập app lần đầu. Sau đó bấm **Publish**.
- **Storage → Rules**: dán nội dung file `storage.rules` rồi bấm **Publish**.

Nếu có trục trặc: vào trang Rules → **History** (lịch sử) → chọn bản trước → **Restore**.

## 3. Chuyển sang bắt buộc đăng nhập
1. Quản trị đăng nhập app bằng Google. Lần đầu, hệ thống tự tạo cấu hình và cấp quyền quản trị.
2. Đăng tin lên Bảng tin để mọi cán bộ bấm **Đăng ký bằng Google** và chọn đúng tên mình.
3. Vào tab **🛡️ Quản trị** để duyệt từng tài khoản.
4. Khi đã đủ người, bấm **Bật bắt buộc đăng nhập Google**. Có thể tắt lại bất cứ lúc nào.

## Dữ liệu
| Đường dẫn | Nội dung |
|---|---|
| `ubnd-tanchi/kpi-data` | Dữ liệu chính (công việc, cán bộ, nhật ký) — giữ nguyên như cũ |
| `cau-hinh/chung` | Chế độ đăng nhập, danh sách email quản trị, số phút tự khoá |
| `nguoi-dung/{uid}` | Tài khoản Google, trạng thái duyệt, cán bộ được gắn, các máy đã đăng nhập |
| `truy-cap/*`, `thong-ke/*` | Nhật ký mở trang, bộ đếm theo ngày và tổng |
| `bang-tin/*` | Bảng tin nội bộ |
| `bao-cao/*` | Báo cáo về một mối |
