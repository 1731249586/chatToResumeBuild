@echo off
title OpenResume

echo Starting OpenResume...
echo.

:: Kill any existing processes on ports 3000 and 8000
echo Checking ports...
for /f "tokens=2" %%a in ('tasklist /FI "IMAGENAME eq node.exe" /FO LIST ^| findstr "PID"') do (
    for /f "tokens=*" %%b in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
        echo Killing node on 3000
    )
)
for /f "tokens=2" %%a in ('tasklist /FI "IMAGENAME eq python.exe" /FO LIST ^| findstr "PID"') do (
    for /f "tokens=*" %%b in ('netstat -ano ^| findstr :8000 ^| findstr LISTENING') do (
        echo Killing python on 8000
    )
)

echo.
echo Starting Python API server on port 8000...
cd /d "%~dp0api"
start "API Server" cmd /c "python main.py > ..\api.log 2>&1"

echo Waiting for API server to start...
timeout /t 3 /nobreak >nul

echo.
echo Starting Next.js frontend on port 3000...
cd /d "%~dp0"
start "Next.js Frontend" cmd /c "npm run dev"

echo.
echo ================================================
echo OpenResume is starting...
echo - API Server: http://localhost:8000
echo - Frontend: http://localhost:3000
echo ================================================
echo.
echo Close this window to exit

pause >nul
