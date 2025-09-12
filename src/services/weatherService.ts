// Weather service using OpenWeatherMap API
// You'll need to get a free API key from https://openweathermap.org/api

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  description: string;
  state: string;
}

// State to city mapping for better weather accuracy
const stateToCity: { [key: string]: string } = {
  'Andhra Pradesh': 'Hyderabad',
  'Arunachal Pradesh': 'Itanagar',
  'Assam': 'Guwahati',
  'Bihar': 'Patna',
  'Chhattisgarh': 'Raipur',
  'Goa': 'Panaji',
  'Gujarat': 'Ahmedabad',
  'Haryana': 'Chandigarh',
  'Himachal Pradesh': 'Shimla',
  'Jharkhand': 'Ranchi',
  'Karnataka': 'Bangalore',
  'Kerala': 'Thiruvananthapuram',
  'Madhya Pradesh': 'Bhopal',
  'Maharashtra': 'Mumbai',
  'Manipur': 'Imphal',
  'Meghalaya': 'Shillong',
  'Mizoram': 'Aizawl',
  'Nagaland': 'Kohima',
  'Odisha': 'Bhubaneswar',
  'Punjab': 'Chandigarh',
  'Rajasthan': 'Jaipur',
  'Sikkim': 'Gangtok',
  'Tamil Nadu': 'Chennai',
  'Telangana': 'Hyderabad',
  'Tripura': 'Agartala',
  'Uttar Pradesh': 'Lucknow',
  'Uttarakhand': 'Dehradun',
  'West Bengal': 'Kolkata'
};

// Fallback weather data for demo purposes
const fallbackWeatherData: { [key: string]: WeatherData } = {
  'Punjab': { temperature: 25, humidity: 65, rainfall: 120, description: 'Moderate', state: 'Punjab' },
  'Haryana': { temperature: 28, humidity: 60, rainfall: 100, description: 'Moderate', state: 'Haryana' },
  'Uttar Pradesh': { temperature: 30, humidity: 70, rainfall: 150, description: 'Humid', state: 'Uttar Pradesh' },
  'Maharashtra': { temperature: 32, humidity: 75, rainfall: 200, description: 'Humid', state: 'Maharashtra' },
  'Rajasthan': { temperature: 35, humidity: 45, rainfall: 50, description: 'Dry', state: 'Rajasthan' },
  'Madhya Pradesh': { temperature: 29, humidity: 65, rainfall: 130, description: 'Moderate', state: 'Madhya Pradesh' },
  'Karnataka': { temperature: 27, humidity: 80, rainfall: 180, description: 'Humid', state: 'Karnataka' },
  'Tamil Nadu': { temperature: 31, humidity: 85, rainfall: 250, description: 'Very Humid', state: 'Tamil Nadu' },
  'Andhra Pradesh': { temperature: 33, humidity: 75, rainfall: 220, description: 'Humid', state: 'Andhra Pradesh' },
  'Kerala': { temperature: 28, humidity: 90, rainfall: 300, description: 'Very Humid', state: 'Kerala' },
  'Gujarat': { temperature: 34, humidity: 55, rainfall: 80, description: 'Dry', state: 'Gujarat' },
  'Bihar': { temperature: 30, humidity: 70, rainfall: 140, description: 'Humid', state: 'Bihar' },
  'West Bengal': { temperature: 29, humidity: 85, rainfall: 200, description: 'Very Humid', state: 'West Bengal' },
  'Telangana': { temperature: 32, humidity: 70, rainfall: 160, description: 'Humid', state: 'Telangana' },
  'Odisha': { temperature: 31, humidity: 80, rainfall: 190, description: 'Humid', state: 'Odisha' }
};

export const getWeatherData = async (state: string): Promise<WeatherData> => {
  try {
    // For demo purposes, we'll use fallback data
    // In production, you would use the OpenWeatherMap API
    const city = stateToCity[state] || state;
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return fallback data for demo
    if (fallbackWeatherData[state]) {
      return fallbackWeatherData[state];
    }
    
    // Default fallback
    return {
      temperature: 28,
      humidity: 65,
      rainfall: 150,
      description: 'Moderate',
      state: state
    };
    
    /* 
    // Uncomment this section when you have an OpenWeatherMap API key
    const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&appid=${API_KEY}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error('Weather data not available');
    }
    
    const data = await response.json();
    
    return {
      temperature: Math.round(data.main.temp),
      humidity: data.main.humidity,
      rainfall: data.rain ? data.rain['1h'] || 0 : 0,
      description: data.weather[0].description,
      state: state
    };
    */
  } catch (error) {
    console.error('Error fetching weather data:', error);
    
    // Return fallback data on error
    return fallbackWeatherData[state] || {
      temperature: 28,
      humidity: 65,
      rainfall: 150,
      description: 'Moderate',
      state: state
    };
  }
};

export const getWeatherDescription = (humidity: number, rainfall: number, temperature: number): string => {
  if (humidity > 80 && rainfall > 200) return 'Very Humid';
  if (humidity > 70 && rainfall > 150) return 'Humid';
  if (humidity < 50 && rainfall < 100) return 'Dry';
  return 'Moderate';
};
