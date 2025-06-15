import React, { useState, useEffect } from 'react';
import { Zap, Search, MapPin, Clock, DollarSign, Navigation, Battery, Car } from 'lucide-react';
import { CurbsideSpace } from '../../types';
import GoogleMapComponent from '../maps/GoogleMapComponent';
import SpaceCard from '../SpaceCard';
import EVDashboard from '../ev/EVDashboard';
import { getUserEVData, getNearbyEVChargers, EnodeUser, EnodeCharger } from '../../lib/enode';

interface ParkingEVTabProps {
  spaces: CurbsideSpace[];
}

const ParkingEVTab: React.FC<ParkingEVTabProps> = ({ spaces }) => {
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [chargerType, setChargerType] = useState<'all' | 'fast' | 'standard'>('all');
  const [availability, setAvailability] = useState<'all' | 'available' | 'occupied'>('all');
  const [activeView, setActiveView] = useState<'parking' | 'dashboard'>('parking');
  const [evData, setEvData] = useState<EnodeUser | null>(null);
  const [nearbyEVChargers, setNearbyEVChargers] = useState<EnodeCharger[]>([]);

  const evParkingSpaces = spaces.filter(space => 
    space.type === 'parking' && space.features.includes('EV Charging')
  );

  const filteredSpaces = evParkingSpaces.filter(space => {
    const matchesSearch = space.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         space.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAvailability = availability === 'all' || space.status === availability;
    
    return matchesSearch && matchesAvailability;
  });

  const stats = {
    total: evParkingSpaces.length,
    available: evParkingSpaces.filter(s => s.status === 'available').length,
    fastChargers: evParkingSpaces.filter(s => s.features.includes('Fast Charging')).length,
    avgPrice: evParkingSpaces.reduce((sum, s) => sum + s.price, 0) / evParkingSpaces.length,
  };

  const chargingStations = [
    { name: 'Tesla Supercharger', type: 'DC Fast', power: '250kW', available: 8, total: 12, status: 'active' },
    { name: 'ChargePoint', type: 'Level 2', power: '7.2kW', available: 15, total: 20, status: 'active' },
    { name: 'Electrify America', type: 'DC Fast', power: '150kW', available: 4, total: 6, status: 'active' },
    { name: 'EVgo', type: 'DC Fast', power: '100kW', available: 6, total: 8, status: 'active' },
  ];

  useEffect(() => {
    loadEVData();
  }, []);

  const loadEVData = async () => {
    try {
      const userData = await getUserEVData('demo-user-1');
      setEvData(userData);
      
      const chargers = await getNearbyEVChargers(40.7128, -74.0060, 5000);
      setNearbyEVChargers(chargers);
    } catch (error) {
      console.error('Error loading EV data:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Zap className="h-8 w-8 text-green-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">EV Parking & Charging</h2>
            <p className="text-gray-600">Electric vehicle parking with charging stations</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveView('parking')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'parking'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Parking Map
            </button>
            <button
              onClick={() => setActiveView('dashboard')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'dashboard'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              EV Dashboard
            </button>
          </div>

          {activeView === 'parking' && (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search EV charging locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={chargerType}
                onChange={(e) => setChargerType(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Charger Types</option>
                <option value="fast">DC Fast Charging</option>
                <option value="standard">Level 2 Charging</option>
              </select>
              
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
              </select>
            </>
          )}
        </div>
      </div>

      {activeView === 'dashboard' ? (
        <EVDashboard userId="demo-user-1" userLocation={{ lat: 40.7128, lng: -74.0060 }} />
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">EV Parking Spots</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{stats.total}</p>
                </div>
                <Zap className="h-8 w-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Available Now</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{stats.available}</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-blue-600">Live</span>
                  </div>
                </div>
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Fast Chargers</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">{stats.fastChargers}</p>
                </div>
                <Battery className="h-8 w-8 text-purple-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg. Price</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-2">${stats.avgPrice.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Real-time EV Charging Map</h3>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600 font-medium">Live Availability</span>
                  </div>
                  <button className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    <Navigation className="h-4 w-4" />
                    <span>Navigate to Charger</span>
                  </button>
                </div>
              </div>
              
              <div className="h-96">
                <GoogleMapComponent
                  spaces={filteredSpaces}
                  onSpaceSelect={setSelectedSpace}
                  selectedSpace={selectedSpace}
                  filterType="parking-ev"
                  showEVChargers={true}
                  showRouting={true}
                />
              </div>
            </div>

            {/* Space Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Charging Station Details</h3>
              {selectedSpace ? (
                <SpaceCard space={selectedSpace} />
              ) : (
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">Select a charging station to view details</p>
                  <p className="text-sm text-gray-400">
                    {filteredSpaces.length} EV charging spots available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Real-time Charging Networks */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Real-time Charging Networks</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {chargingStations.map((station, index) => (
                <div key={index} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-green-900">{station.name}</h4>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <Zap className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-green-700 mb-1">{station.type} • {station.power}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-600">
                      {station.available}/{station.total} available
                    </span>
                    <div className="w-16 bg-green-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(station.available / station.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-green-600">
                    Last updated: {new Date().toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time EV Spots List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Real-time EV Charging Spots</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSpaces.map((space) => (
                <div
                  key={space.id}
                  onClick={() => setSelectedSpace(space)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-green-300 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{space.location}</h4>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        space.status === 'available' ? 'bg-green-500 animate-pulse' :
                        space.status === 'occupied' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`}></div>
                      <span className={`text-xs font-medium ${
                        space.status === 'available' ? 'text-green-600' :
                        space.status === 'occupied' ? 'text-red-600' :
                        'text-yellow-600'
                      }`}>
                        {space.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{space.address}</p>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-500">Max: {space.maxDuration} min</span>
                    <span className="text-green-600 font-medium">
                      {space.price === 0 ? 'Free' : `$${space.price}/hour`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {space.features.filter(f => f.includes('Charging') || f.includes('Fast')).map((feature, index) => (
                      <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        ⚡ {feature}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Updated: {space.lastUpdated.toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EV Features */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">EV-Specific Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Battery className="h-6 w-6 text-blue-600" />
                <div className="text-left">
                  <p className="font-medium text-blue-900">Smart Charging</p>
                  <p className="text-sm text-blue-700">Optimized charging schedules</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <Zap className="h-6 w-6 text-green-600" />
                <div className="text-left">
                  <p className="font-medium text-green-900">Real-time Availability</p>
                  <p className="text-sm text-green-700">Live charger status updates</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <Car className="h-6 w-6 text-purple-600" />
                <div className="text-left">
                  <p className="font-medium text-purple-900">Vehicle Integration</p>
                  <p className="text-sm text-purple-700">Connect with your EV app</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ParkingEVTab;