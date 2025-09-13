@echo off
echo ========================================
echo   AI Crop Recommendation System
echo   Starting Full System...
echo ========================================
echo.

echo [1/4] Installing Python dependencies...
cd backend
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Error installing Python dependencies!
    pause
    exit /b 1
)

echo.
echo [2/4] Training ML models...
python train_simple_models.py
if %errorlevel% neq 0 (
    echo Error training ML models!
    pause
    exit /b 1
)

echo.
echo [3/4] Starting ML Backend API...
start "ML Backend" cmd /k "python simple_ml_app.py"

echo.
echo [4/4] Starting React Frontend...
cd ..
start "React Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo   System Started Successfully!
echo ========================================
echo.
echo ML Backend: http://localhost:5000
echo React App:  http://localhost:8080
echo.
echo Both windows will stay open.
echo Close them when you're done.
echo.
pause
