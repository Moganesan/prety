import { useState, useEffect } from 'react';
import { GeoLocation } from '@/app/lib/currency';

export const useGeoLocation = () => {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Fetching geolocation...');
        
        const response = await fetch('/api/geolocation');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('API Error:', errorText);
          throw new Error(`Failed to fetch location: ${response.status} ${response.statusText}`);
        }
        
        const locationData = await response.json();
        console.log('Location data received:', locationData);
        setLocation(locationData);
      } catch (err) {
        console.error('Failed to fetch location:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Set a fallback location to prevent the app from breaking
        // Default to null country which will be treated as India (INR)
        setLocation({ ip: '127.0.0.1', country: null });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocation();
  }, []);

  return { location, isLoading, error };
};
