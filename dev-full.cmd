@echo off
cd /d "%~dp0"
set "PATH=%ProgramFiles%\nodejs;%PATH%"
if not exist "%ProgramFiles%\nodejs\node.exe" (
  echo Khong tim thay Node.js tai "%ProgramFiles%\nodejs"
  echo Cai Node LTS: winget install OpenJS.NodeJS.LTS
  pause
  exit /b 1
)
call "%ProgramFiles%\nodejs\node.exe" "%~dp0scripts\dev-bootstrap.mjs" %*
