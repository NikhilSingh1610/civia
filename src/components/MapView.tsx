import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { enableCompileCache } from 'module';

interface MapLocation {
  id: string;
  lat: number;
  lng: number;
  type: string;
  description: string;
  urgency: 'low' | 'medium' | 'high';
}

interface MapViewProps {
  locations: MapLocation[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  onMarkerClick?: (location: MapLocation) => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629 // India (center coordinates)
};

export const MapView: React.FC<MapViewProps> = ({
  locations,
  center = defaultCenter,
  zoom = 10,
  height = '400px',
  onMarkerClick
}) => {
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [hasError, setHasError] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number; lng: number} | null>(null);
  const [mapCenter, setMapCenter] = useState(center);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCurrentLocation(userLocation);
          setMapCenter(userLocation);
        },
        (error) => {
          console.log('Error getting location:', error);
          // Keep default center if geolocation fails
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    }
  }, []);

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
    setHasError(false);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const handleLoadError = useCallback(() => {
    setHasError(true);
  }, []);

  const getMarkerIcon = (urgency: MapLocation['urgency']) => {
    // Use simple icon URLs - the SVG will be sized correctly
    const iconSize = 32; // Slightly larger for better visibility
    
    switch (urgency) {
      case 'high':
        return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="#dc2626" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="white"/>
          </svg>
        `);
      case 'medium':
        return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="#d97706" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="white"/>
          </svg>
        `);
      case 'low':
        return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="#16a34a" stroke="white" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="white"/>
          </svg>
        `);
      default:
        return undefined;
    }
  };

  const handleMarkerClick = (location: MapLocation) => {
    setSelectedLocation(location);
    if (onMarkerClick) {
      onMarkerClick(location);
    }
  };

  // Note: You'll need to replace 'YOUR_GOOGLE_MAPS_API_KEY' with your actual API key
  const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY';

  // If no API key is provided, show a fallback
  if (API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY' || !API_KEY) {
    return (
      <div className="w-full flex items-center justify-center bg-gray-100 rounded-lg" style={{ height }}>
        <div className="text-center p-8">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Map Not Available</h3>
          <p className="text-gray-500 text-sm">
            Google Maps API key is required to display the map.
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Add VITE_GOOGLE_MAPS_API_KEY to your .env file
          </p>
        </div>
      </div>
    );
  }

  // If there was an error loading the map
  if (hasError) {
    return (
      <div className="w-full flex items-center justify-center bg-gray-100 rounded-lg" style={{ height }}>
        <div className="text-center p-8">
          <svg className="w-16 h-16 text-red-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Map Loading Error</h3>
          <p className="text-gray-500 text-sm">
            Unable to load Google Maps. Please check your API key and internet connection.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <LoadScript 
        googleMapsApiKey={API_KEY}
        onError={handleLoadError}
        loadingElement={
          <div className="w-full flex items-center justify-center bg-gray-100 rounded-lg" style={{ height }}>
            <div className="text-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading map...</p>
            </div>
          </div>
        }
      >
        <GoogleMap
          mapContainerStyle={{ ...mapContainerStyle, height }}
          center={mapCenter}
          zoom={zoom}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
            gestureHandling: 'cooperative'
          }}
        >
          {/* User's current location marker */}
          {currentLocation && (
            <Marker
              position={currentLocation}
              icon={{
                url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="8" fill="#3b82f6" stroke="white" stroke-width="3"/>
                    <circle cx="12" cy="12" r="3" fill="white"/>
                  </svg>
                `)
              }}
              title="Your Location"
            />
          )}

          {/* Report location markers */}
          {locations.map((location) => (
            <Marker
              key={location.id}
              position={{ lat: location.lat, lng: location.lng }}
              onClick={() => handleMarkerClick(location)}
              icon={getMarkerIcon(location.urgency)}
            />
          ))}

          {selectedLocation && (
            <InfoWindow
              position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
              onCloseClick={() => setSelectedLocation(null)}
            >
              <div className="p-2 max-w-xs">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{selectedLocation.type}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedLocation.urgency === 'high' ? 'bg-red-100 text-red-800' :
                    selectedLocation.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {selectedLocation.urgency.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{selectedLocation.description}</p>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
};
