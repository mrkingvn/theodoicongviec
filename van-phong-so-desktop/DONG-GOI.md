# Đóng gói bản máy tính (Windows)

Bản máy tính dùng Electron 33.2.1, nạp giao diện từ thư mục `van-phong-so` qua giao thức `app://` (chạy không cần mạng).

1. Tải `electron-v33.2.1-win32-x64.zip` từ trang phát hành của Electron trên GitHub, giải nén vào thư mục `VanPhongSo`.
2. Xoá `resources/default_app.asar`, đổi tên `electron.exe` thành `VanPhongSo.exe`.
3. Tạo `resources/app/` gồm `main.js`, `package.json`, `icon.ico`, `icon.png` (thư mục này) và thư mục `web/` (chép toàn bộ `van-phong-so`, bỏ `HUONG-DAN.md`).
4. Đặt `CaiDat.bat`, `CaiDat.ps1`, `GoCaiDat.ps1`, `HuongDan.txt` cạnh thư mục `VanPhongSo`, nén tất cả thành ZIP.
