@echo off
echo Starting Crop Prediction AI System...
echo.

cd /d "%~dp0"

echo Starting ML Backend...
start "ML Backend" cmd /k "cd backend && python simple_ml_app.py"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend...
start "Frontend" cmd /k "npm run dev"

echo.
echo System started!
echo - Backend: http://localhost:5000
echo - Frontend: http://localhost:5173
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping services...
taskkill /f /im python.exe > nul 2>&1
taskkill /f /im node.exe > nul 2>&1

echo System stopped.
pause
