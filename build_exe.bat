@echo off
title Build Windows Installer
cd /d "%~dp0"
echo ==============================================================
echo    GAS PIPELINE SIMULATOR PRO - WINDOWS INSTALLER BUILDER
echo ==============================================================
echo.
echo Builds dist\GasPipelineSimulatorPro-Setup-x.y.z.exe (per-user installer, Windows 10/11 64-bit).
echo The first build needs an internet connection to fetch the Electron runtime.
echo If you own a code-signing certificate, set CSC_LINK and CSC_KEY_PASSWORD first (see SIGNING.md).
echo.
pause

echo [1/2] Installing build tools...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed - check Node.js and the internet connection.
    pause
    exit /b 1
)

echo [2/2] Building the installer...
call npm run dist
if errorlevel 1 (
    echo [ERROR] The build failed. See the messages above.
    pause
    exit /b 1
)

echo.
echo ==============================================================
echo  Done. The installer is in the "dist" folder.
echo  Unsigned installers show a Windows SmartScreen notice - see SIGNING.md.
echo ==============================================================
explorer "%~dp0dist"
pause
