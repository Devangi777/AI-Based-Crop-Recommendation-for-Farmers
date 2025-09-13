import requests
import json
import time
import subprocess
import sys
import os

def test_api():
    """Test the ML API endpoints"""
    
    # Test data
    test_data = {
        "nitrogen": 90,
        "phosphorus": 42,
        "potassium": 43,
        "temperature": 25,
        "humidity": 65,
        "pH": 6.5,
        "rainfall": 150,
        "state": "Punjab",
        "season": "Kharif",
        "soil_type": "Alluvial",
        "irrigation": "Medium",
        "carbon_footprint": "Medium",
        "model": "ensemble"
    }
    
    base_url = "http://localhost:5000/api"
    
    print("Testing ML API...")
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {e}")
        return False
    
    # Test model status
    try:
        response = requests.get(f"{base_url}/models/status", timeout=5)
        if response.status_code == 200:
            status = response.json()
            print("✅ Model status check passed")
            print(f"   Models loaded: {status['models_loaded']}")
            print(f"   Available models: {status['available_models']}")
        else:
            print(f"❌ Model status check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Model status check failed: {e}")
        return False
    
    # Test prediction endpoint
    try:
        response = requests.post(f"{base_url}/predict", 
                               json=test_data, 
                               headers={'Content-Type': 'application/json'},
                               timeout=10)
        if response.status_code == 200:
            result = response.json()
            print("✅ Prediction test passed")
            print(f"   Prediction: {result['prediction']}")
            print(f"   Individual predictions: {result['individual_predictions']}")
            print(f"   Probabilities available: {'probabilities' in result}")
        else:
            print(f"❌ Prediction test failed: {response.status_code}")
            print(f"   Error: {response.text}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Prediction test failed: {e}")
        return False
    
    print("\n🎉 All API tests passed! The backend is working correctly.")
    return True

if __name__ == "__main__":
    test_api()
