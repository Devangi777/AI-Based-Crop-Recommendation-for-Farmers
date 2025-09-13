from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score
import xgboost as xgb

app = Flask(__name__)
CORS(app)

# Global variables for models and encoders
models = {}
encoders = {}
scaler = None
feature_columns = ['N', 'P', 'K', 'Temperature', 'Humidity', 'pH', 'Rainfall']

class SimpleCropML:
    def __init__(self):
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        self.feature_columns = ['N', 'P', 'K', 'Temperature', 'Humidity', 'pH', 'Rainfall']
        
    def load_data(self, csv_path):
        """Load and preprocess the crop data"""
        try:
            df = pd.read_csv(csv_path)
            print(f"Loaded {len(df)} records from CSV")
            return df
        except Exception as e:
            print(f"Error loading data: {e}")
            return None
    
    def group_crops(self, df):
        """Group similar crops into categories for better classification"""
        crop_groups = {
            'Cereals': ['rice', 'wheat', 'maize', 'barley'],
            'Pulses': ['chickpea', 'kidneybeans', 'pigeonpeas', 'mothbeans', 'mungbean', 'blackgram', 'lentil'],
            'Fruits': ['mango', 'grapes', 'apple', 'banana', 'watermelon', 'muskmelon', 'papaya', 'pomegranate', 'orange'],
            'Vegetables': ['potato', 'onion'],
            'Cash Crops': ['cotton', 'sugarcane', 'jute', 'coffee', 'groundnut', 'mustard'],
            'Others': ['coconut']
        }
        
        def get_crop_group(crop_name):
            crop_lower = crop_name.lower()
            for group, crops in crop_groups.items():
                if crop_lower in crops:
                    return group
            return 'Others'
        
        df['Crop_Group'] = df['Crop'].apply(get_crop_group)
        return df
    
    def preprocess_data(self, df):
        """Preprocess the data for ML models"""
        df_processed = df.copy()
        
        # Group crops first
        df_processed = self.group_crops(df_processed)
        
        # Encode categorical variables
        categorical_columns = ['State', 'Season', 'Soil_Type', 'Irrigation', 'Carbon_Footprint']
        
        for col in categorical_columns:
            if col in df_processed.columns:
                le = LabelEncoder()
                df_processed[f'{col}_encoded'] = le.fit_transform(df_processed[col])
                self.encoders[col] = le
        
        # Encode target variable (Crop Group)
        if 'Crop_Group' in df_processed.columns:
            le_crop = LabelEncoder()
            df_processed['Crop_Group_encoded'] = le_crop.fit_transform(df_processed['Crop_Group'])
            self.encoders['Crop_Group'] = le_crop
        
        # Add encoded features to feature columns
        self.feature_columns.extend([f'{col}_encoded' for col in categorical_columns if col in df_processed.columns])
        
        return df_processed
    
    def train_models(self, df):
        """Train all ML models"""
        print("Starting model training...")
        
        # Prepare features and target
        X = df[self.feature_columns]
        y = df['Crop_Group_encoded']
        
        print(f"Number of crop groups: {len(df['Crop_Group'].unique())}")
        print(f"Crop groups: {df['Crop_Group'].unique()}")
        
        # Split the data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train Random Forest
        print("Training Random Forest...")
        rf_model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        rf_model.fit(X_train_scaled, y_train)
        rf_pred = rf_model.predict(X_test_scaled)
        rf_accuracy = accuracy_score(y_test, rf_pred)
        print(f"Random Forest Accuracy: {rf_accuracy:.4f}")
        
        # Train SVM
        print("Training SVM...")
        svm_model = SVC(
            kernel='rbf',
            C=1.0,
            random_state=42,
            probability=True
        )
        svm_model.fit(X_train_scaled, y_train)
        svm_pred = svm_model.predict(X_test_scaled)
        svm_accuracy = accuracy_score(y_test, svm_pred)
        print(f"SVM Accuracy: {svm_accuracy:.4f}")
        
        # Train XGBoost
        print("Training XGBoost...")
        xgb_model = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            n_jobs=-1
        )
        xgb_model.fit(X_train_scaled, y_train)
        xgb_pred = xgb_model.predict(X_test_scaled)
        xgb_accuracy = accuracy_score(y_test, xgb_pred)
        print(f"XGBoost Accuracy: {xgb_accuracy:.4f}")
        
        # Store models
        self.models = {
            'random_forest': rf_model,
            'svm': svm_model,
            'xgboost': xgb_model
        }
        
        # Save models
        self.save_models()
        
        return {
            'random_forest_accuracy': rf_accuracy,
            'svm_accuracy': svm_accuracy,
            'xgboost_accuracy': xgb_accuracy
        }
    
    def save_models(self):
        """Save trained models and encoders"""
        try:
            os.makedirs('models', exist_ok=True)
            
            for name, model in self.models.items():
                joblib.dump(model, f'models/{name}_model.pkl')
            
            joblib.dump(self.encoders, 'models/encoders.pkl')
            joblib.dump(self.scaler, 'models/scaler.pkl')
            
            print("Models saved successfully!")
        except Exception as e:
            print(f"Error saving models: {e}")
    
    def load_models(self):
        """Load pre-trained models"""
        try:
            for name in ['random_forest', 'svm', 'xgboost']:
                self.models[name] = joblib.load(f'models/{name}_model.pkl')
            
            self.encoders = joblib.load('models/encoders.pkl')
            self.scaler = joblib.load('models/scaler.pkl')
            
            print("Models loaded successfully!")
            return True
        except Exception as e:
            print(f"Error loading models: {e}")
            return False
    
    def predict_crop_group(self, input_data, model_name='ensemble'):
        """Predict crop group using specified model"""
        try:
            input_df = pd.DataFrame([input_data])
            
            # Encode categorical variables
            for col, encoder in self.encoders.items():
                if col == 'Crop_Group':
                    continue
                if col in input_df.columns:
                    input_df[f'{col}_encoded'] = encoder.transform(input_df[col])
                else:
                    input_df[f'{col}_encoded'] = 0
            
            # Select features
            X = input_df[self.feature_columns]
            
            # Scale features
            X_scaled = self.scaler.transform(X)
            
            if model_name == 'ensemble':
                # Use ensemble of all models
                predictions = {}
                probabilities = {}
                
                for name, model in self.models.items():
                    pred = model.predict(X_scaled)[0]
                    prob = model.predict_proba(X_scaled)[0]
                    predictions[name] = pred
                    probabilities[name] = prob
                
                # Get most common prediction
                from collections import Counter
                all_predictions = list(predictions.values())
                ensemble_pred = Counter(all_predictions).most_common(1)[0][0]
                
                # Convert encoded prediction back to crop group name
                crop_group_encoder = self.encoders.get('Crop_Group')
                if crop_group_encoder:
                    ensemble_pred_name = crop_group_encoder.inverse_transform([ensemble_pred])[0]
                else:
                    ensemble_pred_name = ensemble_pred
                
                return {
                    'prediction': ensemble_pred_name,
                    'individual_predictions': predictions,
                    'probabilities': probabilities
                }
            else:
                # Use specific model
                model = self.models.get(model_name)
                if not model:
                    raise ValueError(f"Model {model_name} not found")
                
                prediction = model.predict(X_scaled)[0]
                probability = model.predict_proba(X_scaled)[0]
                
                # Convert encoded prediction back to crop group name
                crop_group_encoder = self.encoders.get('Crop_Group')
                if crop_group_encoder:
                    prediction_name = crop_group_encoder.inverse_transform([prediction])[0]
                else:
                    prediction_name = prediction
                
                return {
                    'prediction': prediction_name,
                    'probability': probability.tolist(),
                    'model_used': model_name
                }
                
        except Exception as e:
            print(f"Error in prediction: {e}")
            return None

