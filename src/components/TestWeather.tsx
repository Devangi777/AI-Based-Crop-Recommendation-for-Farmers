import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Thermometer, Droplets, CloudRain, RefreshCw } from 'lucide-react';

interface TestWeatherProps {
  state: string;
  onWeatherData: (data: { temperature: string; humidity: string; rainfall: string }) => void;
}

const TestWeather: React.FC<TestWeatherProps> = ({ state, onWeatherData }) => {
  const [weatherData, setWeatherData] = useState<{ temperature: number; humidity: number; rainfall: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock weather data for different states
  const mockWeatherData: { [key: string]: { temperature: number; humidity: number; rainfall: number } } = {
    'Punjab': { temperature: 25, humidity: 65, rainfall: 120 },
    'Haryana': { temperature: 28, humidity: 60, rainfall: 100 },
    'Uttar Pradesh': { temperature: 30, humidity: 70, rainfall: 150 },
    'Maharashtra': { temperature: 32, humidity: 75, rainfall: 200 },
    'Rajasthan': { temperature: 35, humidity: 45, rainfall: 50 },
    'Madhya Pradesh': { temperature: 29, humidity: 65, rainfall: 130 },
    'Karnataka': { temperature: 27, humidity: 80, rainfall: 180 },
    'Tamil Nadu': { temperature: 31, humidity: 85, rainfall: 250 },
    'Andhra Pradesh': { temperature: 33, humidity: 75, rainfall: 220 },
    'Kerala': { temperature: 28, humidity: 90, rainfall: 300 },
    'Gujarat': { temperature: 34, humidity: 55, rainfall: 80 },
    'Bihar': { temperature: 30, humidity: 70, rainfall: 140 },
    'West Bengal': { temperature: 29, humidity: 85, rainfall: 200 },
    'Telangana': { temperature: 32, humidity: 70, rainfall: 160 },
    'Odisha': { temperature: 31, humidity: 80, rainfall: 190 }
  };

  const fetchWeatherData = async () => {
    if (!state) return;
    
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const data = mockWeatherData[state] || { temperature: 28, humidity: 65, rainfall: 150 };
    setWeatherData(data);
    setLastUpdated(new Date());
    
    // Pass data to parent component
    onWeatherData({
      temperature: data.temperature.toString(),
      humidity: data.humidity.toString(),
      rainfall: data.rainfall.toString()
    });
    
    setIsLoading(false);
  };

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    if (state) {
      fetchWeatherData();
    }
  }, [state]);

  if (!state) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <CloudRain className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground">Please select a state to view weather data</p>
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
            Weather Data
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
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{weatherData.temperature}°C</p>
              <p className="text-sm text-muted-foreground">{state}</p>
            </div>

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

            {lastUpdated && (
              <p className="text-xs text-muted-foreground text-center">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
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

export default TestWeather;
