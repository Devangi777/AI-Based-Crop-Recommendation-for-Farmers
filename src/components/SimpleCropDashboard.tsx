import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Leaf, TrendingUp, MapPin, Cloud } from 'lucide-react';
import SimpleLocationMap from './SimpleLocationMap';
import WeatherDisplay from './WeatherDisplay';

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

const SimpleCropDashboard = () => {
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

  const handleInputChange = (field: keyof SoilParameters, value: string) => {
    setSoilParams(prev => ({ ...prev, [field]: value }));
  };

  const handleAnalyze = () => {
    setShowRecommendations(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-accent p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="p-4 bg-gradient-to-r from-primary to-success rounded-full shadow-lg">
              <Leaf className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-success to-primary bg-clip-text text-transparent">
              Crop Smart India
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            🌱 AI-powered crop recommendations for Indian farmers with real-time weather data
          </p>
        </div>

        {!showRecommendations ? (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Location and Weather Selection */}
            <div className="space-y-4">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-primary mb-2">📍 Select Your Location</h2>
                <p className="text-muted-foreground">Choose your state to automatically fetch weather data</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                    <MapPin className="w-5 h-5" />
                    Interactive Map
                  </div>
                  <SimpleLocationMap 
                    onLocationSelect={(state, coordinates) => {
                      handleInputChange('location', state);
                    }}
                    selectedState={soilParams.location}
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                    <Cloud className="w-5 h-5" />
                    Weather Data
                  </div>
                  <WeatherDisplay 
                    state={soilParams.location}
                    onWeatherData={(data) => {
                      handleInputChange('temperature', data.temperature);
                      handleInputChange('humidity', data.humidity);
                      handleInputChange('rainfall', data.rainfall);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Soil Parameters Form */}
            <Card className="shadow-strong border-2 border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/10 via-success/5 to-primary/10 rounded-t-lg border-b border-primary/20">
                <CardTitle className="text-3xl text-center text-primary flex items-center justify-center gap-3">
                  <Leaf className="w-8 h-8" />
                  Soil Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="nitrogen">Nitrogen (N) mg/kg</Label>
                    <Input
                      id="nitrogen"
                      placeholder="e.g., 90"
                      value={soilParams.nitrogen}
                      onChange={(e) => handleInputChange('nitrogen', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phosphorus">Phosphorus (P) mg/kg</Label>
                    <Input
                      id="phosphorus"
                      placeholder="e.g., 42"
                      value={soilParams.phosphorus}
                      onChange={(e) => handleInputChange('phosphorus', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="potassium">Potassium (K) mg/kg</Label>
                    <Input
                      id="potassium"
                      placeholder="e.g., 43"
                      value={soilParams.potassium}
                      onChange={(e) => handleInputChange('potassium', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pH">Soil pH</Label>
                    <Input
                      id="pH"
                      placeholder="e.g., 6.5"
                      value={soilParams.pH}
                      onChange={(e) => handleInputChange('pH', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="season">Growing Season</Label>
                    <Select value={soilParams.season} onValueChange={(value) => handleInputChange('season', value)}>
                      <SelectTrigger>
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

                <div className="mt-8 text-center">
                  <Button
                    onClick={handleAnalyze}
                    className="px-12 py-4 text-xl bg-gradient-to-r from-primary to-success hover:from-primary-glow hover:to-success/90"
                  >
                    <TrendingUp className="w-6 h-6 mr-3" />
                    Get Crop Recommendations
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-3xl font-bold text-primary mb-4">Recommendations Coming Soon!</h2>
            <p className="text-muted-foreground mb-6">The analysis is working. Full recommendations will be implemented next.</p>
            <Button onClick={() => setShowRecommendations(false)}>
              Try Different Parameters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleCropDashboard;
