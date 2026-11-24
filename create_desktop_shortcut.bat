@echo off
title Create Desktop Shortcut - Gas Pipeline Simulator Pro
echo ==============================================================
echo    CREATING GENUINE WINDOWS DESKTOP SHORTCUT FOR SIMULATOR
echo ==============================================================
echo.

set SCRIPT_DIR=%~dp0
set HTML_PATH=%SCRIPT_DIR%pipe_simulator.html

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "if (-not $desktop -or -not (Test-Path $desktop)) { $desktop = Join-Path $env:USERPROFILE 'OneDrive\Desktop' }; " ^
  "if (-not (Test-Path $desktop)) { $desktop = Join-Path $env:USERPROFILE 'Desktop' }; " ^
  "if (-not (Test-Path $desktop)) { $desktop = '%SCRIPT_DIR%' }; " ^
  "$lnkPath = Join-Path $desktop 'Gas Pipeline Simulator Pro.lnk'; " ^
  "$wsh = New-Object -ComObject WScript.Shell; " ^
  "$sc = $wsh.CreateShortcut($lnkPath); " ^
  "$sc.TargetPath = 'msedge.exe'; " ^
  "$sc.Arguments = '--app=\"file:///%HTML_PATH%\" --window-size=1420,920'; " ^
  "$sc.Description = 'Gas Pipeline Simulator Pro - Joy Sarkar'; " ^
  "$sc.Save(); " ^
  "Write-Host ('[SUCCESS] Shortcut created at: ' + $lnkPath);"

echo.
echo ==============================================================
echo You can now double-click 'Gas Pipeline Simulator Pro' anytime!
echo It runs in native Desktop Window mode without SmartScreen issues.
echo ==============================================================
echo.
pause
