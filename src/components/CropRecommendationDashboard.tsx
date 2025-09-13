import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Leaf, TrendingUp, AlertTriangle, DollarSign, Droplets, Thermometer, Heart, MapPin, Cloud, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LocationMap from './LocationMap';
import WeatherDisplay from './WeatherDisplay';
import { mlService, MLPredictionResponse } from '@/services/mlService';
import riceImage from '@/assets/rice-crop.jpg';
import wheatImage from '@/assets/wheat-crop.jpg';
import maizeImage from '@/assets/maize-crop.jpg';

interface SoilParameters {
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  pH: string;
  temperature: string;
  humidity: string;
  rainfall: string;
  location: string;
  season: string;
}

interface CropData {
  N: number;
  P: number;
  K: number;
  Temperature: number;
  Humidity: number;
  pH: number;
  Rainfall: number;
  State: string;
  Season: string;
  Soil_Type: string;
  Irrigation: string;
  Market_Price: number;
  Market_Demand: number;
  Pest_Risk: number;
  Carbon_Footprint: string;
  Crop: string;
}

interface CropRecommendation {
  name: string;
  image: string;
  profit: number;
  demandScore: number;
  pestRisk: number;
  sustainabilityScore: number;
  suitabilityScore: number;
  season: string;
  description: string;
  confidence?: number;
  modelUsed?: string;
}

const cropImages: { [key: string]: string } = {
  rice: riceImage,
  wheat: wheatImage,
  maize: maizeImage,
  jute: riceImage,
  cotton: wheatImage,
  sugarcane: maizeImage,
  barley: wheatImage,
  mango: maizeImage,
  grapes: riceImage,
  apple: maizeImage,
  banana: riceImage,
  watermelon: maizeImage,
  muskmelon: riceImage,
  papaya: riceImage,
  coconut: maizeImage,
  pomegranate: riceImage,
  orange: maizeImage,
  coffee: wheatImage,
  chickpea: wheatImage,
  kidneybeans: wheatImage,
  pigeonpeas: wheatImage,
  mothbeans: wheatImage,
  mungbean: wheatImage,
  blackgram: wheatImage,
  lentil: wheatImage,
  groundnut: riceImage
};

const getCropDescription = (crop: string, suitability: number): string => {
  const descriptions: { [key: string]: string } = {
    rice: 'Staple crop with consistent market demand and good water retention requirements',
    wheat: 'High-value cereal crop with excellent storage and processing potential',
    maize: 'Versatile feed and food crop with good drought tolerance',
    cotton: 'High-value cash crop with strong fiber market demand',
    sugarcane: 'Long-duration crop with guaranteed processing market',
    jute: 'Fiber crop with industrial applications and export potential',
    barley: 'Drought-tolerant cereal with malt industry demand',
    mango: 'Premium fruit crop with high market value and long-term returns',
    default: 'Well-suited crop for your soil and climatic conditions'
  };
  
  return descriptions[crop.toLowerCase()] || descriptions.default;
};

