import React from 'react';
import {
  LayoutDashboard,
  Map,
  Calendar,
  Car,
  Zap,
  GraduationCap,
  Bike,
  Trash2,
  Package,
  AlertTriangle,
  Users,
  Settings
} from 'lucide-react';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  darkMode?: boolean;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange, darkMode }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Map', icon: Map },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'parking-ev', label: 'EV Charging', icon: Zap },
    { id: 'school-drop', label: 'School Zones', icon: GraduationCap },
    { id: 'cycling', label: 'Cycling', icon: Bike },
    { id: 'trash-collection', label: 'Waste', icon: Trash2 },
    { id: 'delivery', label: 'Delivery', icon: Package },
    { id: 'congestion', label: 'Congestion', icon: AlertTriangle },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b shadow-sm`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex space-x-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 px-4 py-4 border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? `border-blue-600 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`
                    : `border-transparent ${darkMode ? 'text-gray-400 hover:text-gray-300 hover:border-gray-600' : 'text-gray-600 hover:text-gray-900 hover:border-gray-300'}`
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default TabNavigation;