# Initialize the ML system
ml_system = SimpleCropML()

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Simple ML API is running'})

@app.route('/api/train', methods=['POST'])
def train_models():
    """Train all ML models"""
    try:
        csv_path = request.json.get('csv_path', '../public/data/crops.csv')
        df = ml_system.load_data(csv_path)
        
        if df is None:
            return jsonify({'error': 'Failed to load data'}), 400
        
        # Preprocess data
        df_processed = ml_system.preprocess_data(df)
        
        # Train models
        results = ml_system.train_models(df_processed)
        
        return jsonify({
            'message': 'Models trained successfully',
            'accuracies': results
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict_crop():
    """Get crop group recommendations"""
    try:
        data = request.json
        
        # Check if models are loaded
        if not ml_system.models:
            if not ml_system.load_models():
                return jsonify({'error': 'Models not trained. Please train models first.'}), 400
        
        # Prepare input data
        input_data = {
            'N': float(data.get('nitrogen', 0)),
            'P': float(data.get('phosphorus', 0)),
            'K': float(data.get('potassium', 0)),
            'Temperature': float(data.get('temperature', 25)),
            'Humidity': float(data.get('humidity', 65)),
            'pH': float(data.get('pH', 6.5)),
            'Rainfall': float(data.get('rainfall', 150)),
            'State': data.get('state', 'Punjab'),
            'Season': data.get('season', 'Kharif'),
            'Soil_Type': data.get('soil_type', 'Alluvial'),
            'Irrigation': data.get('irrigation', 'Medium'),
            'Carbon_Footprint': data.get('carbon_footprint', 'Medium')
        }
        
        # Get predictions
        model_name = data.get('model', 'ensemble')
        result = ml_system.predict_crop_group(input_data, model_name)
        
        if result is None:
            return jsonify({'error': 'Prediction failed'}), 500
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/models/status', methods=['GET'])
def get_models_status():
    """Get status of loaded models"""
    try:
        status = {
            'models_loaded': len(ml_system.models) > 0,
            'available_models': list(ml_system.models.keys()) if ml_system.models else [],
            'feature_columns': ml_system.feature_columns
        }
        return jsonify(status)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Try to load pre-trained models on startup
    ml_system.load_models()
    
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)
