@echo off
title Gas Pipeline Simulator Pro Launcher
echo ==============================================================
echo        GAS PIPELINE SIMULATOR PRO - DESKTOP LAUNCHER
echo ==============================================================
echo.

set SCRIPT_DIR=%~dp0
set HTML_PATH=%SCRIPT_DIR%pipe_simulator.html

rem Check if Electron is installed and user wants Electron
if exist "%SCRIPT_DIR%node_modules\electron" (
    echo [1/2] Launching with Electron Runtime...
    npx electron "%SCRIPT_DIR%"
    goto :eof
)

rem Otherwise launch via Edge Standalone App Mode (Zero-install native window)
echo [1/2] Launching native desktop window...
where msedge >nul 2>nul
if %ERRORLEVEL% equ 0 (
    start msedge --app="file:///%HTML_PATH%" --window-size=1400,900
    goto :done
)

rem Check Chrome
where chrome >nul 2>nul
if %ERRORLEVEL% equ 0 (
    start chrome --app="file:///%HTML_PATH%" --window-size=1400,900
    goto :done
)

rem Fallback to default browser
start "" "%HTML_PATH%"

:done
echo [2/2] Software started successfully!
timeout /t 2 >nul
