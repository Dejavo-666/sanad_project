@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto no_node

set "NODE_MAJOR="
for /f "tokens=1 delims=." %%v in ('node -v') do set "NODE_MAJOR=%%v"
set "NODE_MAJOR=%NODE_MAJOR:v=%"
if not "%NODE_MAJOR%"=="24" goto wrong_node

node scripts\start.ts
set "EXIT_CODE=%errorlevel%"
if not "%EXIT_CODE%"=="0" pause
exit /b %EXIT_CODE%

:no_node
echo Node.js was not found on this computer.
echo Install Node.js version 24 (LTS) from https://nodejs.org
echo Then double-click start-sanad.cmd again.
pause
exit /b 1

:wrong_node
echo Sanad needs Node.js version 24 (LTS).
echo This computer has Node.js:
node -v
echo Install Node.js version 24 (LTS) from https://nodejs.org
echo Then double-click start-sanad.cmd again.
pause
exit /b 1
