import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { searchNearbyParking, searchEVCharging, ParkopediaSpot, parkopediaAPI } from '../../lib/parkopedia';
import { CurbsideSpace } from '../../types';
import {
  Navigation, Zap, Route, AlertTriangle, MapPin, Loader2, RefreshCw,
  Clock, Car, X, ArrowRight, Layers, Maximize, Minimize, ExternalLink
} from 'lucide-react';

interface RouteInfo {
  distance: string;
  duration: string;
  steps: string[];
  eta: string;
  destination: { lat: number; lng: number };
}

interface EnhancedGoogleMapComponentProps {
  spaces: CurbsideSpace[];
  onSpaceSelect: (space: CurbsideSpace) => void;
  selectedSpace: CurbsideSpace | null;
  filterType?: string;
  showEVChargers?: boolean;
  showTrafficLayer?: boolean;
  showRouting?: boolean;
  showParkopediaData?: boolean;
  height?: string;
  onNavigate?: (destination: { lat: number; lng: number }, routeInfo: RouteInfo) => void;
}

const EnhancedGoogleMapComponent: React.FC<EnhancedGoogleMapComponentProps> = ({
  spaces,
  onSpaceSelect,
  selectedSpace,
  filterType = 'all',
  showEVChargers = false,
  showTrafficLayer = false,
  showRouting = false,
  showParkopediaData = true,
  height = '400px',
  onNavigate,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [trafficLayer, setTrafficLayer] = useState<google.maps.TrafficLayer | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [parkopediaSpots, setParkopediaSpots] = useState<ParkopediaSpot[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [currentCity, setCurrentCity] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [activeLayers, setActiveLayers] = useState({
    traffic: showTrafficLayer,
    transit: false,
    bicycling: false,
  });

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    initializeMap();
  }, []);

  const initializeMap = async () => {
    if (!apiKey || apiKey === 'your_google_maps_api_key') {
      setMapError('Google Maps API key is not configured.');
      setLoading(false);
      return;
    }

    if (!mapRef.current) return;

    try {
      const loader = new Loader({
        apiKey,
        version: 'weekly',
        libraries: ['places', 'geometry'],
      });

      await loader.load();

      const location = await getCurrentLocation();
      setUserLocation(location);

      const mapInstance = new google.maps.Map(mapRef.current, {
        center: location,
        zoom: 14,
        styles: [
          { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
        ],
        mapTypeControl: true,
        mapTypeControlOptions: {
          style: google.maps.MapTypeControlStyle.DROPDOWN_MENU,
          position: google.maps.ControlPosition.TOP_LEFT,
        },
        zoomControl: true,
        streetViewControl: false,
        fullscreenControl: false,
      });

      setMap(mapInstance);

      const ds = new google.maps.DirectionsService();
      const dr = new google.maps.DirectionsRenderer({
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#2563EB',
          strokeWeight: 5,
          strokeOpacity: 0.8,
        },
      });
      dr.setMap(mapInstance);

      setDirectionsService(ds);
      setDirectionsRenderer(dr);
      setTrafficLayer(new google.maps.TrafficLayer());

      new google.maps.Marker({
        position: location,
        map: mapInstance,
        title: 'Your Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#3B82F6" stroke="#FFFFFF" stroke-width="3"/>
              <circle cx="16" cy="16" r="5" fill="#FFFFFF"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
        },
        zIndex: 1000,
      });

      if (showParkopediaData) {
        loadParkopediaData(location, mapInstance);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error initializing map:', error);
      setMapError('Failed to load Google Maps.');
      setLoading(false);
    }
  };

  const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const defaultLocation = { lat: 40.7128, lng: -74.0060 };
        setCurrentCity('New York');
        resolve(defaultLocation);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);

            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${location.lat}&longitude=${location.lng}&localityLanguage=en`,
              { signal: controller.signal }
            );

            clearTimeout(timeoutId);

            if (response.ok) {
              const data = await response.json();
              setCurrentCity(data.city || data.locality || 'Current Location');
            } else {
              setCurrentCity('Current Location');
            }
          } catch {
            setCurrentCity('Current Location');
          }

          resolve(location);
        },
        () => {
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setCurrentCity('New York');
          resolve(defaultLocation);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    });
  };

  const loadParkopediaData = async (location: { lat: number; lng: number }, mapInstance: google.maps.Map) => {
    try {
      let spots: ParkopediaSpot[] = [];

      if (showEVChargers || filterType === 'parking-ev') {
        spots = await searchEVCharging(location.lat, location.lng, 2000);
      } else {
        spots = await searchNearbyParking(location.lat, location.lng, {
          radius: 1000,
          includeEV: filterType === 'parking-ev',
        });
      }

      setParkopediaSpots(spots);
      addParkopediaMarkers(spots, mapInstance);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error loading Parkopedia data:', error);
    }
  };

  const addParkopediaMarkers = (spots: ParkopediaSpot[], mapInstance: google.maps.Map) => {
    markers.forEach(marker => {
      if (marker.get('isParkopedia')) marker.setMap(null);
    });

    const newMarkers: google.maps.Marker[] = [];

    spots.forEach(spot => {
      const availPct = (spot.availability.available / spot.availability.total) * 100;
      const color = availPct > 50 ? '#10B981' : availPct > 20 ? '#F59E0B' : '#EF4444';

      const marker = new google.maps.Marker({
        position: { lat: spot.latitude, lng: spot.longitude },
        map: mapInstance,
        title: spot.name,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="40" height="48" viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 0C8.954 0 0 8.954 0 20c0 14 20 28 20 28s20-14 20-28C40 8.954 31.046 0 20 0z" fill="${color}"/>
              <circle cx="20" cy="18" r="12" fill="white"/>
              <text x="20" y="23" text-anchor="middle" font-size="14" fill="${color}" font-weight="bold">
                ${spot.availability.available}
              </text>
            </svg>
          `),
          scaledSize: new google.maps.Size(40, 48),
          anchor: new google.maps.Point(20, 48),
        },
      });

      marker.set('isParkopedia', true);
      marker.set('spotData', spot);

      marker.addListener('click', () => {
        const infoWindow = new google.maps.InfoWindow({
          content: createSpotInfoWindow(spot),
        });
        infoWindow.open(mapInstance, marker);
      });

      newMarkers.push(marker);
    });

    setMarkers(prev => [...prev.filter(m => !m.get('isParkopedia')), ...newMarkers]);
  };

  const createSpotInfoWindow = (spot: ParkopediaSpot) => {
    const availPct = (spot.availability.available / spot.availability.total) * 100;
    const color = availPct > 50 ? '#10B981' : availPct > 20 ? '#F59E0B' : '#EF4444';

    return `
      <div style="max-width: 280px; font-family: system-ui, -apple-system, sans-serif;">
        <h3 style="margin: 0 0 8px; font-weight: 600; font-size: 16px;">${spot.name}</h3>
        <p style="margin: 0 0 12px; color: #6B7280; font-size: 13px;">${spot.address}</p>

        <div style="display: flex; gap: 8px; margin-bottom: 12px;">
          <span style="background: ${color}20; color: ${color}; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500;">
            ${spot.availability.available}/${spot.availability.total} Available
          </span>
          ${spot.evCharging ? '<span style="background: #3B82F620; color: #3B82F6; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500;">EV Charging</span>' : ''}
        </div>

        <div style="margin-bottom: 12px;">
          <strong style="font-size: 12px; color: #374151;">Pricing:</strong>
          <div style="margin-top: 4px; font-size: 12px; color: #6B7280;">
            ${spot.pricing.rates.map(r => `${r.duration}: ${spot.pricing.currency} ${r.price}`).join(' | ')}
          </div>
        </div>

        <button onclick="window.navigateToSpot(${spot.latitude}, ${spot.longitude}, '${spot.name.replace(/'/g, "\\'")}')"
                style="width: 100%; background: #2563EB; color: white; border: none; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer;">
          Navigate Here
        </button>
      </div>
    `;
  };

  const calculateRoute = useCallback((destination: { lat: number; lng: number }, destinationName?: string) => {
    if (!directionsService || !directionsRenderer || !userLocation) return;

    setIsNavigating(true);

    directionsService.route(
      {
        origin: userLocation,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: true,
      },
      (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);

          const route = result.routes[0];
          const leg = route.legs[0];

          const info: RouteInfo = {
            distance: leg.distance?.text || '',
            duration: leg.duration?.text || '',
            steps: leg.steps?.map(s => s.instructions?.replace(/<[^>]*>/g, '') || '').filter(Boolean) || [],
            eta: new Date(Date.now() + (leg.duration?.value || 0) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            destination: destination,
          };

          setRouteInfo(info);
          if (onNavigate) onNavigate(destination, info);
        } else {
          console.error('Directions request failed:', status);
        }
        setIsNavigating(false);
      }
    );
  }, [directionsService, directionsRenderer, userLocation, onNavigate]);

  useEffect(() => {
    (window as any).navigateToSpot = (lat: number, lng: number, name: string) => {
      calculateRoute({ lat, lng }, name);
    };
    return () => {
      delete (window as any).navigateToSpot;
    };
  }, [calculateRoute]);

  const clearRoute = () => {
    if (directionsRenderer) {
      directionsRenderer.setDirections({ routes: [] } as any);
    }
    setRouteInfo(null);
  };

  const openInGoogleMaps = () => {
    if (routeInfo && userLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${routeInfo.destination.lat},${routeInfo.destination.lng}&travelmode=driving`;
      window.open(url, '_blank');
    }
  };

  useEffect(() => {
    if (!map) return;
    if (trafficLayer) {
      trafficLayer.setMap(activeLayers.traffic ? map : null);
    }
  }, [map, trafficLayer, activeLayers.traffic]);

  useEffect(() => {
    if (!map) return;

    markers.forEach(marker => {
      if (!marker.get('isParkopedia')) {
        marker.setMap(null);
      }
    });

    const filteredSpaces = spaces.filter(space => {
      if (filterType === 'all') return true;
      if (filterType === 'parking-ev') return space.type === 'parking' && space.features.includes('EV Charging');
      return space.type === filterType.replace('-', '_');
    });

    const newMarkers = filteredSpaces.map(space => {
      const color = space.status === 'available' ? '#10B981' :
                    space.status === 'occupied' ? '#EF4444' :
                    space.status === 'reserved' ? '#F59E0B' : '#6B7280';

      const marker = new google.maps.Marker({
        position: space.coordinates,
        map,
        title: space.location,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 0C8.059 0 0 8.059 0 18c0 12.6 18 26 18 26s18-13.4 18-26C36 8.059 27.941 0 18 0z" fill="${color}"/>
              <circle cx="18" cy="16" r="10" fill="white"/>
              <text x="18" y="20" text-anchor="middle" font-size="12" fill="${color}" font-weight="bold">P</text>
            </svg>
          `),
          scaledSize: new google.maps.Size(36, 44),
          anchor: new google.maps.Point(18, 44),
        },
      });

      marker.addListener('click', () => {
        onSpaceSelect(space);
      });

      return marker;
    });

    setMarkers(prev => [...prev.filter(m => m.get('isParkopedia')), ...newMarkers]);
  }, [map, spaces, filterType, onSpaceSelect]);

  const handleRefreshData = () => {
    if (userLocation && map) {
      loadParkopediaData(userLocation, map);
    }
  };

  if (mapError) {
    return (
      <div className="relative flex items-center justify-center bg-gray-50 rounded-lg" style={{ height }}>
        <div className="text-center p-8 max-w-md">
          <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Google Maps Not Available</h3>
          <p className="text-gray-600 mb-4">{mapError}</p>
        </div>
      </div>
    );
  }

  const containerStyle = isExpanded
    ? { position: 'fixed' as const, inset: 0, zIndex: 50, background: '#000' }
    : { height };

  return (
    <div className="relative" style={containerStyle}>
      {loading && (
        <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-20">
          <div className="text-center">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-3" />
            <span className="text-gray-700 font-medium">Loading map...</span>
          </div>
        </div>
      )}

      <div ref={mapRef} className="w-full h-full rounded-lg" />

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-center w-10 h-10 bg-white shadow-lg rounded-lg text-gray-700 hover:bg-gray-50"
        >
          {isExpanded ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
        </button>

        <button
          onClick={handleRefreshData}
          className="flex items-center justify-center w-10 h-10 bg-white shadow-lg rounded-lg text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className="h-5 w-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowLayerPanel(!showLayerPanel)}
            className="flex items-center justify-center w-10 h-10 bg-white shadow-lg rounded-lg text-gray-700 hover:bg-gray-50"
          >
            <Layers className="h-5 w-5" />
          </button>

          {showLayerPanel && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-xl p-3 min-w-[160px] z-30">
              <p className="text-xs font-medium text-gray-500 mb-2">Map Layers</p>
              <label className="flex items-center space-x-2 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={activeLayers.traffic}
                  onChange={() => setActiveLayers(p => ({ ...p, traffic: !p.traffic }))}
                  className="rounded text-blue-600"
                />
                <span className="text-sm text-gray-700">Traffic</span>
              </label>
            </div>
          )}
        </div>

        {selectedSpace && !routeInfo && (
          <button
            onClick={() => calculateRoute(selectedSpace.coordinates, selectedSpace.location)}
            disabled={isNavigating}
            className="flex items-center justify-center w-10 h-10 bg-blue-600 shadow-lg rounded-lg text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isNavigating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Navigation className="h-5 w-5" />}
          </button>
        )}
      </div>

      {/* Top Left - Location */}
      {userLocation && currentCity && (
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg px-3 py-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-700">{currentCity}</span>
          </div>
        </div>
      )}

      {/* Route Info Panel */}
      {routeInfo && (
        <div className="absolute bottom-4 left-4 right-4 md:left-4 md:right-auto md:max-w-sm bg-white rounded-xl shadow-xl overflow-hidden z-20">
          <div className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
            <h4 className="font-semibold">Navigation</h4>
            <button onClick={clearRoute} className="p-1 hover:bg-blue-500 rounded">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <Car className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                <p className="text-xs text-gray-500">Distance</p>
                <p className="font-bold text-gray-900">{routeInfo.distance}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <Clock className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <p className="text-xs text-gray-500">Duration</p>
                <p className="font-bold text-gray-900">{routeInfo.duration}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <Navigation className="h-5 w-5 text-amber-600 mx-auto mb-1" />
                <p className="text-xs text-gray-500">ETA</p>
                <p className="font-bold text-gray-900">{routeInfo.eta}</p>
              </div>
            </div>

            {routeInfo.steps.length > 0 && (
              <div className="max-h-32 overflow-y-auto mb-4 border-t pt-3">
                <p className="text-xs font-medium text-gray-500 mb-2">Turn-by-turn directions:</p>
                {routeInfo.steps.slice(0, 5).map((step, i) => (
                  <div key={i} className="flex items-start space-x-2 mb-2">
                    <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-blue-600">{i + 1}</span>
                    </div>
                    <p className="text-xs text-gray-600">{step}</p>
                  </div>
                ))}
                {routeInfo.steps.length > 5 && (
                  <p className="text-xs text-gray-400 text-center">+{routeInfo.steps.length - 5} more steps</p>
                )}
              </div>
            )}

            <button
              onClick={openInGoogleMaps}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Right - Stats */}
      {showParkopediaData && parkopediaSpots.length > 0 && !routeInfo && (
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg px-4 py-3">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-gray-600">Live</span>
            </div>
            <div className="h-4 w-px bg-gray-200" />
            <span className="font-medium text-gray-900">{parkopediaSpots.length} spots</span>
            <div className="h-4 w-px bg-gray-200" />
            <span className="text-gray-500 text-xs">{lastUpdate.toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      {/* Legend */}
      {!routeInfo && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
          <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              <span>Limited</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              <span>Full</span>
            </div>
          </div>
        </div>
      )}

      {/* Close Fullscreen */}
      {isExpanded && (
        <button
          onClick={() => setIsExpanded(false)}
          className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-lg px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 z-30"
        >
          Exit Fullscreen
        </button>
      )}
    </div>
  );
};

export default EnhancedGoogleMapComponent;
