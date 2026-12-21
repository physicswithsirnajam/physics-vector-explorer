@echo off
setlocal
cd /d "%~dp0"
py -3 -c "import sys; raise SystemExit(sys.version_info < (3,10))" >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0preview.py" --open
  if errorlevel 1 pause
  exit /b
)
for /f "delims=" %%P in ('where python.exe 2^>nul ^| findstr /l /v /i WindowsApps') do (
  "%%P" -c "import sys; raise SystemExit(sys.version_info < (3,10))" >nul 2>nul
  if not errorlevel 1 (
    "%%P" "%~dp0preview.py" --open
    if errorlevel 1 pause
    exit /b
  )
)
echo Python 3.10+ was not found on this Windows computer.
echo This launcher did not install anything or change Windows settings.
pause
exit /b 1
