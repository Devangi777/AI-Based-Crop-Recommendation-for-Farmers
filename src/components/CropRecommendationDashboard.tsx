import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Leaf, TrendingUp, AlertTriangle, DollarSign, Droplets, Thermometer, Heart } from 'lucide-react';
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
}

const mockRecommendations: CropRecommendation[] = [
  {
    name: 'Rice',
    image: riceImage,
    profit: 18500,
    demandScore: 85,
    pestRisk: 45,
    sustainabilityScore: 75,
    suitabilityScore: 92,
    season: 'Kharif',
    description: 'High-yield variety suitable for your soil conditions'
  },
  {
    name: 'Wheat',
    image: wheatImage,
    profit: 22000,
    demandScore: 78,
    pestRisk: 30,
    sustainabilityScore: 80,
    suitabilityScore: 88,
    season: 'Rabi',
    description: 'Excellent profit potential with low pest risk'
  },
  {
    name: 'Maize',
    image: maizeImage,
    profit: 16800,
    demandScore: 70,
    pestRisk: 55,
    sustainabilityScore: 70,
    suitabilityScore: 75,
    season: 'Kharif',
    description: 'Good alternative crop with steady market demand'
  }
];

const CropRecommendationDashboard = () => {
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

  const handleInputChange = (field: keyof SoilParameters, value: string) => {
    setSoilParams(prev => ({ ...prev, [field]: value }));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
    setShowRecommendations(true);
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
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            AI-powered crop recommendations for Indian farmers with profit analysis, risk assessment, and sustainability insights
          </p>
        </div>

        {!showRecommendations ? (
          /* Input Form */
          <Card className="max-w-4xl mx-auto shadow-strong">
            <CardHeader className="bg-gradient-to-r from-primary/5 to-success/5 rounded-t-lg">
              <CardTitle className="text-2xl text-center text-primary">
                Soil & Environmental Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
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

                {/* Environmental Parameters */}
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

                <div className="space-y-2">
                  <Label htmlFor="temperature" className="text-sm font-medium flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-profit" />
                    Temperature (°C)
                  </Label>
                  <Input
                    id="temperature"
                    placeholder="e.g., 27"
                    value={soilParams.temperature}
                    onChange={(e) => handleInputChange('temperature', e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="humidity" className="text-sm font-medium flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-success" />
                    Humidity (%)
                  </Label>
                  <Input
                    id="humidity"
                    placeholder="e.g., 80"
                    value={soilParams.humidity}
                    onChange={(e) => handleInputChange('humidity', e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rainfall" className="text-sm font-medium">
                    Rainfall (mm)
                  </Label>
                  <Input
                    id="rainfall"
                    placeholder="e.g., 210"
                    value={soilParams.rainfall}
                    onChange={(e) => handleInputChange('rainfall', e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location/State</Label>
                  <Select value={soilParams.location} onValueChange={(value) => handleInputChange('location', value)}>
                    <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-primary/20">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="punjab">Punjab</SelectItem>
                      <SelectItem value="haryana">Haryana</SelectItem>
                      <SelectItem value="uttar-pradesh">Uttar Pradesh</SelectItem>
                      <SelectItem value="maharashtra">Maharashtra</SelectItem>
                      <SelectItem value="rajasthan">Rajasthan</SelectItem>
                      <SelectItem value="madhya-pradesh">Madhya Pradesh</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="season">Growing Season</Label>
                  <Select value={soilParams.season} onValueChange={(value) => handleInputChange('season', value)}>
                    <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-primary/20">
                      <SelectValue placeholder="Select season" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kharif">Kharif (Jun-Oct)</SelectItem>
                      <SelectItem value="rabi">Rabi (Nov-Apr)</SelectItem>
                      <SelectItem value="zaid">Zaid (Apr-Jun)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="px-8 py-3 text-lg bg-gradient-to-r from-primary to-success hover:from-primary-glow hover:to-success/90 shadow-medium hover:shadow-strong transition-all duration-300"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Analyzing Soil & Weather...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Get Crop Recommendations
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Recommendations Dashboard */
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 text-success mx-auto mb-2" />
                  <div className="text-2xl font-bold text-success">₹22,000</div>
                  <div className="text-sm text-muted-foreground">Max Profit/Acre</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="w-8 h-8 text-warning mx-auto mb-2" />
                  <div className="text-2xl font-bold text-warning">Medium</div>
                  <div className="text-sm text-muted-foreground">Overall Risk</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardContent className="p-6 text-center">
                  <Heart className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold text-primary">75%</div>
                  <div className="text-sm text-muted-foreground">Sustainability</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-profit/10 to-profit/5 border-profit/20">
                <CardContent className="p-6 text-center">
                  <DollarSign className="w-8 h-8 text-profit mx-auto mb-2" />
                  <div className="text-2xl font-bold text-profit">78%</div>
                  <div className="text-sm text-muted-foreground">Market Demand</div>
                </CardContent>
              </Card>
            </div>

            {/* Crop Recommendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {mockRecommendations.map((crop, index) => (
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