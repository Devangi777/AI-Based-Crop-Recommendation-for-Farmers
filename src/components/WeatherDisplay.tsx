import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Droplets, CloudRain, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { getWeatherData, WeatherData } from '@/services/weatherService';

interface WeatherDisplayProps {
  state: string;
  onWeatherData: (data: { temperature: string; humidity: string; rainfall: string }) => void;
}

const WeatherDisplay: React.FC<WeatherDisplayProps> = ({ state, onWeatherData }) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchWeatherData = async () => {
    if (!state) return;
    
    setIsLoading(true);
    try {
      const data = await getWeatherData(state);
      setWeatherData(data);
      setLastUpdated(new Date());
      
      // Pass data to parent component
      onWeatherData({
        temperature: data.temperature.toString(),
        humidity: data.humidity.toString(),
        rainfall: data.rainfall.toString()
      });
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (state) {
      fetchWeatherData();
    }
  }, [state]);

  const getWeatherIcon = (description: string) => {
    switch (description.toLowerCase()) {
      case 'very humid':
        return <CloudRain className="w-6 h-6 text-blue-500" />;
      case 'humid':
        return <Droplets className="w-6 h-6 text-blue-400" />;
      case 'dry':
        return <Thermometer className="w-6 h-6 text-orange-500" />;
      default:
        return <Droplets className="w-6 h-6 text-green-500" />;
    }
  };

  const getWeatherColor = (description: string) => {
    switch (description.toLowerCase()) {
      case 'very humid':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'humid':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'dry':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  if (!state) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">Please select a location to view weather data</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Thermometer className="w-5 h-5" />
            Current Weather
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchWeatherData}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : weatherData ? (
          <div className="space-y-4">
            {/* Weather Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getWeatherIcon(weatherData.description)}
                <div>
                  <p className="font-semibold text-lg">{weatherData.state}</p>
                  <Badge className={getWeatherColor(weatherData.description)}>
                    {weatherData.description}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{weatherData.temperature}°C</p>
                <p className="text-sm text-muted-foreground">Temperature</p>
              </div>
            </div>

            {/* Weather Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Droplets className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Humidity</p>
                  <p className="font-semibold">{weatherData.humidity}%</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <CloudRain className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Rainfall</p>
                  <p className="font-semibold">{weatherData.rainfall}mm</p>
                </div>
              </div>
            </div>

            {/* Auto-fill Status */}
            <div className="flex items-center gap-2 p-3 bg-success/10 border border-success/20 rounded-lg">
              <CheckCircle className="w-4 h-4 text-success" />
              <p className="text-sm text-success font-medium">
                Weather data automatically filled for crop analysis
              </p>
            </div>

            {/* Last Updated */}
            {lastUpdated && (
              <p className="text-xs text-muted-foreground text-center">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">Unable to fetch weather data</p>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchWeatherData}
              className="mt-2"
            >
              Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WeatherDisplay;
