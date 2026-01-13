import React, { useState, useEffect } from 'react';
import {
  GraduationCap, Clock, Users, Shield, AlertTriangle, Calendar, MapPin, Car, Bus, Phone,
  Send, Navigation, TrendingUp, TrendingDown, Camera, Radio, ChevronRight, Activity,
  Bell, RotateCcw, Footprints, Bike, Timer, CheckCircle, XCircle, Play, Pause
} from 'lucide-react';
import { CurbsideSpace } from '../../types';
import SpaceCard from '../SpaceCard';
import EnhancedGoogleMapComponent from '../maps/EnhancedGoogleMapComponent';

interface SchoolDropoffTabProps {
  spaces: CurbsideSpace[];
}

interface SchoolZone {
  id: string;
  school: string;
  address: string;
  morningDrop: string;
  afternoonPickup: string;
  capacity: number;
  currentQueue: number;
  waitTime: number;
  waitTrend: 'rising' | 'falling' | 'stable';
  status: 'normal' | 'congested' | 'critical';
  throughput: number;
  safetyScore: number;
  modeShare: { car: number; bus: number; walk: number; bike: number };
  coordinates: { lat: number; lng: number };
  gates: { name: string; type: 'entry' | 'exit' | 'both'; status: 'open' | 'closed' | 'restricted' }[];
  cameras: { id: string; name: string; status: 'online' | 'offline' }[];
  timeSlots: { time: string; booked: number; capacity: number }[];
}

const SchoolDropoffTab: React.FC<SchoolDropoffTabProps> = ({ spaces }) => {
  const [selectedZone, setSelectedZone] = useState<SchoolZone | null>(null);
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);
  const [timeFilter, setTimeFilter] = useState<'all' | 'morning' | 'afternoon'>('all');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');

  const schoolSpaces = spaces.filter(space => space.type === 'school_dropoff');

  const schoolZones: SchoolZone[] = [
    {
      id: 'zone-1',
      school: 'Egri High School',
      address: '123 Education Ave, District A',
      morningDrop: '7:30 - 8:30 AM',
      afternoonPickup: '2:30 - 3:30 PM',
      capacity: 25,
      currentQueue: 18,
      waitTime: 8,
      waitTrend: 'rising',
      status: 'congested',
      throughput: 12,
      safetyScore: 94,
      modeShare: { car: 65, bus: 20, walk: 10, bike: 5 },
      coordinates: { lat: 40.7128, lng: -74.0060 },
      gates: [
        { name: 'North Gate', type: 'entry', status: 'open' },
        { name: 'South Gate', type: 'exit', status: 'open' },
        { name: 'East Gate', type: 'both', status: 'restricted' },
      ],
      cameras: [
        { id: 'cam-1', name: 'Main Entrance', status: 'online' },
        { id: 'cam-2', name: 'Rotary View', status: 'online' },
        { id: 'cam-3', name: 'Bus Lane', status: 'offline' },
      ],
      timeSlots: [
        { time: '7:30-7:45', booked: 20, capacity: 20 },
        { time: '7:45-8:00', booked: 18, capacity: 20 },
        { time: '8:00-8:15', booked: 12, capacity: 20 },
        { time: '8:15-8:30', booked: 5, capacity: 20 },
      ],
    },
    {
      id: 'zone-2',
      school: 'Central Elementary',
      address: '456 Learning Lane, District B',
      morningDrop: '8:00 - 9:00 AM',
      afternoonPickup: '3:00 - 4:00 PM',
      capacity: 20,
      currentQueue: 5,
      waitTime: 2,
      waitTrend: 'stable',
      status: 'normal',
      throughput: 15,
      safetyScore: 98,
      modeShare: { car: 45, bus: 30, walk: 20, bike: 5 },
      coordinates: { lat: 40.7200, lng: -74.0100 },
      gates: [
        { name: 'Main Gate', type: 'both', status: 'open' },
        { name: 'Staff Gate', type: 'entry', status: 'restricted' },
      ],
      cameras: [
        { id: 'cam-4', name: 'Front Circle', status: 'online' },
        { id: 'cam-5', name: 'Playground', status: 'online' },
      ],
      timeSlots: [
        { time: '8:00-8:15', booked: 15, capacity: 20 },
        { time: '8:15-8:30', booked: 10, capacity: 20 },
        { time: '8:30-8:45', booked: 8, capacity: 20 },
        { time: '8:45-9:00', booked: 3, capacity: 20 },
      ],
    },
    {
      id: 'zone-3',
      school: 'Westside Middle School',
      address: '789 Academy Road, District C',
      morningDrop: '7:45 - 8:45 AM',
      afternoonPickup: '3:15 - 4:15 PM',
      capacity: 30,
      currentQueue: 28,
      waitTime: 15,
      waitTrend: 'rising',
      status: 'critical',
      throughput: 8,
      safetyScore: 87,
      modeShare: { car: 70, bus: 15, walk: 10, bike: 5 },
      coordinates: { lat: 40.7050, lng: -74.0150 },
      gates: [
        { name: 'Front Gate', type: 'entry', status: 'open' },
        { name: 'Rear Gate', type: 'exit', status: 'open' },
        { name: 'Emergency Gate', type: 'both', status: 'closed' },
      ],
      cameras: [
        { id: 'cam-6', name: 'Entry Point', status: 'online' },
        { id: 'cam-7', name: 'Drop-off Zone', status: 'online' },
        { id: 'cam-8', name: 'Exit Road', status: 'online' },
      ],
      timeSlots: [
        { time: '7:45-8:00', booked: 30, capacity: 30 },
        { time: '8:00-8:15', booked: 28, capacity: 30 },
        { time: '8:15-8:30', booked: 20, capacity: 30 },
        { time: '8:30-8:45', booked: 10, capacity: 30 },
      ],
    },
  ];

  const stats = {
    totalZones: schoolZones.length,
    activeZones: schoolZones.filter(z => z.status !== 'normal').length,
    totalCapacity: schoolZones.reduce((sum, z) => sum + z.capacity, 0),
    avgWaitTime: Math.round(schoolZones.reduce((sum, z) => sum + z.waitTime, 0) / schoolZones.length),
    avgThroughput: Math.round(schoolZones.reduce((sum, z) => sum + z.throughput, 0) / schoolZones.length),
    avgSafetyScore: Math.round(schoolZones.reduce((sum, z) => sum + z.safetyScore, 0) / schoolZones.length),
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-green-600 bg-green-100 border-green-200';
      case 'congested': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'normal': return 'Normal Flow';
      case 'congested': return 'Congested';
      case 'critical': return 'Critical';
      default: return status;
    }
  };

  const handleBroadcastAlert = () => {
    if (selectedZone && broadcastMessage) {
      console.log(`Broadcasting to ${selectedZone.school}: ${broadcastMessage}`);
      setShowBroadcastModal(false);
      setBroadcastMessage('');
    }
  };

  const handleRerouteTraffic = (zone: SchoolZone, gate: string) => {
    console.log(`Rerouting traffic for ${zone.school} to ${gate}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <GraduationCap className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">School Zone Control Center</h2>
            <p className="text-gray-600">Real-time drop-off management and traffic orchestration</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-green-700">Live Monitoring</span>
          </div>

          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Times</option>
            <option value="morning">Morning Drop-off</option>
            <option value="afternoon">Afternoon Pickup</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Throughput</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{stats.avgThroughput}</p>
              <p className="text-xs text-gray-500">cars/min</p>
            </div>
            <Activity className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Safety Score</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{stats.avgSafetyScore}%</p>
              <p className="text-xs text-green-500">Excellent</p>
            </div>
            <Shield className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Avg Wait</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{stats.avgWaitTime}m</p>
              <p className="text-xs text-gray-500">current</p>
            </div>
            <Timer className="h-8 w-8 text-amber-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Active Zones</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{stats.activeZones}</p>
              <p className="text-xs text-red-500">need attention</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Total Capacity</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalCapacity}</p>
              <p className="text-xs text-gray-500">vehicles</p>
            </div>
            <Car className="h-8 w-8 text-gray-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Zones</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{stats.totalZones}</p>
              <p className="text-xs text-gray-500">monitored</p>
            </div>
            <GraduationCap className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">School Zone Map</h3>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-xs">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                <span>Entry Route</span>
                <div className="w-3 h-3 bg-green-500 rounded-full ml-2" />
                <span>Exit Route</span>
                <div className="w-3 h-3 bg-red-500 rounded-full ml-2" />
                <span>Restricted</span>
              </div>
            </div>
          </div>

          <div className="h-96 rounded-lg overflow-hidden">
            <EnhancedGoogleMapComponent
              spaces={schoolSpaces}
              onSpaceSelect={setSelectedSpace}
              selectedSpace={selectedSpace}
              filterType="school_dropoff"
              showRouting={true}
              showTrafficLayer={true}
              height="100%"
            />
          </div>
        </div>

        {/* Control Panel */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Zone Control Panel</h3>

          {selectedZone ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Zone Header */}
              <div className={`px-4 py-3 ${
                selectedZone.status === 'critical' ? 'bg-red-600' :
                selectedZone.status === 'congested' ? 'bg-amber-500' : 'bg-green-600'
              } text-white`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{selectedZone.school}</h4>
                    <p className="text-sm opacity-90">{selectedZone.address}</p>
                  </div>
                  <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">
                    {getStatusLabel(selectedZone.status)}
                  </span>
                </div>
              </div>

              {/* Live Stats */}
              <div className="p-4 border-b border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Queue Length</p>
                    <div className="flex items-center justify-center space-x-2">
                      <p className="text-2xl font-bold text-gray-900">{selectedZone.currentQueue}</p>
                      {selectedZone.waitTrend === 'rising' && <TrendingUp className="h-4 w-4 text-red-500" />}
                      {selectedZone.waitTrend === 'falling' && <TrendingDown className="h-4 w-4 text-green-500" />}
                    </div>
                    <p className="text-xs text-gray-500">cars</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Wait Time</p>
                    <div className="flex items-center justify-center space-x-2">
                      <p className="text-2xl font-bold text-gray-900">{selectedZone.waitTime}</p>
                      {selectedZone.waitTrend === 'rising' && <TrendingUp className="h-4 w-4 text-red-500" />}
                    </div>
                    <p className="text-xs text-gray-500">minutes</p>
                  </div>
                </div>
              </div>

              {/* Mode Share */}
              <div className="p-4 border-b border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-3">Mode Share (Transport Mix)</p>
                <div className="grid grid-cols-4 gap-2">
                  <div className="text-center">
                    <Car className="h-5 w-5 text-gray-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{selectedZone.modeShare.car}%</p>
                    <p className="text-xs text-gray-500">Car</p>
                  </div>
                  <div className="text-center">
                    <Bus className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{selectedZone.modeShare.bus}%</p>
                    <p className="text-xs text-gray-500">Bus</p>
                  </div>
                  <div className="text-center">
                    <Footprints className="h-5 w-5 text-green-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{selectedZone.modeShare.walk}%</p>
                    <p className="text-xs text-gray-500">Walk</p>
                  </div>
                  <div className="text-center">
                    <Bike className="h-5 w-5 text-amber-600 mx-auto mb-1" />
                    <p className="text-sm font-bold text-gray-900">{selectedZone.modeShare.bike}%</p>
                    <p className="text-xs text-gray-500">Bike</p>
                  </div>
                </div>
              </div>

              {/* Live Cameras */}
              <div className="p-4 border-b border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-3">Live Cameras</p>
                <div className="space-y-2">
                  {selectedZone.cameras.map(cam => (
                    <div key={cam.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Camera className={`h-4 w-4 ${cam.status === 'online' ? 'text-green-600' : 'text-gray-400'}`} />
                        <span className="text-sm text-gray-700">{cam.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        cam.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {cam.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 space-y-3">
                <button
                  onClick={() => setShowBroadcastModal(true)}
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <Send className="h-4 w-4" />
                  <span>Broadcast Delay Alert</span>
                </button>

                <button
                  onClick={() => handleRerouteTraffic(selectedZone, 'South Gate')}
                  className="w-full flex items-center justify-center space-x-2 bg-amber-500 text-white py-3 rounded-lg font-medium hover:bg-amber-600 transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reroute Traffic</span>
                </button>

                <button className="w-full flex items-center justify-center space-x-2 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  <Navigation className="h-4 w-4" />
                  <span>View Full Details</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
              <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Select a school zone to view controls</p>
              <p className="text-sm text-gray-400">Click on a zone card below</p>
            </div>
          )}
        </div>
      </div>

      {/* School Zone Cards */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">All School Zones</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schoolZones.map(zone => (
            <div
              key={zone.id}
              onClick={() => setSelectedZone(zone)}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                selectedZone?.id === zone.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">{zone.school}</h4>
                  <p className="text-sm text-gray-500">{zone.address}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(zone.status)}`}>
                  {getStatusLabel(zone.status)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="text-center p-2 bg-gray-50 rounded">
                  <p className="text-lg font-bold text-gray-900">{zone.currentQueue}</p>
                  <p className="text-xs text-gray-500">Queue</p>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <p className="text-lg font-bold text-gray-900">{zone.waitTime}m</p>
                  <p className="text-xs text-gray-500">Wait</p>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <p className="text-lg font-bold text-gray-900">{zone.throughput}</p>
                  <p className="text-xs text-gray-500">cars/min</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Safety: {zone.safetyScore}%</span>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Time Slot Management */}
      {selectedZone && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Time Slot Reservations - {selectedZone.school}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {selectedZone.timeSlots.map((slot, i) => {
              const fillRate = (slot.booked / slot.capacity) * 100;
              return (
                <div key={i} className={`p-4 rounded-lg border ${
                  fillRate >= 100 ? 'border-red-200 bg-red-50' :
                  fillRate >= 80 ? 'border-amber-200 bg-amber-50' :
                  'border-green-200 bg-green-50'
                }`}>
                  <p className="font-medium text-gray-900">{slot.time}</p>
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        fillRate >= 100 ? 'bg-red-500' :
                        fillRate >= 80 ? 'bg-amber-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(fillRate, 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-600">{slot.booked}/{slot.capacity}</span>
                    <span className={`text-xs font-medium ${
                      fillRate >= 100 ? 'text-red-600' :
                      fillRate >= 80 ? 'text-amber-600' : 'text-green-600'
                    }`}>
                      {fillRate >= 100 ? 'Full' : fillRate >= 80 ? 'Limited' : 'Available'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button className="flex items-center space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
            <Calendar className="h-6 w-6 text-blue-600" />
            <div className="text-left">
              <p className="font-medium text-blue-900">Schedule Management</p>
              <p className="text-sm text-blue-700">Adjust time slots</p>
            </div>
          </button>

          <button className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
            <Shield className="h-6 w-6 text-green-600" />
            <div className="text-left">
              <p className="font-medium text-green-900">Safety Report</p>
              <p className="text-sm text-green-700">View incidents</p>
            </div>
          </button>

          <button className="flex items-center space-x-3 p-4 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors">
            <Bell className="h-6 w-6 text-amber-600" />
            <div className="text-left">
              <p className="font-medium text-amber-900">Alert Parents</p>
              <p className="text-sm text-amber-700">Send notifications</p>
            </div>
          </button>

          <button className="flex items-center space-x-3 p-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
            <Phone className="h-6 w-6 text-gray-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">Emergency Contact</p>
              <p className="text-sm text-gray-700">24/7 hotline</p>
            </div>
          </button>
        </div>
      </div>

      {/* Broadcast Modal */}
      {showBroadcastModal && selectedZone && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Broadcast Alert to Parents
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Send a push notification to all parents approaching {selectedZone.school}
              </p>

              <div className="space-y-4">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setBroadcastMessage('High congestion detected. Please delay arrival by 10 minutes.')}
                    className="flex-1 px-3 py-2 bg-amber-100 text-amber-800 rounded-lg text-sm hover:bg-amber-200"
                  >
                    10 min delay
                  </button>
                  <button
                    onClick={() => setBroadcastMessage('Please use the South Gate entrance due to traffic.')}
                    className="flex-1 px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200"
                  >
                    Route change
                  </button>
                </div>

                <textarea
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Enter your message..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleBroadcastAlert}
                disabled={!broadcastMessage}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                Send Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchoolDropoffTab;
