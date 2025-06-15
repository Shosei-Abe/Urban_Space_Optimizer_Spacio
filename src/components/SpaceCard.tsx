import React, { useState } from 'react';
import { MapPin, Clock, DollarSign, Car, Calendar, Phone } from 'lucide-react';
import { CurbsideSpace } from '../types';

interface SpaceCardProps {
  space: CurbsideSpace;
}

const SpaceCard: React.FC<SpaceCardProps> = ({ space }) => {
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingDuration, setBookingDuration] = useState(60);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'occupied': return 'bg-red-100 text-red-800 border-red-200';
      case 'reserved': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'maintenance': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'parking': return 'bg-blue-100 text-blue-800';
      case 'loading': return 'bg-purple-100 text-purple-800';
      case 'pickup': return 'bg-green-100 text-green-800';
      case 'delivery': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleBooking = () => {
    // In a real app, this would make an API call
    alert(`Booking confirmed for ${bookingDuration} minutes at $${((bookingDuration / 60) * space.price).toFixed(2)}`);
    setShowBookingForm(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{space.location}</h3>
            <p className="text-sm text-gray-600 flex items-center mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              {space.address}
            </p>
          </div>
          <div className="flex flex-col space-y-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(space.status)}`}>
              {space.status.charAt(0).toUpperCase() + space.status.slice(1)}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(space.type)}`}>
              {space.type.charAt(0).toUpperCase() + space.type.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <DollarSign className="h-4 w-4" />
            <span>${space.price}/hour</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>{space.maxDuration} min max</span>
          </div>
        </div>

        {space.features.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Features:</p>
            <div className="flex flex-wrap gap-2">
              {space.features.map((feature, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {space.currentBooking && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm font-medium text-red-800 mb-1">Current Booking</p>
            <p className="text-xs text-red-700">
              {space.currentBooking.userName} - {space.currentBooking.vehicleInfo}
            </p>
            <p className="text-xs text-red-600 mt-1">
              Until {space.currentBooking.endTime.toLocaleTimeString()}
            </p>
          </div>
        )}

        {space.status === 'available' && (
          <div className="space-y-3">
            {!showBookingForm ? (
              <button
                onClick={() => setShowBookingForm(true)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Book This Space
              </button>
            ) : (
              <div className="space-y-3 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900">Quick Booking</h4>
                <div>
                  <label className="block text-sm font-medium text-blue-800 mb-1">
                    Duration (minutes)
                  </label>
                  <select
                    value={bookingDuration}
                    onChange={(e) => setBookingDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-blue-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={30}>30 minutes - ${((30 / 60) * space.price).toFixed(2)}</option>
                    <option value={60}>1 hour - ${space.price.toFixed(2)}</option>
                    <option value={90}>1.5 hours - ${((90 / 60) * space.price).toFixed(2)}</option>
                    <option value={120}>2 hours - ${((120 / 60) * space.price).toFixed(2)}</option>
                  </select>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleBooking}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Confirm Booking
                  </button>
                  <button
                    onClick={() => setShowBookingForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex space-x-2">
              <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                <Phone className="h-4 w-4" />
                <span>Call Support</span>
              </button>
              <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                <Calendar className="h-4 w-4" />
                <span>Schedule</span>
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            Last updated: {space.lastUpdated.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SpaceCard;