const CropRecommendationDashboard = () => {
  const navigate = useNavigate();
  const [soilParams, setSoilParams] = useState<SoilParameters>({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    pH: '',
    temperature: '',
    humidity: '',
    rainfall: '',
    location: '',
    season: ''
  });
  
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cropData, setCropData] = useState<CropData[]>([]);
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('ensemble');
  const [mlStatus, setMlStatus] = useState<any>(null);
  const [useML, setUseML] = useState(true);
  const [mlRequired, setMlRequired] = useState(true); // ML is required, not optional

  useEffect(() => {
    loadCropData();
    checkMLStatus();
  }, []);

  const checkMLStatus = async () => {
    try {
      const isHealthy = await mlService.checkHealth();
      if (isHealthy) {
        const status = await mlService.getModelStatus();
        setMlStatus(status);
        setUseML(true);
      } else {
        setUseML(false);
        setMlStatus(null);
      }
    } catch (error) {
      console.error('ML service not available:', error);
      setUseML(false);
      setMlStatus(null);
    }
  };

  const loadCropData = async () => {
    try {
      const response = await fetch('/data/crops.csv');
      const text = await response.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      const data: CropData[] = [];
      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
          const values = lines[i].split(',');
          if (values.length === headers.length) {
            data.push({
              N: parseFloat(values[0]),
              P: parseFloat(values[1]),
              K: parseFloat(values[2]),
              Temperature: parseFloat(values[3]),
              Humidity: parseFloat(values[4]),
              pH: parseFloat(values[5]),
              Rainfall: parseFloat(values[6]),
              State: values[7],
              Season: values[8],
              Soil_Type: values[9],
              Irrigation: values[10],
              Market_Price: parseFloat(values[11]),
              Market_Demand: parseFloat(values[12]),
              Pest_Risk: parseFloat(values[13]),
              Carbon_Footprint: values[14],
              Crop: values[15]
            });
          }
        }
      }
      setCropData(data);
    } catch (error) {
      console.error('Error loading crop data:', error);
    }
  };

  const calculateSimilarity = (input: SoilParameters, crop: CropData): number => {
    const n_diff = Math.abs(parseFloat(input.nitrogen) - crop.N) / 200;
    const p_diff = Math.abs(parseFloat(input.phosphorus) - crop.P) / 200;
    const k_diff = Math.abs(parseFloat(input.potassium) - crop.K) / 200;
    const temp_diff = Math.abs(parseFloat(input.temperature) - crop.Temperature) / 40;
    const humidity_diff = Math.abs(parseFloat(input.humidity) - crop.Humidity) / 100;
    const ph_diff = Math.abs(parseFloat(input.pH) - crop.pH) / 8;
    const rainfall_diff = Math.abs(parseFloat(input.rainfall) - crop.Rainfall) / 300;
    
    const similarity = 1 - (n_diff + p_diff + k_diff + temp_diff + humidity_diff + ph_diff + rainfall_diff) / 7;
    return Math.max(0, similarity);
  };

  const generateRecommendations = (input: SoilParameters): CropRecommendation[] => {
    // Calculate similarity scores for all crops
    const cropScores: { [key: string]: { scores: number[], data: CropData[] } } = {};
    
    cropData.forEach(crop => {
      const similarity = calculateSimilarity(input, crop);
      
      // Filter by season if specified
      if (input.season && crop.Season.toLowerCase() !== input.season.toLowerCase()) {
        return;
      }
      
      if (!cropScores[crop.Crop]) {
        cropScores[crop.Crop] = { scores: [], data: [] };
      }
      
      cropScores[crop.Crop].scores.push(similarity);
      cropScores[crop.Crop].data.push(crop);
    });
    
    // Generate recommendations
    const recommendations: CropRecommendation[] = [];
    
    Object.entries(cropScores).forEach(([cropName, { scores, data }]) => {
      if (scores.length === 0) return;
      
      const avgSimilarity = scores.reduce((a, b) => a + b, 0) / scores.length;
      const avgPrice = data.reduce((a, b) => a + b.Market_Price, 0) / data.length;
      const avgDemand = data.reduce((a, b) => a + b.Market_Demand, 0) / data.length;
      const avgPestRisk = data.reduce((a, b) => a + b.Pest_Risk, 0) / data.length;
      
      // Calculate sustainability score based on carbon footprint
      const sustainabilityScore = data.filter(d => d.Carbon_Footprint === 'Low').length / data.length * 100;
      
      recommendations.push({
        name: cropName.charAt(0).toUpperCase() + cropName.slice(1),
        image: cropImages[cropName.toLowerCase()] || cropImages.rice,
        profit: Math.round(avgPrice),
        demandScore: Math.round(avgDemand),
        pestRisk: Math.round(avgPestRisk),
        sustainabilityScore: Math.round(sustainabilityScore),
        suitabilityScore: Math.round(avgSimilarity * 100),
        season: data[0].Season,
        description: getCropDescription(cropName, avgSimilarity * 100)
      });
    });
    
    // Sort by suitability score and return top 3
    return recommendations
      .sort((a, b) => b.suitabilityScore - a.suitabilityScore)
      .slice(0, 3);
  };

  const handleInputChange = (field: keyof SoilParameters, value: string) => {
    setSoilParams(prev => ({ ...prev, [field]: value }));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    
    try {
      // ML is REQUIRED - no fallback to similarity
      if (!useML || !mlStatus?.models_loaded) {
        throw new Error('ML models are required but not available. Please start the ML backend.');
      }
      
      // Use ML models for prediction
      console.log('Using ML models for prediction...');
      const mlRequest = mlService.convertToMLRequest(soilParams);
      mlRequest.model = selectedModel as any;
      
      const mlResponse = await mlService.predictCrop(mlRequest);
      console.log('ML Prediction:', mlResponse);
      
      // Convert ML prediction to recommendation format
      const predictedCropGroup = mlResponse.prediction;
      
      // Get representative crops from the predicted group
      const representativeCrops = getRepresentativeCrops(predictedCropGroup);
      
      const newRecommendations = representativeCrops.map(crop => {
        const cropDataItem = cropData.find(c => c.Crop.toLowerCase() === crop.toLowerCase());
        return {
          name: crop.charAt(0).toUpperCase() + crop.slice(1),
          image: cropImages[crop.toLowerCase()] || cropImages.rice,
          profit: cropDataItem ? Math.round(cropDataItem.Market_Price) : 2500,
          demandScore: cropDataItem ? Math.round(cropDataItem.Market_Demand) : 75,
          pestRisk: cropDataItem ? Math.round(cropDataItem.Pest_Risk) : 50,
          sustainabilityScore: cropDataItem ? (cropDataItem.Carbon_Footprint === 'Low' ? 90 : cropDataItem.Carbon_Footprint === 'Medium' ? 60 : 30) : 70,
          suitabilityScore: 85, // High confidence from ML
          season: cropDataItem ? cropDataItem.Season : 'Kharif',
          description: getCropDescription(crop, 85),
          confidence: mlResponse.probability ? Math.max(...mlResponse.probability) * 100 : 85,
          modelUsed: mlResponse.model_used || selectedModel
        };
      });
      
      setRecommendations(newRecommendations);
      setShowRecommendations(true);
    } catch (error) {
      console.error('Error in analysis:', error);
      // Show error instead of fallback
      alert('ML models are required but not available. Please start the ML backend server.');
    }
    
    setIsAnalyzing(false);
  };

  const findCropData = async (cropName: string): Promise<CropData | null> => {
    // Find matching crop data from the loaded dataset
    const matchingCrop = cropData.find(crop => 
      crop.Crop.toLowerCase() === cropName.toLowerCase()
    );
    return matchingCrop || null;
  };

  const getRepresentativeCrops = (cropGroup: string): string[] => {
    const cropGroups = {
      'Cereals': ['rice', 'wheat', 'maize'],
      'Pulses': ['chickpea', 'lentil', 'mungbean'],
      'Fruits': ['mango', 'banana', 'apple'],
      'Cash Crops': ['cotton', 'sugarcane', 'groundnut'],
      'Vegetables': ['potato', 'onion'],
      'Others': ['coconut', 'coffee']
    };
    
    return cropGroups[cropGroup] || ['rice', 'wheat', 'maize'];
  };

  const getRiskColor = (risk: number) => {
    if (risk < 40) return 'success';
    if (risk < 70) return 'warning';
    return 'risk';
  };

  const getProfitFormatted = (profit: number) => {
    return `₹${profit.toLocaleString('en-IN')}/acre`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-accent p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-primary to-success rounded-full">
              <Leaf className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-success bg-clip-text text-transparent">
              Crop Recommendation System
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-4">
            AI-powered crop recommendations for Indian farmers with profit analysis, risk assessment, and sustainability insights
          </p>
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>

        {!showRecommendations ? (
          /* Input Form */
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Location and Weather Selection */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LocationMap 
                onLocationSelect={(state, coordinates) => {
                  handleInputChange('location', state);
                }}
                selectedState={soilParams.location}
              />
              <WeatherDisplay 
                state={soilParams.location}
                onWeatherData={(data) => {
                  handleInputChange('temperature', data.temperature);
                  handleInputChange('humidity', data.humidity);
                  handleInputChange('rainfall', data.rainfall);
                }}
              />
            </div>

            {/* Soil Parameters Form */}
            <Card className="shadow-strong">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-success/5 rounded-t-lg">
                <CardTitle className="text-2xl text-center text-primary">
                  Soil & Environmental Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <Tabs defaultValue="soil" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="soil" className="flex items-center gap-2">
                      <Droplets className="w-4 h-4" />
                      Soil Parameters
                    </TabsTrigger>
                    <TabsTrigger value="environment" className="flex items-center gap-2">
                      <Cloud className="w-4 h-4" />
                      Environment
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="soil" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* NPK Parameters */}
                      <div className="space-y-2">
                        <Label htmlFor="nitrogen" className="text-sm font-medium flex items-center gap-2">
                          <div className="w-3 h-3 bg-success rounded-full"></div>
                          Nitrogen (N) mg/kg
                        </Label>
                        <Input
                          id="nitrogen"
                          placeholder="e.g., 90"
                          value={soilParams.nitrogen}
                          onChange={(e) => handleInputChange('nitrogen', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phosphorus" className="text-sm font-medium flex items-center gap-2">
                          <div className="w-3 h-3 bg-profit rounded-full"></div>
                          Phosphorus (P) mg/kg
                        </Label>
                        <Input
                          id="phosphorus"
                          placeholder="e.g., 42"
                          value={soilParams.phosphorus}
                          onChange={(e) => handleInputChange('phosphorus', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="potassium" className="text-sm font-medium flex items-center gap-2">
                          <div className="w-3 h-3 bg-warning rounded-full"></div>
                          Potassium (K) mg/kg
                        </Label>
                        <Input
                          id="potassium"
                          placeholder="e.g., 43"
                          value={soilParams.potassium}
                          onChange={(e) => handleInputChange('potassium', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="pH" className="text-sm font-medium flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-primary" />
                          Soil pH
                        </Label>
                        <Input
                          id="pH"
                          placeholder="e.g., 6.5"
                          value={soilParams.pH}
                          onChange={(e) => handleInputChange('pH', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="environment" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Weather Parameters - Auto-filled from weather API */}
                      <div className="space-y-2">
                        <Label htmlFor="temperature" className="text-sm font-medium flex items-center gap-2">
                          <Thermometer className="w-4 h-4 text-profit" />
                          Temperature (°C)
                        </Label>
                        <Input
                          id="temperature"
                          placeholder="Auto-filled from weather"
                          value={soilParams.temperature}
                          onChange={(e) => handleInputChange('temperature', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 bg-muted/50"
                          readOnly
                        />
                        <p className="text-xs text-muted-foreground">Automatically filled from weather data</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="humidity" className="text-sm font-medium flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-success" />
                          Humidity (%)
                        </Label>
                        <Input
                          id="humidity"
                          placeholder="Auto-filled from weather"
                          value={soilParams.humidity}
                          onChange={(e) => handleInputChange('humidity', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 bg-muted/50"
                          readOnly
                        />
                        <p className="text-xs text-muted-foreground">Automatically filled from weather data</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="rainfall" className="text-sm font-medium">
                          Rainfall (mm)
                        </Label>
                        <Input
                          id="rainfall"
                          placeholder="Auto-filled from weather"
                          value={soilParams.rainfall}
                          onChange={(e) => handleInputChange('rainfall', e.target.value)}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 bg-muted/50"
                          readOnly
                        />
                        <p className="text-xs text-muted-foreground">Automatically filled from weather data</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Location/State</Label>
                        <Input
                          id="location"
                          placeholder="Selected from map"
                          value={soilParams.location}
                          className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 bg-muted/50"
                          readOnly
                        />
                        <p className="text-xs text-muted-foreground">Selected from interactive map</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="season">Growing Season</Label>
                        <Select value={soilParams.season} onValueChange={(value) => handleInputChange('season', value)}>
                          <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-primary/20">
                            <SelectValue placeholder="Select season" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Kharif">Kharif (Jun-Oct)</SelectItem>
                            <SelectItem value="Rabi">Rabi (Nov-Apr)</SelectItem>
                            <SelectItem value="Zaid">Zaid (Apr-Jun)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* ML Model Selection */}
                {useML && mlStatus?.models_loaded && (
                  <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-success/5 rounded-lg border border-primary/20">
                    <h3 className="text-lg font-semibold mb-3 text-center">🤖 AI Model Selection</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {mlStatus.available_models.map((model: string) => (
                        <Button
                          key={model}
                          variant={selectedModel === model ? "default" : "outline"}
                          onClick={() => setSelectedModel(model)}
                          className="text-sm"
                        >
                          {model.replace('_', ' ').toUpperCase()}
                        </Button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Using {selectedModel.replace('_', ' ')} model for predictions
                    </p>
                  </div>
                )}

                {!useML && (
                  <div className="mt-6 p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                    <p className="text-sm text-destructive text-center">
                      ❌ ML models are required but not available. Please start the ML backend server.
                    </p>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Run: <code className="bg-muted px-1 rounded">npm start</code> or <code className="bg-muted px-1 rounded">python backend/simple_ml_app.py</code>
                    </p>
                  </div>
                )}

                <div className="mt-8 text-center">
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !useML}
                    className="px-8 py-3 text-lg bg-gradient-to-r from-primary to-success hover:from-primary-glow hover:to-success/90 shadow-medium hover:shadow-strong transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        AI Analyzing...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-5 h-5 mr-2" />
                        Get AI Recommendations
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Recommendations Dashboard */
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 text-success mx-auto mb-2" />
                  <div className="text-2xl font-bold text-success">
                    ₹{recommendations.length > 0 ? Math.max(...recommendations.map(r => r.profit)).toLocaleString('en-IN') : '0'}
                  </div>
                  <div className="text-sm text-muted-foreground">Max Profit/Acre</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="w-8 h-8 text-warning mx-auto mb-2" />
                  <div className="text-2xl font-bold text-warning">
                    {recommendations.length > 0 ? 
                      Math.round(recommendations.reduce((acc, r) => acc + r.pestRisk, 0) / recommendations.length) < 50 ? 'Low' : 
                      Math.round(recommendations.reduce((acc, r) => acc + r.pestRisk, 0) / recommendations.length) < 70 ? 'Medium' : 'High'
                      : 'N/A'}
                  </div>
                  <div className="text-sm text-muted-foreground">Overall Risk</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardContent className="p-6 text-center">
                  <Heart className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">
                    {recommendations.length > 0 ? 
                      Math.round(recommendations.reduce((acc, r) => acc + r.sustainabilityScore, 0) / recommendations.length) : 0}%
                  </div>
                  <div className="text-sm text-muted-foreground">Sustainability</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-profit/10 to-profit/5 border-profit/20">
                <CardContent className="p-6 text-center">
                  <DollarSign className="w-8 h-8 text-profit mx-auto mb-2" />
                  <div className="text-2xl font-bold text-profit">
                    {recommendations.length > 0 ? 
                      Math.round(recommendations.reduce((acc, r) => acc + r.demandScore, 0) / recommendations.length) : 0}%
                  </div>
                  <div className="text-sm text-muted-foreground">Market Demand</div>
                </CardContent>
              </Card>
            </div>

            {/* Crop Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendations.map((crop, index) => (
                <Card key={crop.name} className={`overflow-hidden shadow-medium hover:shadow-strong transition-all duration-300 ${index === 0 ? 'ring-2 ring-success/30 scale-105' : ''}`}>
                  <div className="relative">
                    <img 
                      src={crop.image} 
                      alt={`${crop.name} crop`}
                      className="w-full h-48 object-cover"
                    />
                    {index === 0 && (
                      <Badge className="absolute top-4 right-4 bg-success text-success-foreground">
                        Top Recommendation
                      </Badge>
                    )}
                    <div className="absolute bottom-4 left-4">
                      <Badge variant="secondary" className="bg-white/90 text-primary">
                        {crop.season} Season
                      </Badge>
                    </div>
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-2xl font-bold text-primary">{crop.name}</h3>
                      <div className="text-right">
                        <div className="text-lg font-bold text-profit">
                          {getProfitFormatted(crop.profit)}
                        </div>
                        <div className="text-sm text-muted-foreground">Expected Profit</div>
                        {crop.confidence && (
                          <div className="text-xs text-success mt-1">
                            AI Confidence: {Math.round(crop.confidence)}%
                          </div>
                        )}
                        {crop.modelUsed && (
                          <div className="text-xs text-muted-foreground">
                            Model: {crop.modelUsed.replace('_', ' ').toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-6">{crop.description}</p>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Soil Suitability</span>
                          <span className="font-medium">{crop.suitabilityScore}%</span>
                        </div>
                        <Progress value={crop.suitabilityScore} className="h-2" />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Market Demand</span>
                          <span className="font-medium">{crop.demandScore}%</span>
                        </div>
                        <Progress value={crop.demandScore} className="h-2" />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Pest Risk</span>
                          <span className={`font-medium text-${getRiskColor(crop.pestRisk)}`}>
                            {crop.pestRisk}%
                          </span>
                        </div>
                        <Progress 
                          value={crop.pestRisk} 
                          className={`h-2 [&>div]:bg-${getRiskColor(crop.pestRisk)}`}
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Sustainability Score</span>
                          <span className="font-medium text-success">{crop.sustainabilityScore}%</span>
                        </div>
                        <Progress value={crop.sustainabilityScore} className="h-2 [&>div]:bg-success" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="text-center space-x-4">
              <Button 
                variant="outline" 
                onClick={() => setShowRecommendations(false)}
                className="px-6 py-2"
              >
                Try Different Parameters
              </Button>
              <Button className="px-6 py-2 bg-gradient-to-r from-primary to-success">
                Download Detailed Report
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropRecommendationDashboard;