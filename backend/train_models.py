#!/usr/bin/env python3
"""
Training script for crop recommendation ML models
Run this script to train and save the models
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import CropRecommendationML
import json

def main():
    print("🌱 Starting Crop Recommendation ML Model Training...")
    
    # Initialize ML system
    ml_system = CropRecommendationML()
    
    # Load data
    csv_path = '../public/data/crops.csv'
    print(f"📊 Loading data from {csv_path}...")
    df = ml_system.load_data(csv_path)
    
    if df is None:
        print("❌ Failed to load data. Please check the CSV file path.")
        return
    
    print(f"✅ Loaded {len(df)} records")
    print(f"📋 Columns: {list(df.columns)}")
    print(f"🌾 Unique crops: {df['Crop'].nunique()}")
    
    # Preprocess data
    print("🔧 Preprocessing data...")
    df_processed = ml_system.preprocess_data(df)
    
    # Train models
    print("🤖 Training ML models...")
    results = ml_system.train_models(df_processed)
    
    # Print results
    print("\n📈 Training Results:")
    print("=" * 50)
    for model, accuracy in results.items():
        print(f"{model.replace('_', ' ').title()}: {accuracy:.4f}")
    
    # Get feature importance
    print("\n🔍 Feature Importance (Random Forest):")
    print("=" * 50)
    importance = ml_system.get_feature_importance()
    if importance:
        for feature, score in importance[:10]:  # Top 10 features
            print(f"{feature}: {score:.4f}")
    
    print("\n✅ Model training completed successfully!")
    print("📁 Models saved in 'models/' directory")
    print("🚀 You can now start the Flask API server")

if __name__ == '__main__':
    main()
