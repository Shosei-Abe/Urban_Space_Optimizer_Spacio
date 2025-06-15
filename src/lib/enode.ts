// Enode API integration for EV charger and battery information
const ENODE_API_BASE = 'https://enode-api.sandbox.enode.io';
const ENODE_CLIENT_ID = 'd3839949-5c64-45e7-9362-4cbdc13ba8d7';
const ENODE_CLIENT_SECRET = '20beb055fa78f6b2051e02d18499b60c7c1a0665';

export interface EnodeVehicle {
  id: string;
  userId: string;
  vendor: string;
  model: string;
  year: number;
  displayName: string;
  isReachable: boolean;
  lastSeen: string;
  location?: {
    latitude: number;
    longitude: number;
    lastUpdated: string;
  };
  battery?: {
    level: number; // 0-100
    range: number; // in km
    isCharging: boolean;
    isPluggedIn: boolean;
    lastUpdated: string;
  };
  charging?: {
    isCharging: boolean;
    chargingRate: number; // kW
    timeToComplete?: number; // minutes
    targetLevel?: number; // 0-100
  };
}

export interface EnodeCharger {
  id: string;
  userId: string;
  vendor: string;
  model: string;
  displayName: string;
  isReachable: boolean;
  lastSeen: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  status: {
    isOnline: boolean;
    isCharging: boolean;
    isPluggedIn: boolean;
    power: number; // kW
    energy: number; // kWh
    lastUpdated: string;
  };
  capabilities: {
    maxPower: number; // kW
    connectorTypes: string[];
    smartCharging: boolean;
    scheduling: boolean;
  };
}

export interface EnodeChargingSession {
  id: string;
  vehicleId: string;
  chargerId?: string;
  startTime: string;
  endTime?: string;
  energyDelivered: number; // kWh
  cost?: number;
  currency?: string;
  status: 'active' | 'completed' | 'interrupted';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

export interface EnodeUser {
  id: string;
  email: string;
  vehicles: EnodeVehicle[];
  chargers: EnodeCharger[];
  preferences: {
    units: 'metric' | 'imperial';
    currency: string;
    timezone: string;
  };
}

class EnodeAPI {
  private clientId: string;
  private clientSecret: string;
  private baseUrl: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.clientId = ENODE_CLIENT_ID;
    this.clientSecret = ENODE_CLIENT_SECRET;
    this.baseUrl = ENODE_API_BASE;
  }

