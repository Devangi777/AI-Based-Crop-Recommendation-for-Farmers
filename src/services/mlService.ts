// ML Service for integrating with Python backend
const API_BASE_URL = 'http://localhost:5000/api';

export interface MLPredictionRequest {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  pH: number;
  rainfall: number;
  state: string;
  season: string;
  soil_type?: string;
  irrigation?: string;
  carbon_footprint?: string;
  model?: 'random_forest' | 'svm' | 'xgboost' | 'ensemble';
}

export interface MLPredictionResponse {
  prediction: string; // This will be a crop group like 'Cereals', 'Fruits', etc.
  probability?: number[];
  individual_predictions?: { [key: string]: number };
  probabilities?: { [key: string]: number[] };
  model_used?: string;
  recommendations?: Array<{
    group: string;
    score: number;
  }>;
  debug?: any; // For debugging purposes
  ensemble?: any; // For ensemble model information
}

export interface ModelStatus {
  models_loaded: boolean;
  available_models: string[];
  feature_columns: string[];
}

export interface FeatureImportance {
  feature_importance: [string, number][];
}

class MLService {
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`ML API request failed:`, error);
      throw error;
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ status: string }>('/health');
      return response.status === 'healthy';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  async getModelStatus(): Promise<ModelStatus> {
    return this.makeRequest<ModelStatus>('/models/status');
  }

  async trainModels(csvPath: string = '../public/data/crops.csv'): Promise<{ message: string; accuracies: any }> {
    return this.makeRequest<{ message: string; accuracies: any }>('/train', {
      method: 'POST',
      body: JSON.stringify({ csv_path: csvPath }),
    });
  }

  async predictCrop(request: MLPredictionRequest): Promise<MLPredictionResponse> {
    try {
      const response = await this.makeRequest<MLPredictionResponse>('/predict', {
        method: 'POST',
        body: JSON.stringify(request),
      });
      
      // Validate response structure
      if (!response.prediction) {
        throw new Error('Invalid response from ML service: missing prediction');
      }
      
      return response;
    } catch (error) {
      console.error('ML prediction failed:', error);
      throw error;
    }
  }

  async getFeatureImportance(): Promise<FeatureImportance> {
    return this.makeRequest<FeatureImportance>('/feature-importance');
  }

  // Helper method to convert old format to new ML format
  convertToMLRequest(soilParams: any): MLPredictionRequest {
    return {
      nitrogen: parseFloat(soilParams.nitrogen) || 0,
      phosphorus: parseFloat(soilParams.phosphorus) || 0,
      potassium: parseFloat(soilParams.potassium) || 0,
      temperature: parseFloat(soilParams.temperature) || 25,
      humidity: parseFloat(soilParams.humidity) || 65,
      pH: parseFloat(soilParams.pH) || 6.5,
      rainfall: parseFloat(soilParams.rainfall) || 150,
      state: soilParams.location || 'Punjab',
      season: soilParams.season || 'Kharif',
      soil_type: 'Alluvial', // Default value
      irrigation: 'Medium', // Default value
      carbon_footprint: 'Medium', // Default value
      model: 'ensemble' // Use ensemble by default
    };
  }
}

export const mlService = new MLService();
