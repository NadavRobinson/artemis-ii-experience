@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
powershell.exe -ExecutionPolicy Bypass -File "%SCRIPT_DIR%scripts\start-public.ps1"

if errorlevel 1 (
  echo.
  echo Launch failed.
  echo.
  pause
  exit /b 1
)

echo.
echo Press any key to close this window.
pause >nul

endlocal
