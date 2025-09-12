import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L, { LatLngBounds } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Loader2 } from 'lucide-react';

interface IndiaMapProps {
  onStateSelect: (stateName: string, coordinates: [number, number]) => void;
  selectedState?: string;
}

interface StateFeature {
  type: 'Feature';
  properties: {
    NAME_1: string;
    [key: string]: any;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: any;
  };
}

// Indian states with their approximate center coordinates
const INDIAN_STATES = {
  'Andhra Pradesh': [15.9129, 79.7400],
  'Arunachal Pradesh': [28.2180, 94.7278],
  'Assam': [26.2006, 92.9376],
  'Bihar': [25.0961, 85.3131],
  'Chhattisgarh': [21.2787, 81.8661],
  'Goa': [15.2993, 74.1240],
  'Gujarat': [23.0225, 72.5714],
  'Haryana': [29.0588, 76.0856],
  'Himachal Pradesh': [31.1048, 77.1734],
  'Jharkhand': [23.6102, 85.2799],
  'Karnataka': [15.3173, 75.7139],
  'Kerala': [10.8505, 76.2711],
  'Madhya Pradesh': [22.9734, 78.6569],
  'Maharashtra': [19.7515, 75.7139],
  'Manipur': [24.6637, 93.9063],
  'Meghalaya': [25.4670, 91.3662],
  'Mizoram': [23.1645, 92.9376],
  'Nagaland': [26.1584, 94.5624],
  'Odisha': [20.9517, 85.0985],
  'Punjab': [31.1471, 75.3412],
  'Rajasthan': [27.0238, 74.2179],
  'Sikkim': [27.5330, 88.5122],
  'Tamil Nadu': [11.1271, 78.6569],
  'Telangana': [18.1124, 79.0193],
  'Tripura': [23.9408, 91.9882],
  'Uttar Pradesh': [26.8467, 80.9462],
  'Uttarakhand': [30.0668, 79.0193],
  'West Bengal': [22.9868, 87.8550],
  'Delhi': [28.7041, 77.1025],
  'Jammu and Kashmir': [34.0837, 74.7973],
  'Ladakh': [34.1526, 77.5771]
} as const;

// Simplified GeoJSON data for Indian states (this would normally be loaded from a file)
const createSimplifiedIndiaGeoJSON = () => {
  const features = Object.entries(INDIAN_STATES).map(([stateName, [lat, lng]]) => ({
    type: 'Feature' as const,
    properties: {
      NAME_1: stateName,
      id: stateName.toLowerCase().replace(/\s+/g, '-')
    },
    geometry: {
      type: 'Point' as const,
      coordinates: [lng, lat]
    }
  }));

  return {
    type: 'FeatureCollection' as const,
    features
  };
};

const MapController: React.FC<{ bounds: LatLngBounds }> = ({ bounds }) => {
  const map = useMap();
  
  useEffect(() => {
    map.fitBounds(bounds);
  }, [map, bounds]);
  
  return null;
};

const IndiaMap: React.FC<IndiaMapProps> = ({ onStateSelect, selectedState }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  
  // India bounds
  const indiaBounds = new LatLngBounds(
    [6.4627, 68.1097], // Southwest
    [35.5044, 97.4152]  // Northeast
  );

  const geoJsonData = createSimplifiedIndiaGeoJSON();

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const getStateStyle = (stateName: string) => {
    const isSelected = selectedState === stateName;
    const isHovered = hoveredState === stateName;
    
    return {
      fillColor: isSelected ? '#22c55e' : isHovered ? '#3b82f6' : '#6b7280',
      weight: isSelected ? 3 : isHovered ? 2 : 1,
      opacity: 1,
      color: isSelected ? '#16a34a' : isHovered ? '#2563eb' : '#374151',
      fillOpacity: isSelected ? 0.8 : isHovered ? 0.6 : 0.4,
      radius: isSelected ? 12 : isHovered ? 10 : 8
    };
  };

  const onEachFeature = (feature: any, layer: any) => {
    const stateName = feature.properties.NAME_1;
    
    layer.on({
      mouseover: () => setHoveredState(stateName),
      mouseout: () => setHoveredState(null),
      click: () => {
        const coordinates = INDIAN_STATES[stateName as keyof typeof INDIAN_STATES];
        if (coordinates) {
          onStateSelect(stateName, coordinates);
        }
      }
    });
    
    // Add tooltip
    layer.bindTooltip(stateName, {
      permanent: false,
      direction: 'top',
      className: 'custom-tooltip'
    });
  };

  const pointToLayer = (feature: any, latlng: any) => {
    const stateName = feature.properties.NAME_1;
    return L.circleMarker(latlng, getStateStyle(stateName));
  };

  if (isLoading) {
    return (
      <Card className="h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading India map...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Select Your State
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Click on any state to select your location and fetch weather data
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-96 relative">
          <MapContainer
            style={{ height: '100%', width: '100%' }}
            zoom={5}
            center={[20.5937, 78.9629]} // Center of India
            scrollWheelZoom={true}
            className="rounded-b-lg"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController bounds={indiaBounds} />
            <GeoJSON
              data={geoJsonData}
              onEachFeature={onEachFeature}
              pointToLayer={pointToLayer}
              key={selectedState} // Re-render when selection changes
            />
          </MapContainer>
          
          {selectedState && (
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="font-medium text-sm">{selectedState}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      
      <style jsx global>{`
        .custom-tooltip {
          background: rgba(0, 0, 0, 0.8) !important;
          border: none !important;
          border-radius: 6px !important;
          color: white !important;
          font-size: 12px !important;
          padding: 4px 8px !important;
        }
        
        .custom-tooltip::before {
          border-top-color: rgba(0, 0, 0, 0.8) !important;
        }
      `}</style>
    </Card>
  );
};

export default IndiaMap;