@echo off
cd /d "%~dp0"
echo Dang tat cac port dev sun-tower (3001 API, 3002 Vite, va port thuong gap)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\stop-ports.ps1"
echo Xong.
