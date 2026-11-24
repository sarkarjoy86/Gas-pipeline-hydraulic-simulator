@echo off
title Build Standalone Windows EXE
echo ==============================================================
echo        GAS PIPELINE SIMULATOR PRO - EXE BUILDER
echo ==============================================================
echo.
echo This script will package the simulation software into a standalone .exe file.
echo Requirements: Internet connection (first time only to fetch electron runtime).
echo.
pause

set SCRIPT_DIR=%~dp0
cd /d "%SCRIPT_DIR%"

echo [1/3] Installing Electron build tools (if not already installed)...
call npm install --save-dev electron electron-builder

if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm install failed. Please check your internet connection or Node.js installation.
    pause
    goto :eof
)

echo [2/3] Building portable Windows executable (.exe)...
call npm run build:win

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==============================================================
    echo [SUCCESS] Build finished! 
    echo Your standalone executable (.exe) is located in the "dist" folder:
    echo "%SCRIPT_DIR%dist"
    echo ==============================================================
    explorer "%SCRIPT_DIR%dist"
) else (
    echo [ERROR] Build encountered an error.
)

pause
