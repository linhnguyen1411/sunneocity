@echo off
REM Giai phong port API (mac dinh 3001) tren Windows
set "PORT=%~1"
if "%PORT%"=="" set "PORT=3001"
echo Tim process dang dung port %PORT% ...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%PORT%" ^| findstr LISTENING') do (
  echo Dang tat PID %%a ...
  taskkill /PID %%a /F 2>nul
)
echo Xong. Chay lai npm run dev hoac start.cmd
