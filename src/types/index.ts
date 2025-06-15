export interface CurbsideSpace {
  id: string;
  location: string;
  address: string;
  coordinates: { lat: number; lng: number };
  type: 'parking' | 'loading' | 'pickup' | 'delivery';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  price: number;
  maxDuration: number; // in minutes
  features: string[];
  currentBooking?: Booking;
  lastUpdated: Date;
}

export interface Booking {
  id: string;
  spaceId: string;
  userId: string;
  userName: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  cost: number;
  status: 'active' | 'completed' | 'cancelled';
  vehicleInfo: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'driver' | 'admin' | 'business';
  phone: string;
}

export interface Analytics {
  totalSpaces: number;
  occupancyRate: number;
  revenue: number;
  avgUtilization: number;
  topLocations: Array<{ location: string; bookings: number }>;
}