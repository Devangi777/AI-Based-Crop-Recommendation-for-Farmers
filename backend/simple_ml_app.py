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

# ---------- JSON-safe conversion helpers ----------
def to_py(o):
    if isinstance(o, (np.integer,)):
        return int(o)
    if isinstance(o, (np.floating,)):
        return float(o)
    if isinstance(o, (np.ndarray,)):
        return o.tolist()
    if isinstance(o, (pd.Series,)):
        return o.to_dict()
    if isinstance(o, (pd.DataFrame,)):
        return o.to_dict(orient="records")
    return o

def to_py_deep(x):
    if isinstance(x, dict):
        return {k: to_py_deep(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [to_py_deep(v) for v in x]
    return to_py(x)
# ---------------------------------------------------

# ---- Ensemble helpers & weights ----
ENSEMBLE_WEIGHTS = {
    "random_forest": 1.0,
    "svm": 1.0,
    "xgboost": 1.0,
}

def combine_probabilities(probs_dict):
    """
    probs_dict: {"model_name": np.array([...]), ...}
    Returns: np.array combined probabilities (soft vote, weighted, renormalized)
    """
    names = list(probs_dict.keys())
    n_classes = len(next(iter(probs_dict.values())))
    acc = np.zeros(n_classes, dtype=float)
    total_w = 0.0
    for name, probs in probs_dict.items():
        w = float(ENSEMBLE_WEIGHTS.get(name, 1.0))
        acc += w * probs
        total_w += w
    if total_w <= 0:
        total_w = 1.0
    acc = acc / total_w
    acc = np.clip(acc, 0.0, 1.0)
    s = acc.sum()
    if s > 0:
        acc = acc / s
    return acc
# ------------------------------------

class SimpleCropML:
    def __init__(self):
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        self.feature_columns = ['N', 'P', 'K', 'Temperature', 'Humidity', 'pH', 'Rainfall']
        self.categorical_columns = ['State', 'Season', 'Soil_Type', 'Irrigation', 'Carbon_Footprint']
        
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
            crop_lower = str(crop_name).lower()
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
        encoded_features = []
        for col in categorical_columns:
            if col in df_processed.columns:
                le = LabelEncoder()
                df_processed[f'{col}_encoded'] = le.fit_transform(df_processed[col].astype(str))
                self.encoders[col] = le
                encoded_features.append(f'{col}_encoded')
        
        # Encode target variable (Crop Group)
        if 'Crop_Group' in df_processed.columns:
            le_crop = LabelEncoder()
            df_processed['Crop_Group_encoded'] = le_crop.fit_transform(df_processed['Crop_Group'].astype(str))
            self.encoders['Crop_Group'] = le_crop
        
        # Build feature column list without duplicates
        base = ['N', 'P', 'K', 'Temperature', 'Humidity', 'pH', 'Rainfall']
        self.feature_columns = base + encoded_features
        print(f"Feature columns after adding encoded features: {self.feature_columns}")
        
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
            n_jobs=-1,
            eval_metric="logloss"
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
            'random_forest_accuracy': float(rf_accuracy),
            'svm_accuracy': float(svm_accuracy),
            'xgboost_accuracy': float(xgb_accuracy)
        }
    
    def save_models(self):
        """Save trained models and encoders"""
        try:
            os.makedirs('models', exist_ok=True)
            for name, model in self.models.items():
                joblib.dump(model, f'models/{name}_model.pkl')
            joblib.dump(self.encoders, 'models/encoders.pkl')
            joblib.dump(self.scaler, 'models/scaler.pkl')
            joblib.dump(self.feature_columns, 'models/feature_columns.pkl')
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
            try:
                self.feature_columns = joblib.load('models/feature_columns.pkl')
                print(f"Loaded feature columns: {self.feature_columns}")
            except Exception:
                print("Warning: Could not load feature_columns.pkl, using default")
            print("Models loaded successfully!")
            return True
        except Exception as e:
            print(f"Error loading models: {e}")
            return False
    
    def predict_crop_group(self, input_data):
        """Always do ensemble soft-vote over RF, SVM, XGB; return top-3 groups."""
        try:
            # Base numeric features
            input_df = pd.DataFrame([{
                'N': float(input_data.get('N', 0)),
                'P': float(input_data.get('P', 0)),
                'K': float(input_data.get('K', 0)),
                'Temperature': float(input_data.get('Temperature', 25)),
                'Humidity': float(input_data.get('Humidity', 65)),
                'pH': float(input_data.get('pH', 6.5)),
                'Rainfall': float(input_data.get('Rainfall', 150))
            }])

            # Categorical defaults
            defaults = {
                'State': 'Punjab',
                'Season': 'Kharif',
                'Soil_Type': 'Alluvial',
                'Irrigation': 'Medium',
                'Carbon_Footprint': 'Medium'
            }
            for col in self.categorical_columns:
                input_df[col] = input_data.get(col, defaults.get(col, 'Unknown'))

            # Encode categoricals
            for col in self.categorical_columns:
                if col in self.encoders:
                    try:
                        val = str(input_df[col].iloc[0])
                        # If unseen, fallback to first known class
                        if val not in map(str, self.encoders[col].classes_):
                            input_df[col] = self.encoders[col].classes_[0]
                        input_df[f'{col}_encoded'] = self.encoders[col].transform(input_df[col].astype(str))
                    except Exception as e:
                        print(f"Warning: Error encoding {col}: {e}")
                        input_df[f'{col}_encoded'] = 0  # default

            # Ensure feature order
            for feature in self.feature_columns:
                if feature not in input_df.columns:
                    input_df[feature] = 0

            X = input_df[self.feature_columns]
            X_scaled = self.scaler.transform(X)

            # --- Predict with all models ---
            per_model_probs = {}
            per_model_preds = {}
            for name, model in self.models.items():
                prob = model.predict_proba(X_scaled)[0]       # ndarray
                pred = int(model.predict(X_scaled)[0])        # numpy -> int
                per_model_probs[name] = prob
                per_model_preds[name] = pred

            # Soft-vote combine
            combined = combine_probabilities(per_model_probs)

            # Map class indices -> Crop_Group names
            crop_group_encoder = self.encoders.get('Crop_Group')
            if crop_group_encoder is not None:
                class_names = list(crop_group_encoder.inverse_transform(np.arange(len(combined))))
            else:
                class_names = list(range(len(combined)))  # fallback to indices

            # Top-3 recommendations
            top_idx = np.argsort(combined)[::-1][:3]
            recommendations = [
                {"group": str(class_names[int(i)]), "score": float(combined[int(i)])}
                for i in top_idx
            ]

            # Build JSON-safe debug info
            per_model_probs_safe = {k: to_py(v) for k, v in per_model_probs.items()}
            per_model_preds_safe = {k: int(v) for k, v in per_model_preds.items()}

            return {
                "prediction": recommendations[0]["group"],
                "recommendations": recommendations,
                "ensemble": {
                    "weights": {k: float(v) for k, v in ENSEMBLE_WEIGHTS.items()}
                },
                "debug": {
                    "per_model_predictions": per_model_preds_safe,
                    "per_model_probabilities": per_model_probs_safe
                }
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
        data = request.get_json(force=True, silent=True) or {}
        csv_path = data.get('csv_path', '../public/data/crops.csv')
        df = ml_system.load_data(csv_path)
        if df is None:
            return jsonify({'error': f'Failed to load data at path: {csv_path}'}), 400
        
        # Preprocess data
        df_processed = ml_system.preprocess_data(df)
        
        # Train models
        results = ml_system.train_models(df_processed)
        return jsonify({'message': 'Models trained successfully', 'accuracies': to_py_deep(results)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict_crop():
    """Get crop group recommendations (always ensemble)"""
    try:
        data = request.get_json(force=True, silent=False)

        # Ensure models are loaded
        if not ml_system.models:
            if not ml_system.load_models():
                return jsonify({'error': 'Models not trained. Please train models first.'}), 400
        
        # Prepare input data with proper validation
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
        
        # Always ensemble – ignore any 'model' from frontend
        result = ml_system.predict_crop_group(input_data)
        if result is None:
            return jsonify({'error': 'Prediction failed'}), 500
        
        return jsonify(to_py_deep(result))
    except Exception as e:
        print(f"Error in predict endpoint: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/models/status', methods=['GET'])
def get_models_status():
    """Get status of loaded models"""
    try:
        status = {
            'models_loaded': bool(ml_system.models),
            'available_models': list(ml_system.models.keys()) if ml_system.models else [],
            'feature_columns': ml_system.feature_columns
        }
        return jsonify(to_py_deep(status))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Try to load pre-trained models on startup
    ml_system.load_models()
    # Run the Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)
