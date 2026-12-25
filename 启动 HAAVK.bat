@echo off
setlocal EnableExtensions
chcp 65001 >nul
title HAAVK AI Terminal - Local Launcher
cd /d "%~dp0"

if not exist "index.html" (
  echo [HAAVK] index.html was not found next to this launcher.
  pause
  exit /b 1
)

set "BROWSER="
set "PF=%ProgramFiles%"
set "PF86=%ProgramFiles(x86)%"
if exist "%PF%\Google\Chrome\Application\chrome.exe" set "BROWSER=%PF%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%PF86%\Google\Chrome\Application\chrome.exe" set "BROWSER=%PF86%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%PF86%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%PF86%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%PF%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%PF%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER for /f "delims=" %%I in ('where chrome.exe 2^>nul') do if not defined BROWSER set "BROWSER=%%I"
if not defined BROWSER for /f "delims=" %%I in ('where msedge.exe 2^>nul') do if not defined BROWSER set "BROWSER=%%I"
if not defined BROWSER (
  echo [HAAVK] Could not find Google Chrome or Microsoft Edge.
  echo Install one of them and run this launcher again.
  pause
  exit /b 1
)

set "PROFILE=%LOCALAPPDATA%\HAAVK-Terminal\browser-profile"
if not exist "%PROFILE%" mkdir "%PROFILE%" >nul 2>&1
set "PAGE=%~dp0index.html"
set "PAGE=%PAGE:\=/%"
set "PAGEURL=file:///%PAGE%"

if /I "%~1"=="--dry-run" (
  echo BROWSER=%BROWSER%
  echo PROFILE=%PROFILE%
  echo PAGEURL=%PAGEURL%
  exit /b 0
)

echo [HAAVK] Opening the terminal in a dedicated Chrome/Edge app window...
echo [HAAVK] No server is started. Only index.html is loaded.
start "" "%BROWSER%" --user-data-dir="%PROFILE%" --disable-web-security --allow-file-access-from-files --no-first-run --no-default-browser-check --disable-extensions --disable-sync --app="%PAGEURL%" --window-size=1480,940
exit /b 0
