@echo off
title Unblock Standalone EXE - Windows Security
echo ==============================================================
echo       UNBLOCK STANDALONE EXE FROM WINDOWS DEFENDER / SAC
echo ==============================================================
echo.
echo Windows 11 Smart App Control blocks newly built custom .exe files
echo because they are generated locally without a $500 paid digital certificate.
echo.
echo Running PowerShell Unblock-File...

powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-ChildItem -Path '%~dp0dist' -Filter '*.exe' -Recurse | ForEach-Object { Unblock-File -Path $_.FullName; Write-Host ('Unblocked: ' + $_.Name) }"

echo.
echo ==============================================================
echo If SmartScreen or Smart App Control still prompts:
echo 1. Right-click the .exe file in the 'dist' folder
echo 2. Click 'Properties' (বৈশিষ্ট্য)
echo 3. At the bottom, check the 'Unblock' (আনব্লক) box
echo 4. Click 'Apply' -> 'OK'
echo 5. Or in SmartScreen popup, click 'More info' -> 'Run anyway'
echo ==============================================================
echo.
pause
