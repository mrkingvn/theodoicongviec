# Cài đặt Văn phòng số cho người dùng hiện tại (không cần quyền quản trị)
$ErrorActionPreference = 'Stop'
$ten = 'Văn phòng số'
$src = Join-Path $PSScriptRoot 'VanPhongSo'
$dst = Join-Path $env:LOCALAPPDATA 'VanPhongSo'
Write-Host "Đang cài $ten vào $dst ..."
Get-Process VanPhongSo -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 500
if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
Copy-Item $src $dst -Recurse
Copy-Item (Join-Path $PSScriptRoot 'GoCaiDat.ps1') $dst
Get-ChildItem $dst -Recurse -File | Unblock-File
$exe = Join-Path $dst 'VanPhongSo.exe'
$ico = Join-Path $dst 'resources\app\icon.ico'
$sh = New-Object -ComObject WScript.Shell
$noi = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($d in $noi) {
  $l = $sh.CreateShortcut((Join-Path $d "$ten.lnk"))
  $l.TargetPath = $exe; $l.WorkingDirectory = $dst; $l.IconLocation = "$ico,0"
  $l.Description = 'Bộ công cụ văn phòng chạy không cần mạng'
  $l.Save()
}
$k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\VanPhongSo'
New-Item $k -Force | Out-Null
Set-ItemProperty $k -Name DisplayName -Value $ten
Set-ItemProperty $k -Name DisplayIcon -Value $ico
Set-ItemProperty $k -Name DisplayVersion -Value '1.0.0'
Set-ItemProperty $k -Name Publisher -Value 'UBND xã Tân Chi'
Set-ItemProperty $k -Name InstallLocation -Value $dst
Set-ItemProperty $k -Name UninstallString -Value "powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$dst\GoCaiDat.ps1`""
Set-ItemProperty $k -Name NoModify -Value 1 -Type DWord
Set-ItemProperty $k -Name NoRepair -Value 1 -Type DWord
Write-Host "Đã cài xong. Biểu tượng '$ten' có ngoài màn hình và trong menu Start."
Start-Process $exe
