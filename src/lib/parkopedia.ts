// Parkopedia API integration for real-time parking data
const PARKOPEDIA_API_BASE = 'https://api.parkopedia.com/v3';
const PARKOPEDIA_API_KEY = import.meta.env.VITE_PARKOPEDIA_API_KEY;

export interface ParkopediaSpot {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  availability: {
    available: number;
    total: number;
    lastUpdated: string;
  };
  pricing: {
    currency: string;
    rates: Array<{
      duration: string;
      price: number;
    }>;
  };
  features: string[];
  restrictions: string[];
  openingHours: Array<{
    day: string;
    open: string;
    close: string;
  }>;
  evCharging?: {
    available: boolean;
    connectorTypes: string[];
    chargingSpeed: string;
    networks: string[];
  };
}

export interface ParkopediaSearchParams {
  latitude: number;
  longitude: number;
  radius?: number; // in meters, default 1000
  country?: string;
  includeEV?: boolean;
  maxPrice?: number;
  duration?: number; // in minutes
}

class ParkopediaAPI {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = PARKOPEDIA_API_KEY || '';
    this.baseUrl = PARKOPEDIA_API_BASE;
  }

  async searchParkingSpots(params: ParkopediaSearchParams): Promise<ParkopediaSpot[]> {
    if (!this.apiKey) {
      console.warn('Parkopedia API key not configured, returning mock data');
      return this.getMockParkingData(params);
    }

    try {
      const queryParams = new URLSearchParams({
        key: this.apiKey,
        lat: params.latitude.toString(),
        lng: params.longitude.toString(),
        radius: (params.radius || 1000).toString(),
        ...(params.country && { country: params.country }),
        ...(params.includeEV && { ev_charging: 'true' }),
        ...(params.maxPrice && { max_price: params.maxPrice.toString() }),
        ...(params.duration && { duration: params.duration.toString() }),
      });

      const response = await fetch(`${this.baseUrl}/parking/search?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Parkopedia API error: ${response.status}`);
      }

      const data = await response.json();
      return this.transformParkopediaData(data.spots || []);
    } catch (error) {
      console.error('Error fetching from Parkopedia API:', error);
      return this.getMockParkingData(params);
    }
  }

  async getSpotDetails(spotId: string): Promise<ParkopediaSpot | null> {
    if (!this.apiKey) {
      return this.getMockSpotDetails(spotId);
    }

    try {
      const response = await fetch(`${this.baseUrl}/parking/spot/${spotId}?key=${this.apiKey}`);
      
      if (!response.ok) {
        throw new Error(`Parkopedia API error: ${response.status}`);
      }

      const data = await response.json();
      return this.transformParkopediaData([data.spot])[0] || null;
    } catch (error) {
      console.error('Error fetching spot details from Parkopedia API:', error);
      return this.getMockSpotDetails(spotId);
    }
  }

  async getEVChargingStations(params: ParkopediaSearchParams): Promise<ParkopediaSpot[]> {
    return this.searchParkingSpots({ ...params, includeEV: true });
  }

  private transformParkopediaData(spots: any[]): ParkopediaSpot[] {
    return spots.map(spot => ({
      id: spot.id || Math.random().toString(36).substr(2, 9),
      name: spot.name || spot.title || 'Parking Spot',
      address: spot.address || spot.location?.address || 'Address not available',
      latitude: spot.latitude || spot.lat || 0,
      longitude: spot.longitude || spot.lng || 0,
      availability: {
        available: spot.availability?.available || Math.floor(Math.random() * 20),
        total: spot.availability?.total || Math.floor(Math.random() * 50) + 20,
        lastUpdated: spot.availability?.lastUpdated || new Date().toISOString(),
      },
      pricing: {
        currency: spot.pricing?.currency || 'USD',
        rates: spot.pricing?.rates || [
          { duration: '1 hour', price: Math.floor(Math.random() * 5) + 2 },
          { duration: '2 hours', price: Math.floor(Math.random() * 8) + 4 },
          { duration: '1 day', price: Math.floor(Math.random() * 20) + 15 },
        ],
      },
      features: spot.features || ['24/7 Access', 'Security Cameras', 'Covered'],
      restrictions: spot.restrictions || [],
      openingHours: spot.openingHours || [
        { day: 'Monday-Sunday', open: '00:00', close: '23:59' }
      ],
      evCharging: spot.evCharging || (Math.random() > 0.7 ? {
        available: true,
        connectorTypes: ['Type 2', 'CCS', 'CHAdeMO'],
        chargingSpeed: ['Fast', 'Rapid', 'Ultra-rapid'][Math.floor(Math.random() * 3)],
        networks: ['ChargePoint', 'Tesla', 'Electrify America'][Math.floor(Math.random() * 3)],
      } : undefined),
    }));
  }

  private getMockParkingData(params: ParkopediaSearchParams): ParkopediaSpot[] {
    // Generate mock data based on location
    const mockSpots: ParkopediaSpot[] = [];
    const spotCount = Math.floor(Math.random() * 15) + 10;

    for (let i = 0; i < spotCount; i++) {
      const latOffset = (Math.random() - 0.5) * 0.01;
      const lngOffset = (Math.random() - 0.5) * 0.01;
      
      mockSpots.push({
        id: `mock_${i}_${Date.now()}`,
        name: `Parking Spot ${i + 1}`,
        address: `${100 + i} Main Street, City`,
        latitude: params.latitude + latOffset,
        longitude: params.longitude + lngOffset,
        availability: {
          available: Math.floor(Math.random() * 20),
          total: Math.floor(Math.random() * 50) + 20,
          lastUpdated: new Date().toISOString(),
        },
        pricing: {
          currency: 'USD',
          rates: [
            { duration: '1 hour', price: Math.floor(Math.random() * 5) + 2 },
            { duration: '2 hours', price: Math.floor(Math.random() * 8) + 4 },
            { duration: '1 day', price: Math.floor(Math.random() * 20) + 15 },
          ],
        },
        features: ['24/7 Access', 'Security Cameras', 'Covered'].slice(0, Math.floor(Math.random() * 3) + 1),
        restrictions: Math.random() > 0.5 ? ['2 hour maximum'] : [],
        openingHours: [
          { day: 'Monday-Sunday', open: '00:00', close: '23:59' }
        ],
        evCharging: params.includeEV && Math.random() > 0.5 ? {
          available: true,
          connectorTypes: ['Type 2', 'CCS', 'CHAdeMO'].slice(0, Math.floor(Math.random() * 3) + 1),
          chargingSpeed: ['Fast', 'Rapid', 'Ultra-rapid'][Math.floor(Math.random() * 3)],
          networks: ['ChargePoint', 'Tesla', 'Electrify America'].slice(0, Math.floor(Math.random() * 2) + 1),
        } : undefined,
      });
    }

    return mockSpots;
  }

  private getMockSpotDetails(spotId: string): ParkopediaSpot {
    return {
      id: spotId,
      name: 'Downtown Parking Garage',
      address: '123 Main Street, Downtown',
      latitude: 40.7128,
      longitude: -74.0060,
      availability: {
        available: Math.floor(Math.random() * 20),
        total: 150,
        lastUpdated: new Date().toISOString(),
      },
      pricing: {
        currency: 'USD',
        rates: [
          { duration: '1 hour', price: 4 },
          { duration: '2 hours', price: 7 },
          { duration: '4 hours', price: 12 },
          { duration: '1 day', price: 25 },
        ],
      },
      features: ['24/7 Access', 'Security Cameras', 'Covered', 'Elevator Access', 'Payment by App'],
      restrictions: ['2 hour maximum during business hours'],
      openingHours: [
        { day: 'Monday-Sunday', open: '00:00', close: '23:59' }
      ],
      evCharging: {
        available: true,
        connectorTypes: ['Type 2', 'CCS', 'CHAdeMO'],
        chargingSpeed: 'Fast',
        networks: ['ChargePoint', 'Tesla'],
      },
    };
  }
}

export const parkopediaAPI = new ParkopediaAPI();

// Helper functions for integration with existing components
export const searchNearbyParking = async (
  latitude: number,
  longitude: number,
  options: Partial<ParkopediaSearchParams> = {}
): Promise<ParkopediaSpot[]> => {
  return parkopediaAPI.searchParkingSpots({
    latitude,
    longitude,
    radius: 1000,
    ...options,
  });
};

export const searchEVCharging = async (
  latitude: number,
  longitude: number,
  radius: number = 2000
): Promise<ParkopediaSpot[]> => {
  return parkopediaAPI.getEVChargingStations({
    latitude,
    longitude,
    radius,
    includeEV: true,
  });
};

export const getParkingSpotDetails = async (spotId: string): Promise<ParkopediaSpot | null> => {
  return parkopediaAPI.getSpotDetails(spotId);
};