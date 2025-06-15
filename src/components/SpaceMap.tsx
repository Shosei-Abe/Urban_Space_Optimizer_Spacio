import React, { useState } from 'react';
import { MapPin, Navigation, Filter, Search, Car, Truck, Bike, GraduationCap, Trash2, Package } from 'lucide-react';
import { CurbsideSpace } from '../types';
import SpaceCard from './SpaceCard';

interface SpaceMapProps {
  spaces: CurbsideSpace[];
  onSpaceSelect: (space: CurbsideSpace) => void;
}

const SpaceMap: React.FC<SpaceMapProps> = ({ spaces, onSpaceSelect }) => {
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSpaces = spaces.filter(space => {
    const matchesType = filterType === 'all' || space.type === filterType;
    const matchesStatus = filterStatus === 'all' || space.status === filterStatus;
    const matchesSearch = space.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         space.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'occupied': return 'bg-red-500';
      case 'reserved': return 'bg-yellow-500';
      case 'maintenance': return 'bg-gray-500';
      case 'scheduled': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'parking': return '🚗';
      case 'loading': return '🚛';
      case 'pickup': return '🚕';
      case 'delivery': return '📦';
      case 'last_mile_delivery': return '🚚';
      case 'school_dropoff': return '🎓';
      case 'cycling': return '🚲';
      case 'trash_collection': return '🗑️';
      default: return '📍';
    }
  };

  const spaceTypeOptions = [
    { value: 'all', label: 'All Types', icon: MapPin },
    { value: 'parking', label: 'Parking', icon: Car },
    { value: 'last_mile_delivery', label: 'Last-Mile Delivery', icon: Package },
    { value: 'school_dropoff', label: 'School Drop-off', icon: GraduationCap },
    { value: 'cycling', label: 'Cycling', icon: Bike },
    { value: 'trash_collection', label: 'Waste Collection', icon: Trash2 },
    { value: 'loading', label: 'Loading', icon: Truck },
    { value: 'pickup', label: 'Pickup', icon: Car },
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'maintenance', label: 'Maintenance' },
  ];

  const getSpaceStats = () => {
    const total = filteredSpaces.length;
    const available = filteredSpaces.filter(s => s.status === 'available').length;
    const occupied = filteredSpaces.filter(s => s.status === 'occupied').length;
    const scheduled = filteredSpaces.filter(s => s.status === 'scheduled').length;
    
    return { total, available, occupied, scheduled };
  };

  const stats = getSpaceStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Urban Space Management Map</h2>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {spaceTypeOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spaces</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <MapPin className="h-8 w-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Available</p>
              <p className="text-2xl font-bold text-green-600">{stats.available}</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Occupied</p>
              <p className="text-2xl font-bold text-red-600">{stats.occupied}</p>
            </div>
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Scheduled</p>
              <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
            </div>
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Live Map View</h3>
            <button className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Navigation className="h-4 w-4" />
              <span>Get Directions</span>
            </button>
          </div>
          
          {/* Simulated Map */}
          <div className="relative bg-gray-100 rounded-lg h-96 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50">
              {/* Grid overlay for map effect */}
              <div className="absolute inset-0 opacity-10">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="border-b border-gray-300" style={{ height: '5%' }}></div>
                ))}
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="absolute border-r border-gray-300 h-full" style={{ left: `${i * 5}%`, width: '1px' }}></div>
                ))}
              </div>
              
              {/* Space markers */}
              {filteredSpaces.map((space, index) => (
                <div
                  key={space.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 transition-transform ${
                    selectedSpace?.id === space.id ? 'z-20' : 'z-10'
                  }`}
                  style={{
                    left: `${15 + (index % 5) * 18}%`,
                    top: `${15 + Math.floor(index / 5) * 20}%`,
                  }}
                  onClick={() => {
                    setSelectedSpace(space);
                    onSpaceSelect(space);
                  }}
                >
                  <div className={`relative ${getStatusColor(space.status)} rounded-full p-3 shadow-lg`}>
                    <span className="text-white text-lg">{getTypeIcon(space.type)}</span>
                    {selectedSpace?.id === space.id && (
                      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white"></div>
                    )}
                  </div>
                  
                  {/* Priority indicator */}
                  {space.priority === 'emergency' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full border-2 border-white"></div>
                  )}
                  
                  {/* Status pulse for available spaces */}
                  {space.status === 'available' && (
                    <div className="absolute inset-0 rounded-full bg-green-500 opacity-25 animate-ping"></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Map Legend */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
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
              <div className="w-3 h-3 bg-red-600 rounded-full border border-white"></div>
              <span>Emergency Priority</span>
            </div>
          </div>
        </div>

        {/* Space Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Space Details</h3>
          {selectedSpace ? (
            <SpaceCard space={selectedSpace} />
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Select a space on the map to view details</p>
              <p className="text-sm text-gray-400">
                {filteredSpaces.length} spaces match your current filters
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpaceMap;