import sys
sys.path.append('.')
from simple_ml_app import ml_system
import pandas as pd

# Test model loading
print('Testing model loading...')
if ml_system.load_models():
    print('Models loaded successfully!')
    print('Feature columns:', ml_system.feature_columns)
    print('Categorical columns:', ml_system.categorical_columns)
    print('Encoders keys:', list(ml_system.encoders.keys()))
    
    # Test data preparation
    test_data = {
        'N': 90,
        'P': 42,
        'K': 43,
        'Temperature': 25,
        'Humidity': 65,
        'pH': 6.5,
        'Rainfall': 150,
        'State': 'Punjab',
        'Season': 'Kharif',
        'Soil_Type': 'Alluvial',
        'Irrigation': 'Medium',
        'Carbon_Footprint': 'Medium'
    }
    
    # Create input DataFrame
    input_df = pd.DataFrame([{
        'N': float(test_data.get('N', 0)),
        'P': float(test_data.get('P', 0)),
        'K': float(test_data.get('K', 0)),
        'Temperature': float(test_data.get('Temperature', 25)),
        'Humidity': float(test_data.get('Humidity', 65)),
        'pH': float(test_data.get('pH', 6.5)),
        'Rainfall': float(test_data.get('Rainfall', 150))
    }])
    
    print('Initial input_df columns:', list(input_df.columns))
    
    # Add categorical features
    for col in ml_system.categorical_columns:
        if col in test_data:
            input_df[col] = test_data[col]
        else:
            defaults = {
                'State': 'Punjab',
                'Season': 'Kharif',
                'Soil_Type': 'Alluvial',
                'Irrigation': 'Medium',
                'Carbon_Footprint': 'Medium'
            }
            input_df[col] = defaults.get(col, 'Unknown')
    
    print('After adding categorical columns:', list(input_df.columns))
    
    # Encode categorical variables
    for col in ml_system.categorical_columns:
        if col in ml_system.encoders:
            try:
                if input_df[col].iloc[0] not in ml_system.encoders[col].classes_:
                    input_df[col] = ml_system.encoders[col].classes_[0]
                input_df[f'{col}_encoded'] = ml_system.encoders[col].transform(input_df[col])
                print(f'Encoded {col}: {input_df[f"{col}_encoded"].iloc[0]}')
            except Exception as e:
                print(f'Error encoding {col}: {e}')
                input_df[f'{col}_encoded'] = 0
    
    print('After encoding:', list(input_df.columns))
    print('Final input_df shape:', input_df.shape)
    
    # Check if all required features are present
    missing_features = []
    for feature in ml_system.feature_columns:
        if feature not in input_df.columns:
            missing_features.append(feature)
    
    print('Missing features:', missing_features)
    
else:
    print('Failed to load models')
