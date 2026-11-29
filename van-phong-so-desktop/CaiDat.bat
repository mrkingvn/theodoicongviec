@echo off
chcp 65001 >nul
title Cai dat Van phong so
echo Dang cai dat Van phong so, vui long cho...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0CaiDat.ps1"
if errorlevel 1 (
  echo.
  echo Cai dat KHONG thanh cong. Hay giai nen toan bo file ZIP truoc khi chay CaiDat.bat.
  pause
) else (
  timeout /t 3 >nul
)
