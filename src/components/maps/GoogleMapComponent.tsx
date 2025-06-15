import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { CurbsideSpace } from '../../types';
import { Navigation, Zap, Route, AlertTriangle, MapPin } from 'lucide-react';

interface GoogleMapComponentProps {
  spaces: CurbsideSpace[];
  onSpaceSelect: (space: CurbsideSpace) => void;
  selectedSpace: CurbsideSpace | null;
  filterType?: string;
  showEVChargers?: boolean;
  showTrafficLayer?: boolean;
  showRouting?: boolean;
}

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({
  spaces,
  onSpaceSelect,
  selectedSpace,
  filterType = 'all',
  showEVChargers = false,
  showTrafficLayer = false,
  showRouting = false,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [trafficLayer, setTrafficLayer] = useState<google.maps.TrafficLayer | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    // Check if API key is available
    if (!apiKey || apiKey === 'your_google_maps_api_key') {
      setMapError('Google Maps API key is not configured. Please add VITE_GOOGLE_MAPS_API_KEY to your .env file.');
      return;
    }

    const initMap = async () => {
      const loader = new Loader({
        apiKey: apiKey,
        version: 'weekly',
        libraries: ['places', 'geometry'],
      });

      try {
        await loader.load();
        
        if (mapRef.current) {
          const mapInstance = new google.maps.Map(mapRef.current, {
            center: { lat: 40.7128, lng: -74.0060 }, // NYC center
            zoom: 13,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
            ],
          });

          setMap(mapInstance);
          setDirectionsService(new google.maps.DirectionsService());
          setDirectionsRenderer(new google.maps.DirectionsRenderer({
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: '#4F46E5',
              strokeWeight: 4,
            },
          }));
          setTrafficLayer(new google.maps.TrafficLayer());

          // Get user location
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const userPos = {
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                };
                setUserLocation(userPos);
                
                // Add user location marker
                new google.maps.Marker({
                  position: userPos,
                  map: mapInstance,
                  title: 'Your Location',
                  icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="8" fill="#3B82F6" stroke="#FFFFFF" stroke-width="2"/>
                        <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
                      </svg>
                    `),
                    scaledSize: new google.maps.Size(24, 24),
                  },
                });
              },
              () => {
                console.log('Geolocation permission denied');
              }
            );
          }
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        setMapError('Failed to load Google Maps. Please check your API key and internet connection.');
      }
    };

    initMap();
  }, [apiKey]);

  useEffect(() => {
    if (map && trafficLayer) {
      if (showTrafficLayer) {
        trafficLayer.setMap(map);
      } else {
        trafficLayer.setMap(null);
      }
    }
  }, [map, trafficLayer, showTrafficLayer]);

  useEffect(() => {
    if (map && directionsRenderer) {
      directionsRenderer.setMap(showRouting ? map : null);
    }
  }, [map, directionsRenderer, showRouting]);

  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));

    const filteredSpaces = spaces.filter(space => {
      if (filterType === 'all') return true;
      if (filterType === 'parking-ev') return space.type === 'parking' && space.features.includes('EV Charging');
      return space.type === filterType.replace('-', '_');
    });

    const newMarkers = filteredSpaces.map(space => {
      const marker = new google.maps.Marker({
        position: space.coordinates,
        map,
        title: space.location,
        icon: getMarkerIcon(space),
      });

      const infoWindow = new google.maps.InfoWindow({
        content: createInfoWindowContent(space),
      });

      marker.addListener('click', () => {
        onSpaceSelect(space);
        infoWindow.open(map, marker);
      });

      return marker;
    });

    setMarkers(newMarkers);

    // Add EV charging stations if enabled
    if (showEVChargers && map) {
      const service = new google.maps.places.PlacesService(map);
      service.nearbySearch(
        {
          location: map.getCenter()!,
          radius: 5000,
          type: 'gas_station',
          keyword: 'electric vehicle charging',
        },
        (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            results.forEach(place => {
              if (place.geometry?.location) {
                new google.maps.Marker({
                  position: place.geometry.location,
                  map,
                  title: place.name,
                  icon: {
                    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="3" y="3" width="18" height="18" rx="2" fill="#10B981" stroke="#FFFFFF" stroke-width="2"/>
                        <path d="M8 8l8 8M16 8l-8 8" stroke="#FFFFFF" stroke-width="2"/>
                      </svg>
                    `),
                    scaledSize: new google.maps.Size(32, 32),
                  },
                });
              }
            });
          }
        }
      );
    }
  }, [map, spaces, filterType, showEVChargers, onSpaceSelect]);

  const getMarkerIcon = (space: CurbsideSpace) => {
    const getColor = () => {
      switch (space.status) {
        case 'available': return '#10B981';
        case 'occupied': return '#EF4444';
        case 'reserved': return '#F59E0B';
        case 'scheduled': return '#3B82F6';
        case 'maintenance': return '#6B7280';
        default: return '#6B7280';
      }
    };

    const getIcon = () => {
      switch (space.type) {
        case 'parking': return '🚗';
        case 'last_mile_delivery': return '📦';
        case 'school_dropoff': return '🎓';
        case 'cycling': return '🚲';
        case 'trash_collection': return '🗑️';
        case 'loading': return '🚛';
        case 'pickup': return '🚕';
        default: return '📍';
      }
    };

    return {
      url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="${getColor()}" stroke="#FFFFFF" stroke-width="2"/>
          <text x="20" y="26" text-anchor="middle" font-size="16">${getIcon()}</text>
          ${space.priority === 'emergency' ? '<circle cx="32" cy="8" r="6" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/>' : ''}
        </svg>
      `),
      scaledSize: new google.maps.Size(40, 40),
    };
  };

  const createInfoWindowContent = (space: CurbsideSpace) => {
    return `
      <div style="max-width: 250px; padding: 8px;">
        <h3 style="margin: 0 0 8px 0; font-weight: bold; color: #1F2937;">${space.location}</h3>
        <p style="margin: 0 0 4px 0; color: #6B7280; font-size: 14px;">${space.address}</p>
        <div style="display: flex; gap: 8px; margin: 8px 0;">
          <span style="background: ${space.status === 'available' ? '#D1FAE5' : '#FEE2E2'}; color: ${space.status === 'available' ? '#065F46' : '#991B1B'}; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">
            ${space.status.toUpperCase()}
          </span>
          <span style="background: #E5E7EB; color: #374151; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">
            ${space.type.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        <p style="margin: 4px 0; color: #374151; font-size: 14px;">
          <strong>Price:</strong> ${space.price === 0 ? 'Free' : `$${space.price}/hour`}
        </p>
        <p style="margin: 4px 0; color: #374151; font-size: 14px;">
          <strong>Max Duration:</strong> ${space.maxDuration} minutes
        </p>
        ${space.features.length > 0 ? `
          <p style="margin: 4px 0; color: #374151; font-size: 14px;">
            <strong>Features:</strong> ${space.features.join(', ')}
          </p>
        ` : ''}
      </div>
    `;
  };

  const calculateRoute = (destination: CurbsideSpace) => {
    if (!directionsService || !directionsRenderer || !userLocation) return;

    directionsService.route(
      {
        origin: userLocation,
        destination: destination.coordinates,
        travelMode: google.maps.TravelMode.DRIVING,
        avoidTolls: false,
        avoidHighways: false,
        optimizeWaypoints: true,
      },
      (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
        }
      }
    );
  };

  // Show error message if API key is not configured
  if (mapError) {
    return (
      <div className="relative h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center p-8 max-w-md">
          <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Google Maps Not Available</h3>
          <p className="text-gray-600 mb-4">{mapError}</p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h4 className="font-medium text-blue-900 mb-2">To enable Google Maps:</h4>
            <ol className="text-sm text-blue-800 space-y-1">
              <li>1. Get an API key from <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console</a></li>
              <li>2. Enable the Maps JavaScript API</li>
              <li>3. Add <code className="bg-blue-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY=your_api_key</code> to your .env file</li>
              <li>4. Restart the development server</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <div ref={mapRef} className="w-full h-full rounded-lg" />
      
      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2">
        {selectedSpace && userLocation && (
          <button
            onClick={() => calculateRoute(selectedSpace)}
            className="flex items-center space-x-2 bg-white shadow-lg rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Navigation className="h-4 w-4" />
            <span>Get Directions</span>
          </button>
        )}
        
        {showEVChargers && (
          <div className="flex items-center space-x-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
            <Zap className="h-4 w-4 text-green-600" />
            <span className="text-green-800 font-medium">EV Chargers Shown</span>
          </div>
        )}
        
        {showTrafficLayer && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="text-red-800 font-medium">Live Traffic</span>
          </div>
        )}
        
        {showRouting && (
          <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-sm">
            <Route className="h-4 w-4 text-blue-600" />
            <span className="text-blue-800 font-medium">Smart Routing</span>
          </div>
        )}
      </div>

      {/* Legend */}
      {map && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <h4 className="font-semibold text-gray-900 mb-3">Map Legend</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Occupied</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Reserved</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Scheduled</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <span>Maintenance</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full border border-white"></div>
              <span>Your Location</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleMapComponent;