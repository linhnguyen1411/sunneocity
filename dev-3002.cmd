@echo off
REM Cổng FE 3002 — không cần npm trong PATH (dùng node.exe + dev-bootstrap).
cd /d "%~dp0"
if not exist "%ProgramFiles%\nodejs\node.exe" (
  echo Khong tim thay Node.js. Cai: winget install OpenJS.NodeJS.LTS
  pause
  exit /b 1
)
call "%ProgramFiles%\nodejs\node.exe" "%~dp0scripts\dev-bootstrap.mjs"
