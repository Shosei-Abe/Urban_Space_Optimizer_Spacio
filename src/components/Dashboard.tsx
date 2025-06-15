import React from 'react';
import { TrendingUp, DollarSign, MapPin, Clock, Users, AlertTriangle } from 'lucide-react';
import { Analytics } from '../types';

interface DashboardProps {
  analytics: Analytics;
}

const Dashboard: React.FC<DashboardProps> = ({ analytics }) => {
  const stats = [
    {
      title: 'Total Spaces',
      value: analytics.totalSpaces,
      icon: MapPin,
      color: 'bg-blue-500',
      change: '+2 this week',
    },
    {
      title: 'Occupancy Rate',
      value: `${analytics.occupancyRate}%`,
      icon: TrendingUp,
      color: 'bg-green-500',
      change: '+5% from last week',
    },
    {
      title: 'Revenue',
      value: `$${analytics.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-emerald-500',
      change: '+12% this month',
    },
    {
      title: 'Avg Utilization',
      value: `${analytics.avgUtilization}%`,
      icon: Clock,
      color: 'bg-purple-500',
      change: '+3% this week',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Live Data</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-sm text-green-600 mt-1">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top Locations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Performing Locations</h3>
          <Users className="h-5 w-5 text-gray-400" />
        </div>
        <div className="space-y-4">
          {analytics.topLocations.map((location, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                  <span className="text-sm font-semibold text-blue-600">{index + 1}</span>
                </div>
                <span className="font-medium text-gray-900">{location.location}</span>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">{location.bookings} bookings</span>
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${(location.bookings / 50) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
          <AlertTriangle className="h-5 w-5 text-orange-400" />
        </div>
        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-yellow-800">Maintenance Required</p>
              <p className="text-sm text-yellow-700">Space #4 at University Campus requires maintenance</p>
              <p className="text-xs text-yellow-600 mt-1">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800">High Demand Alert</p>
              <p className="text-sm text-blue-700">Downtown Financial District showing 95% occupancy</p>
              <p className="text-xs text-blue-600 mt-1">1 hour ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;