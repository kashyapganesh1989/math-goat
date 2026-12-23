@echo off
title Math GOAT
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js from https://nodejs.org first. & pause & exit /b)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
node --disable-warning=ExperimentalWarning server/local.js
pause
