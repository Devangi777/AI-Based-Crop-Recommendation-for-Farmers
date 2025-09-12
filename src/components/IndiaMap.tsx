import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, CheckCircle } from 'lucide-react';

interface IndiaMapProps {
  onLocationSelect: (state: string, coordinates: { lat: number; lng: number }) => void;
  selectedState?: string;
}

// Indian states with their approximate coordinates and SVG positions
const indianStates = [
  { name: 'Andhra Pradesh', lat: 15.9129, lng: 79.7400, x: 65, y: 75 },
  { name: 'Arunachal Pradesh', lat: 28.2180, lng: 94.7278, x: 95, y: 25 },
  { name: 'Assam', lat: 26.2006, lng: 92.9376, x: 90, y: 35 },
  { name: 'Bihar', lat: 25.0961, lng: 85.3131, x: 75, y: 45 },
  { name: 'Chhattisgarh', lat: 21.2787, lng: 81.8661, x: 70, y: 60 },
  { name: 'Goa', lat: 15.2993, lng: 74.1240, x: 45, y: 80 },
  { name: 'Gujarat', lat: 23.0225, lng: 72.5714, x: 35, y: 55 },
  { name: 'Haryana', lat: 29.0588, lng: 76.0856, x: 55, y: 35 },
  { name: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734, x: 50, y: 25 },
  { name: 'Jharkhand', lat: 23.6102, lng: 85.2799, x: 80, y: 55 },
  { name: 'Karnataka', lat: 15.3173, lng: 75.7139, x: 50, y: 80 },
  { name: 'Kerala', lat: 10.8505, lng: 76.2711, x: 45, y: 90 },
  { name: 'Madhya Pradesh', lat: 22.9734, lng: 78.6569, x: 60, y: 55 },
  { name: 'Maharashtra', lat: 19.7515, lng: 75.7139, x: 50, y: 70 },
  { name: 'Manipur', lat: 24.6637, lng: 93.9063, x: 95, y: 40 },
  { name: 'Meghalaya', lat: 25.4670, lng: 91.3662, x: 90, y: 40 },
  { name: 'Mizoram', lat: 23.1645, lng: 92.9376, x: 95, y: 45 },
  { name: 'Nagaland', lat: 26.1584, lng: 94.5624, x: 95, y: 35 },
  { name: 'Odisha', lat: 20.9517, lng: 85.0985, x: 80, y: 65 },
  { name: 'Punjab', lat: 31.1471, lng: 75.3412, x: 45, y: 30 },
  { name: 'Rajasthan', lat: 27.0238, lng: 74.2179, x: 40, y: 40 },
  { name: 'Sikkim', lat: 27.5330, lng: 88.5122, x: 85, y: 35 },
  { name: 'Tamil Nadu', lat: 11.1271, lng: 78.6569, x: 60, y: 90 },
  { name: 'Telangana', lat: 18.1124, lng: 79.0193, x: 65, y: 70 },
  { name: 'Tripura', lat: 23.9408, lng: 91.9882, x: 90, y: 45 },
  { name: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, x: 65, y: 45 },
  { name: 'Uttarakhand', lat: 30.0668, lng: 79.0193, x: 60, y: 35 },
  { name: 'West Bengal', lat: 22.9868, lng: 87.8550, x: 85, y: 50 }
];

const IndiaMap: React.FC<IndiaMapProps> = ({ onLocationSelect, selectedState }) => {
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  const handleStateClick = (state: typeof indianStates[0]) => {
    onLocationSelect(state.name, { lat: state.lat, lng: state.lng });
    setSelectedCoordinates({ lat: state.lat, lng: state.lng });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Interactive India Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full rounded-lg overflow-hidden border bg-gradient-to-br from-green-50 to-blue-50 relative">
            {/* Simple India Map SVG */}
            <svg
              viewBox="0 0 120 100"
              className="w-full h-full"
              style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}
            >
              {/* India outline (simplified) */}
              <path
                d="M20,20 L30,15 L40,20 L50,18 L60,25 L70,30 L80,35 L90,40 L95,45 L90,50 L85,55 L80,60 L75,65 L70,70 L65,75 L60,80 L55,85 L50,90 L45,85 L40,80 L35,75 L30,70 L25,65 L20,60 L15,55 L10,50 L15,45 L20,40 L25,35 L30,30 L35,25 L40,20 Z"
                fill="#e0f2fe"
                stroke="#0ea5e9"
                strokeWidth="0.5"
                className="hover:fill-blue-100 transition-colors"
              />
              
              {/* State markers */}
              {indianStates.map((state) => (
                <g key={state.name}>
                  <circle
                    cx={state.x}
                    cy={state.y}
                    r={selectedState === state.name ? "3" : "2"}
                    fill={selectedState === state.name ? "#0ea5e9" : "#64748b"}
                    stroke={selectedState === state.name ? "#0369a1" : "#475569"}
                    strokeWidth="0.5"
                    className="cursor-pointer hover:fill-blue-500 transition-all"
                    onClick={() => handleStateClick(state)}
                  />
                  <text
                    x={state.x}
                    y={state.y - 4}
                    fontSize="2"
                    fill={selectedState === state.name ? "#0ea5e9" : "#64748b"}
                    textAnchor="middle"
                    className="pointer-events-none select-none"
                  >
                    {state.name.split(' ')[0]}
                  </text>
                </g>
              ))}
              
              {/* Selected state highlight */}
              {selectedState && (
                <circle
                  cx={indianStates.find(s => s.name === selectedState)?.x}
                  cy={indianStates.find(s => s.name === selectedState)?.y}
                  r="4"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1"
                  className="animate-pulse"
                />
              )}
            </svg>
            
            {/* Map instructions */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <MapPin className="w-4 h-4" />
                <span>Click on any state to select</span>
              </div>
            </div>
          </div>
          
          {selectedState && (
            <div className="mt-4">
              <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                <CheckCircle className="w-3 h-3" />
                Selected: {selectedState}
              </Badge>
            </div>
          )}
          
          {/* State list for reference */}
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Quick select:</p>
            <div className="flex flex-wrap gap-1">
              {indianStates.slice(0, 8).map((state) => (
                <button
                  key={state.name}
                  onClick={() => handleStateClick(state)}
                  className={`px-2 py-1 text-xs rounded ${
                    selectedState === state.name
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  } transition-colors`}
                >
                  {state.name}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IndiaMap;