@echo off
title sun-tower dev
cd /d "%~dp0"
set "NODE=%ProgramFiles%\nodejs\node.exe"
set "NPM=%ProgramFiles%\nodejs\npm.cmd"
if not exist "%NODE%" (
  echo Khong tim thay Node.js. Cai: winget install OpenJS.NodeJS.LTS
  pause
  exit /b 1
)
if exist "%NPM%" (
  call "%NPM%" run build
) else (
  call npm run build
)
if errorlevel 1 (
  echo npm run build that bai.
  pause
  exit /b 1
)
"%NODE%" "%~dp0scripts\dev-bootstrap.mjs"
