@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 start.py
  if not errorlevel 1 goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  python start.py
  if not errorlevel 1 goto :eof
)
echo [!] Python 3 not found.
echo Install Python 3, or serve the dist folder with any static server (e.g. VS Code Live Server).
echo Do not open dist\index.html directly via file://.
pause
