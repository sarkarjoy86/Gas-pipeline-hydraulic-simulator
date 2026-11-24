@echo off
setlocal
cd /d "%~dp0"

echo ===============================================================
echo  [DevOps] Gas Pipeline Simulator Pro - Git Flow Automation
echo ===============================================================
echo.

where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Git is not installed or not in PATH!
    echo Please install Git for Windows from: https://git-scm.com/download/win
    echo After installing, rerun this script.
    pause
    exit /b 1
)

echo [1/6] Initializing local repository...
if not exist ".git" (
    git init
)

echo [2/6] Configuring remote origin...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/sarkarjoy86/Gas-pipeline-hydraulic-simulator.git

echo [3/6] Fetching remote and syncing main...
git fetch origin
git checkout -B main
git pull origin main --rebase --allow-unrelated-histories >nul 2>&1

echo [4/6] Creating & checking out feature branch: feature/initial-project-setup...
git checkout -B feature/initial-project-setup

echo [5/6] Staging project files...
git add .gitignore index.html pipe_simulator.html README.md package.json package-lock.json main.js run_desktop_app.bat create_desktop_shortcut.bat build_exe.bat unblock_exe.bat "Pipe size and Flow calculation - Copy.xls"

echo [6/6] Committing with Conventional Commit...
git commit -m "feat: setup initial architecture, hydraulic simulation engine, and .gitignore"

echo.
echo ===============================================================
echo  Pushing to remote feature branch...
echo ===============================================================
git push -u origin feature/initial-project-setup

echo.
echo [DONE] Feature branch pushed to GitHub!
echo Open PR: https://github.com/sarkarjoy86/Gas-pipeline-hydraulic-simulator/compare/main...feature/initial-project-setup?expand=1
pause
