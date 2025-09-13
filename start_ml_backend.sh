#!/bin/bash

echo "Starting AI Crop Recommendation ML Backend..."
echo

cd backend

echo "Installing Python dependencies..."
pip install -r requirements.txt

echo
echo "Training ML models..."
python train_models.py

echo
echo "Starting Flask API server..."
python app.py
