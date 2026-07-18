@echo off
REM Mo bang danh van — chi can double-click (khong can Python)
cd /d "%~dp0"
if exist "www\index.html" (
  start "" "www\index.html"
) else (
  echo Khong tim thay www\index.html
  pause
)