  private async getAccessToken(): Promise<string> {
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await fetch(`${this.baseUrl}/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
      });

      if (!response.ok) {
        throw new Error(`Token request failed: ${response.status}`);
      }

      const data = await response.json();
      this.accessToken = data.access_token;
      this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // 1 minute buffer

      return this.accessToken;
    } catch (error) {
      console.error('Error getting Enode access token:', error);
      throw error;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const token = await this.getAccessToken();
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Enode API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getUser(userId: string): Promise<EnodeUser> {
    try {
      const userData = await this.makeRequest(`/users/${userId}`);
      const vehicles = await this.getUserVehicles(userId);
      const chargers = await this.getUserChargers(userId);

      return {
        id: userData.id,
        email: userData.email,
        vehicles,
        chargers,
        preferences: userData.preferences || {
          units: 'metric',
          currency: 'USD',
          timezone: 'UTC',
        },
      };
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  }

  async getUserVehicles(userId: string): Promise<EnodeVehicle[]> {
    try {
      const response = await this.makeRequest(`/users/${userId}/vehicles`);
      return response.data.map((vehicle: any) => this.transformVehicleData(vehicle));
    } catch (error) {
      console.error('Error fetching user vehicles:', error);
      return [];
    }
  }

  async getUserChargers(userId: string): Promise<EnodeCharger[]> {
    try {
      const response = await this.makeRequest(`/users/${userId}/chargers`);
      return response.data.map((charger: any) => this.transformChargerData(charger));
    } catch (error) {
      console.error('Error fetching user chargers:', error);
      return [];
    }
  }

  async getVehicleBattery(vehicleId: string): Promise<EnodeVehicle['battery']> {
    try {
      const response = await this.makeRequest(`/vehicles/${vehicleId}/battery`);
      return {
        level: response.level,
        range: response.range,
        isCharging: response.isCharging,
        isPluggedIn: response.isPluggedIn,
        lastUpdated: response.lastUpdated,
      };
    } catch (error) {
      console.error('Error fetching vehicle battery:', error);
      return undefined;
    }
  }

  async getVehicleLocation(vehicleId: string): Promise<EnodeVehicle['location']> {
    try {
      const response = await this.makeRequest(`/vehicles/${vehicleId}/location`);
      return {
        latitude: response.latitude,
        longitude: response.longitude,
        lastUpdated: response.lastUpdated,
      };
    } catch (error) {
      console.error('Error fetching vehicle location:', error);
      return undefined;
    }
  }

  async getChargerStatus(chargerId: string): Promise<EnodeCharger['status']> {
    try {
      const response = await this.makeRequest(`/chargers/${chargerId}/status`);
      return {
        isOnline: response.isOnline,
        isCharging: response.isCharging,
        isPluggedIn: response.isPluggedIn,
        power: response.power,
        energy: response.energy,
        lastUpdated: response.lastUpdated,
      };
    } catch (error) {
      console.error('Error fetching charger status:', error);
      throw error;
    }
  }

  async startCharging(chargerId: string): Promise<boolean> {
    try {
      await this.makeRequest(`/chargers/${chargerId}/charging`, {
        method: 'POST',
        body: JSON.stringify({ action: 'start' }),
      });
      return true;
    } catch (error) {
      console.error('Error starting charging:', error);
      return false;
    }
  }

  async stopCharging(chargerId: string): Promise<boolean> {
    try {
      await this.makeRequest(`/chargers/${chargerId}/charging`, {
        method: 'POST',
        body: JSON.stringify({ action: 'stop' }),
      });
      return true;
    } catch (error) {
      console.error('Error stopping charging:', error);
      return false;
    }
  }

  async setChargingTarget(chargerId: string, targetLevel: number): Promise<boolean> {
    try {
      await this.makeRequest(`/chargers/${chargerId}/charging/target`, {
        method: 'POST',
        body: JSON.stringify({ targetLevel }),
      });
      return true;
    } catch (error) {
      console.error('Error setting charging target:', error);
      return false;
    }
  }

  async getChargingSessions(userId: string, limit: number = 10): Promise<EnodeChargingSession[]> {
    try {
      const response = await this.makeRequest(`/users/${userId}/charging-sessions?limit=${limit}`);
      return response.data.map((session: any) => ({
        id: session.id,
        vehicleId: session.vehicleId,
        chargerId: session.chargerId,
        startTime: session.startTime,
        endTime: session.endTime,
        energyDelivered: session.energyDelivered,
        cost: session.cost,
        currency: session.currency,
        status: session.status,
        location: session.location,
      }));
    } catch (error) {
      console.error('Error fetching charging sessions:', error);
      return [];
    }
  }

  async findNearbyChargers(
    latitude: number,
    longitude: number,
    radius: number = 5000
  ): Promise<EnodeCharger[]> {
    try {
      const response = await this.makeRequest(
        `/chargers/nearby?lat=${latitude}&lng=${longitude}&radius=${radius}`
      );
      return response.data.map((charger: any) => this.transformChargerData(charger));
    } catch (error) {
      console.error('Error finding nearby chargers:', error);
      return [];
    }
  }

  private transformVehicleData(vehicle: any): EnodeVehicle {
    return {
      id: vehicle.id,
      userId: vehicle.userId,
      vendor: vehicle.vendor,
      model: vehicle.model,
      year: vehicle.year,
      displayName: vehicle.displayName,
      isReachable: vehicle.isReachable,
      lastSeen: vehicle.lastSeen,
      location: vehicle.location,
      battery: vehicle.battery,
      charging: vehicle.charging,
    };
  }

  private transformChargerData(charger: any): EnodeCharger {
    return {
      id: charger.id,
      userId: charger.userId,
      vendor: charger.vendor,
      model: charger.model,
      displayName: charger.displayName,
      isReachable: charger.isReachable,
      lastSeen: charger.lastSeen,
      location: charger.location,
      status: charger.status,
      capabilities: charger.capabilities,
    };
  }

  // Mock data for demo purposes when API is not available
  getMockUserData(): EnodeUser {
    return {
      id: 'demo-user-1',
      email: 'demo@smartcurb.com',
      vehicles: [
        {
          id: 'vehicle-1',
          userId: 'demo-user-1',
          vendor: 'Tesla',
          model: 'Model 3',
          year: 2023,
          displayName: 'My Tesla Model 3',
          isReachable: true,
          lastSeen: new Date().toISOString(),
          location: {
            latitude: 40.7128,
            longitude: -74.0060,
            lastUpdated: new Date().toISOString(),
          },
          battery: {
            level: 78,
            range: 312,
            isCharging: false,
            isPluggedIn: false,
            lastUpdated: new Date().toISOString(),
          },
          charging: {
            isCharging: false,
            chargingRate: 0,
          },
        },
        {
          id: 'vehicle-2',
          userId: 'demo-user-1',
          vendor: 'BMW',
          model: 'iX',
          year: 2024,
          displayName: 'BMW iX',
          isReachable: true,
          lastSeen: new Date().toISOString(),
          location: {
            latitude: 40.7580,
            longitude: -73.9855,
            lastUpdated: new Date().toISOString(),
          },
          battery: {
            level: 45,
            range: 180,
            isCharging: true,
            isPluggedIn: true,
            lastUpdated: new Date().toISOString(),
          },
          charging: {
            isCharging: true,
            chargingRate: 11.5,
            timeToComplete: 120,
            targetLevel: 80,
          },
        },
      ],
      chargers: [
        {
          id: 'charger-1',
          userId: 'demo-user-1',
          vendor: 'ChargePoint',
          model: 'Home Flex',
          displayName: 'Home Charger',
          isReachable: true,
          lastSeen: new Date().toISOString(),
          location: {
            latitude: 40.7128,
            longitude: -74.0060,
            address: '123 Main St, New York, NY',
          },
          status: {
            isOnline: true,
            isCharging: false,
            isPluggedIn: false,
            power: 0,
            energy: 0,
            lastUpdated: new Date().toISOString(),
          },
          capabilities: {
            maxPower: 11.5,
            connectorTypes: ['Type 2'],
            smartCharging: true,
            scheduling: true,
          },
        },
      ],
      preferences: {
        units: 'metric',
        currency: 'USD',
        timezone: 'America/New_York',
      },
    };
  }
}

export const enodeAPI = new EnodeAPI();

// Helper functions for integration with existing components
export const getUserEVData = async (userId: string): Promise<EnodeUser> => {
  try {
    return await enodeAPI.getUser(userId);
  } catch (error) {
    console.warn('Enode API unavailable, using mock data:', error);
    return enodeAPI.getMockUserData();
  }
};

export const getNearbyEVChargers = async (
  latitude: number,
  longitude: number,
  radius: number = 5000
): Promise<EnodeCharger[]> => {
  try {
    return await enodeAPI.findNearbyChargers(latitude, longitude, radius);
  } catch (error) {
    console.warn('Enode API unavailable, using mock data:', error);
    // Return mock nearby chargers
    return [
      {
        id: 'nearby-charger-1',
        userId: 'public',
        vendor: 'Tesla',
        model: 'Supercharger V3',
        displayName: 'Tesla Supercharger - Downtown',
        isReachable: true,
        lastSeen: new Date().toISOString(),
        location: {
          latitude: latitude + 0.001,
          longitude: longitude + 0.001,
          address: 'Downtown Plaza',
        },
        status: {
          isOnline: true,
          isCharging: false,
          isPluggedIn: false,
          power: 0,
          energy: 0,
          lastUpdated: new Date().toISOString(),
        },
        capabilities: {
          maxPower: 250,
          connectorTypes: ['Tesla', 'CCS'],
          smartCharging: true,
          scheduling: false,
        },
      },
      {
        id: 'nearby-charger-2',
        userId: 'public',
        vendor: 'Electrify America',
        model: 'Ultra Fast',
        displayName: 'Electrify America - Shopping Center',
        isReachable: true,
        lastSeen: new Date().toISOString(),
        location: {
          latitude: latitude - 0.002,
          longitude: longitude + 0.002,
          address: 'Shopping Center Parking',
        },
        status: {
          isOnline: true,
          isCharging: true,
          isPluggedIn: true,
          power: 150,
          energy: 45.2,
          lastUpdated: new Date().toISOString(),
        },
        capabilities: {
          maxPower: 350,
          connectorTypes: ['CCS', 'CHAdeMO'],
          smartCharging: true,
          scheduling: true,
        },
      },
    ];
  }
};

export const getVehicleBatteryInfo = async (vehicleId: string): Promise<EnodeVehicle['battery']> => {
  try {
    return await enodeAPI.getVehicleBattery(vehicleId);
  } catch (error) {
    console.warn('Enode API unavailable for vehicle battery info:', error);
    return undefined;
  }
};

export const controlCharging = async (
  chargerId: string,
  action: 'start' | 'stop',
  targetLevel?: number
): Promise<boolean> => {
  try {
    if (action === 'start') {
      const success = await enodeAPI.startCharging(chargerId);
      if (success && targetLevel) {
        await enodeAPI.setChargingTarget(chargerId, targetLevel);
      }
      return success;
    } else {
      return await enodeAPI.stopCharging(chargerId);
    }
  } catch (error) {
    console.warn('Enode API unavailable for charging control:', error);
    return false;
  }
};