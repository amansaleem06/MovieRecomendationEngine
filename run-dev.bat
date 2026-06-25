@echo off
cd /d "%~dp0"
echo ============================================
echo  Movie Recommendation System - Dev Server
echo ============================================
echo.
echo Installing dependencies (this may take a minute)...
call npm install
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo ERROR: npm install failed. Make sure Node.js is installed.
  pause
  exit /b 1
)
echo.
echo Starting development server at http://localhost:3000
echo Press Ctrl+C to stop the server.
echo.
call npm run dev
