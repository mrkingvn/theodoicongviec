# Gỡ cài đặt Văn phòng số
$ten = 'Văn phòng số'
$dst = Join-Path $env:LOCALAPPDATA 'VanPhongSo'
Get-Process VanPhongSo -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 500
foreach ($d in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  Remove-Item (Join-Path $d "$ten.lnk") -ErrorAction SilentlyContinue
}
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\VanPhongSo' -Recurse -ErrorAction SilentlyContinue
$data = Join-Path $env:APPDATA 'VanPhongSo'
Add-Type -AssemblyName System.Windows.Forms
$xoa = [System.Windows.Forms.MessageBox]::Show("Xoá luôn dữ liệu đã lưu (việc cần làm, lịch, danh bạ, sổ hoá đơn, cài đặt)?`n`nChọn No để giữ lại, cài lại sau vẫn dùng tiếp.", $ten, 'YesNo', 'Question')
if ($xoa -eq 'Yes') { Remove-Item $data -Recurse -Force -ErrorAction SilentlyContinue }
Start-Process powershell.exe -WindowStyle Hidden -ArgumentList "-NoProfile -Command Start-Sleep 2; Remove-Item -LiteralPath '$dst' -Recurse -Force"
[System.Windows.Forms.MessageBox]::Show('Đã gỡ cài đặt Văn phòng số.', $ten) | Out-Null
