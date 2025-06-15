import React, { useState } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import SpaceMap from './components/SpaceMap';
import BookingManager from './components/BookingManager';
import { mockSpaces, mockBookings, mockAnalytics } from './data/mockData';
import { CurbsideSpace } from './types';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);

  const handleSpaceSelect = (space: CurbsideSpace) => {
    setSelectedSpace(space);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard analytics={mockAnalytics} />;
      case 'map':
        return <SpaceMap spaces={mockSpaces} onSpaceSelect={handleSpaceSelect} />;
      case 'bookings':
        return <BookingManager bookings={mockBookings} />;
      case 'users':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">User Management</h2>
            <p className="text-gray-600">User management features coming soon...</p>
          </div>
        );
      case 'settings':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Settings</h2>
            <p className="text-gray-600">Platform settings and configuration options coming soon...</p>
          </div>
        );
      default:
        return <Dashboard analytics={mockAnalytics} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-7xl mx-auto py-8 px-6">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;