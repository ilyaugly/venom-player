@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Требуется Node.js 22.12 или новее.
  pause
  exit /b 1
)
if "%~1"=="" (
  node tools\launcher.cjs build-demo --yes
) else (
  node tools\launcher.cjs %*
)
set "RESULT=%ERRORLEVEL%"
if not "%RESULT%"=="0" pause
exit /b %RESULT%
