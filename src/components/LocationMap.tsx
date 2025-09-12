import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, CheckCircle } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Ensure Leaflet CSS is loaded
if (typeof window !== 'undefined') {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://unpkg.com/leaflet@1.7.1/dist/leaflet.css';
  link.integrity = 'sha512-xodZBNTC5n17Xt2atTPuE1HxjVMSvLVW9ocqUKLsCC5CXdbqCmblAshOMAS6/keqq/sMZMZ19scR4PsZChSR7A==';
  link.crossOrigin = '';
  document.head.appendChild(link);
}

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LocationMapProps {
  onLocationSelect: (state: string, coordinates: { lat: number; lng: number }) => void;
  selectedState?: string;
}

// Indian states with their approximate coordinates
const indianStates = [
  { name: 'Andhra Pradesh', lat: 15.9129, lng: 79.7400 },
  { name: 'Arunachal Pradesh', lat: 28.2180, lng: 94.7278 },
  { name: 'Assam', lat: 26.2006, lng: 92.9376 },
  { name: 'Bihar', lat: 25.0961, lng: 85.3131 },
  { name: 'Chhattisgarh', lat: 21.2787, lng: 81.8661 },
  { name: 'Goa', lat: 15.2993, lng: 74.1240 },
  { name: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Haryana', lat: 29.0588, lng: 76.0856 },
  { name: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
  { name: 'Jharkhand', lat: 23.6102, lng: 85.2799 },
  { name: 'Karnataka', lat: 15.3173, lng: 75.7139 },
  { name: 'Kerala', lat: 10.8505, lng: 76.2711 },
  { name: 'Madhya Pradesh', lat: 22.9734, lng: 78.6569 },
  { name: 'Maharashtra', lat: 19.7515, lng: 75.7139 },
  { name: 'Manipur', lat: 24.6637, lng: 93.9063 },
  { name: 'Meghalaya', lat: 25.4670, lng: 91.3662 },
  { name: 'Mizoram', lat: 23.1645, lng: 92.9376 },
  { name: 'Nagaland', lat: 26.1584, lng: 94.5624 },
  { name: 'Odisha', lat: 20.9517, lng: 85.0985 },
  { name: 'Punjab', lat: 31.1471, lng: 75.3412 },
  { name: 'Rajasthan', lat: 27.0238, lng: 74.2179 },
  { name: 'Sikkim', lat: 27.5330, lng: 88.5122 },
  { name: 'Tamil Nadu', lat: 11.1271, lng: 78.6569 },
  { name: 'Telangana', lat: 18.1124, lng: 79.0193 },
  { name: 'Tripura', lat: 23.9408, lng: 91.9882 },
  { name: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { name: 'Uttarakhand', lat: 30.0668, lng: 79.0193 },
  { name: 'West Bengal', lat: 22.9868, lng: 87.8550 }
];

// Component to handle map clicks
const MapClickHandler: React.FC<{ onLocationSelect: (state: string, coordinates: { lat: number; lng: number }) => void }> = ({ onLocationSelect }) => {
  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      // Find the closest state based on coordinates
      let closestState = indianStates[0];
      let minDistance = Math.sqrt(
        Math.pow(lat - indianStates[0].lat, 2) + Math.pow(lng - indianStates[0].lng, 2)
      );
      
      indianStates.forEach(state => {
        const distance = Math.sqrt(
          Math.pow(lat - state.lat, 2) + Math.pow(lng - state.lng, 2)
        );
        if (distance < minDistance) {
          minDistance = distance;
          closestState = state;
        }
      });
      
      onLocationSelect(closestState.name, { lat, lng });
    }
  });
  return null;
};

const LocationMap: React.FC<LocationMapProps> = ({ onLocationSelect, selectedState }) => {
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    // Set initial map center to India
    setIsMapReady(true);
  }, []);

  const handleStateClick = (state: typeof indianStates[0]) => {
    onLocationSelect(state.name, { lat: state.lat, lng: state.lng });
    setSelectedCoordinates({ lat: state.lat, lng: state.lng });
  };

  const handleLocationSelect = (state: string, coordinates: { lat: number; lng: number }) => {
    onLocationSelect(state, coordinates);
    setSelectedCoordinates(coordinates);
  };

  if (!isMapReady) {
    return (
      <Card className="h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Select Your Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full rounded-lg overflow-hidden border">
            <MapContainer
              center={[20.5937, 78.9629]} // Center of India
              zoom={5}
              style={{ height: '100%', width: '100%' }}
              className="z-0"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              
              {/* State markers */}
              {indianStates.map((state) => (
                <Marker
                  key={state.name}
                  position={[state.lat, state.lng]}
                  eventHandlers={{
                    click: () => handleStateClick(state)
                  }}
                >
                  <Popup>
                    <div className="text-center">
                      <p className="font-semibold">{state.name}</p>
                      <Button
                        size="sm"
                        className="mt-2"
                        onClick={() => handleStateClick(state)}
                      >
                        Select This State
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              ))}
              
              {/* Selected location marker */}
              {selectedCoordinates && (
                <Marker position={[selectedCoordinates.lat, selectedCoordinates.lng]}>
                  <Popup>
                    <div className="text-center">
                      <CheckCircle className="w-5 h-5 text-success mx-auto mb-1" />
                      <p className="font-semibold text-success">Selected Location</p>
                    </div>
                  </Popup>
                </Marker>
              )}
              
              <MapClickHandler onLocationSelect={handleLocationSelect} />
            </MapContainer>
          </div>
          
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">
              Click on any state marker or anywhere on the map to select your location
            </p>
            {selectedState && (
              <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                <Navigation className="w-3 h-3" />
                Selected: {selectedState}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LocationMap;
