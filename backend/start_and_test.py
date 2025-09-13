import subprocess
import time
import sys
import os
import threading
import requests

def start_backend():
    """Start the backend server"""
    print("Starting ML backend server...")
    try:
        # Start the Flask app
        process = subprocess.Popen([sys.executable, "simple_ml_app.py"], 
                                 stdout=subprocess.PIPE, 
                                 stderr=subprocess.PIPE,
                                 text=True)
        return process
    except Exception as e:
        print(f"Error starting backend: {e}")
        return None

def test_api():
    """Test the API endpoints"""
    time.sleep(5)  # Wait for server to start
    
    base_url = "http://localhost:5000/api"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend is running and healthy")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Backend not responding: {e}")
        return False

def main():
    print("🚀 Starting Crop Prediction ML Backend")
    print("=" * 50)
    
    # Start backend
    process = start_backend()
    if not process:
        print("Failed to start backend")
        return
    
    try:
        # Test API
        if test_api():
            print("\n✅ Backend is ready!")
            print("🌐 API is running at: http://localhost:5000")
            print("📊 Health check: http://localhost:5000/api/health")
            print("🔮 Prediction: http://localhost:5000/api/predict")
            print("\nPress Ctrl+C to stop the server")
            
            # Keep the process running
            process.wait()
        else:
            print("❌ Backend failed to start properly")
            process.terminate()
            
    except KeyboardInterrupt:
        print("\n🛑 Stopping backend...")
        process.terminate()
        process.wait()
        print("✅ Backend stopped")

if __name__ == "__main__":
    main()
