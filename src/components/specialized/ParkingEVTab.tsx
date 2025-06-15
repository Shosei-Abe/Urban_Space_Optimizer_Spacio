import React, { useState } from 'react';
import { Zap, Search, MapPin, Clock, DollarSign, Navigation, Battery, Car } from 'lucide-react';
import { CurbsideSpace } from '../../types';
import GoogleMapComponent from '../maps/GoogleMapComponent';
import SpaceCard from '../SpaceCard';

interface ParkingEVTabProps {
  spaces: CurbsideSpace[];
}

const ParkingEVTab: React.FC<ParkingEVTabProps> = ({ spaces }) => {
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [chargerType, setChargerType] = useState<'all' | 'fast' | 'standard'>('all');
  const [availability, setAvailability] = useState<'all' | 'available' | 'occupied'>('all');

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
    { name: 'Tesla Supercharger', type: 'DC Fast', power: '250kW', available: 8, total: 12 },
    { name: 'ChargePoint', type: 'Level 2', power: '7.2kW', available: 15, total: 20 },
    { name: 'Electrify America', type: 'DC Fast', power: '150kW', available: 4, total: 6 },
    { name: 'EVgo', type: 'DC Fast', power: '100kW', available: 6, total: 8 },
  ];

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
        </div>
      </div>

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
            <h3 className="text-lg font-semibold text-gray-900">EV Charging Map</h3>
            <div className="flex items-center space-x-2">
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

      {/* Charging Networks */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Nearby Charging Networks</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {chargingStations.map((station, index) => (
            <div key={index} className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-green-900">{station.name}</h4>
                <Zap className="h-5 w-5 text-green-600" />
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
    </div>
  );
};

export default ParkingEVTab;