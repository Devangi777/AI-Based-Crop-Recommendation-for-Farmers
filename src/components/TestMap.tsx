import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';

interface TestMapProps {
  onLocationSelect: (state: string) => void;
  selectedState?: string;
}

const TestMap: React.FC<TestMapProps> = ({ onLocationSelect, selectedState }) => {
  const states = [
    'Punjab', 'Haryana', 'Uttar Pradesh', 'Maharashtra', 'Rajasthan', 
    'Madhya Pradesh', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh', 'Kerala',
    'Gujarat', 'Bihar', 'West Bengal', 'Telangana', 'Odisha'
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Select Your State
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
          {states.map((state) => (
            <Button
              key={state}
              variant={selectedState === state ? "default" : "outline"}
              size="sm"
              onClick={() => onLocationSelect(state)}
              className="text-xs"
            >
              {state}
            </Button>
          ))}
        </div>
        {selectedState && (
          <div className="mt-4 p-2 bg-green-100 rounded text-sm">
            Selected: {selectedState}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TestMap;
