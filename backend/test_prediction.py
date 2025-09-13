import sys
sys.path.append('.')
from simple_ml_app import ml_system

# Test model loading
print('Testing model loading...')
if ml_system.load_models():
    print('Models loaded successfully!')
    
    # Test prediction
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
    
    result = ml_system.predict_crop_group(test_data, 'ensemble')
    print('Prediction result:')
    print('  Prediction:', result['prediction'])
    print('  Individual predictions:', result['individual_predictions'])
    print('  Probabilities keys:', list(result['probabilities'].keys()))
    print('SUCCESS: Prediction working!')
else:
    print('Failed to load models')
