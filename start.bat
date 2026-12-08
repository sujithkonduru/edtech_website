@echo off
setlocal
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js and npm were not found. Install Node.js LTS, then run this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing project dependencies. This may take a few minutes the first time.
  call npm install
  if errorlevel 1 goto failed
)

echo Starting Stackenzo EdTech. Use the localhost address shown below.
call npm run dev
if errorlevel 1 goto failed
exit /b 0

:failed
echo.
echo The project could not start. Check the message above and try again.
pause
exit /b 1
