# AI Crop Recommendation ML Backend

This backend provides machine learning models for crop recommendations using Random Forest, SVM, and XGBoost algorithms.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Train Models
```bash
python train_models.py
```

### 3. Start the API Server
```bash
python app.py
```

The API will be available at `http://localhost:5000`

## 🤖 ML Models

### Random Forest
- **Algorithm**: Ensemble of decision trees
- **Strengths**: Handles non-linear relationships, feature importance
- **Use Case**: General crop classification with interpretability

### Support Vector Machine (SVM)
- **Algorithm**: RBF kernel with probability estimates
- **Strengths**: High accuracy, works well with high-dimensional data
- **Use Case**: Precise crop classification

### XGBoost
- **Algorithm**: Gradient boosting with regularization
- **Strengths**: State-of-the-art performance, handles feature interactions
- **Use Case**: High-accuracy predictions

### Ensemble Method
- **Algorithm**: Combines all three models
- **Strengths**: Most robust predictions, reduces overfitting
- **Use Case**: Production recommendations

## 📊 API Endpoints

### Health Check
```
GET /api/health
```

### Train Models
```
POST /api/train
{
  "csv_path": "../public/data/crops.csv"
}
```

### Get Predictions
```
POST /api/predict
{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "temperature": 25,
  "humidity": 65,
  "pH": 6.5,
  "rainfall": 150,
  "state": "Punjab",
  "season": "Kharif",
  "model": "ensemble"
}
```

### Model Status
```
GET /api/models/status
```

### Feature Importance
```
GET /api/feature-importance
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file:
```
FLASK_ENV=development
FLASK_DEBUG=True
```

### Model Parameters
You can adjust model parameters in `app.py`:

```python
# Random Forest
RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    random_state=42
)

# SVM
SVC(
    kernel='rbf',
    C=1.0,
    probability=True
)

# XGBoost
XGBClassifier(
    n_estimators=100,
    max_depth=6,
    learning_rate=0.1
)
```

## 📈 Performance Metrics

The models are evaluated using:
- **Accuracy Score**: Overall classification accuracy
- **Feature Importance**: Which parameters matter most
- **Confidence Scores**: Prediction reliability

## 🛠️ Development

### Adding New Models
1. Add model to `CropRecommendationML` class
2. Update training pipeline in `train_models()`
3. Add prediction logic in `predict_crops()`
4. Update API endpoints

### Data Preprocessing
The system automatically:
- Encodes categorical variables
- Scales numerical features
- Handles missing values
- Splits data for training/testing

## 🚨 Troubleshooting

### Common Issues

1. **Models not loading**
   - Run `python train_models.py` first
   - Check if `models/` directory exists

2. **API connection failed**
   - Ensure Flask server is running on port 5000
   - Check CORS settings

3. **Prediction errors**
   - Verify input data format
   - Check if all required fields are provided

### Logs
Check console output for detailed error messages and training progress.

## 📚 Model Performance

Expected accuracy scores:
- **Random Forest**: ~85-90%
- **SVM**: ~80-85%
- **XGBoost**: ~90-95%
- **Ensemble**: ~92-97%

*Note: Actual performance may vary based on data quality and parameters.*
