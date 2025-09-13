#!/usr/bin/env python3
"""
Training script for simplified crop group ML models
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from simple_ml_app import SimpleCropML

def main():
    print("🌱 Starting Simple Crop Group ML Model Training...")
    
    # Initialize ML system
    ml_system = SimpleCropML()
    
    # Load data
    csv_path = '../public/data/crops.csv'
    print(f"📊 Loading data from {csv_path}...")
    df = ml_system.load_data(csv_path)
    
    if df is None:
        print("❌ Failed to load data. Please check the CSV file path.")
        return
    
    print(f"✅ Loaded {len(df)} records")
    print(f"📋 Columns: {list(df.columns)}")
    
    # Preprocess data
    print("🔧 Preprocessing data...")
    df_processed = ml_system.preprocess_data(df)
    
    print(f"🌾 Unique crop groups: {df_processed['Crop_Group'].nunique()}")
    print(f"📊 Crop groups: {df_processed['Crop_Group'].unique()}")
    
    # Train models
    print("🤖 Training ML models...")
    results = ml_system.train_models(df_processed)
    
    # Print results
    print("\n📈 Training Results:")
    print("=" * 50)
    for model, accuracy in results.items():
        print(f"{model.replace('_', ' ').title()}: {accuracy:.4f}")
    
    print("\n✅ Model training completed successfully!")
    print("📁 Models saved in 'models/' directory")
    print("🚀 You can now start the Flask API server")

if __name__ == '__main__':
    main()
