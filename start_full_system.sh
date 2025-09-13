#!/bin/bash

echo "========================================"
echo "  AI Crop Recommendation System"
echo "  Starting Full System..."
echo "========================================"
echo

echo "[1/4] Installing Python dependencies..."
cd backend
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Error installing Python dependencies!"
    exit 1
fi

echo
echo "[2/4] Training ML models..."
python train_simple_models.py
if [ $? -ne 0 ]; then
    echo "Error training ML models!"
    exit 1
fi

echo
echo "[3/4] Starting ML Backend API..."
python simple_ml_app.py &
BACKEND_PID=$!

echo
echo "[4/4] Starting React Frontend..."
cd ..
npm run dev &
FRONTEND_PID=$!

echo
echo "========================================"
echo "  System Started Successfully!"
echo "========================================"
echo
echo "ML Backend: http://localhost:5000"
echo "React App:  http://localhost:8080"
echo
echo "Press Ctrl+C to stop both services"

# Function to cleanup on exit
cleanup() {
    echo "Stopping services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for both processes
wait
