import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import AuthPage from './components/auth/AuthPage';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import SpaceMap from './components/SpaceMap';
import BookingManager from './components/BookingManager';
import SubscriptionPage from './components/subscription/SubscriptionPage';
import SubscriptionSuccess from './components/subscription/SubscriptionSuccess';
import ParkingTab from './components/specialized/ParkingTab';
import ParkingEVTab from './components/specialized/ParkingEVTab';
import CongestionTab from './components/specialized/CongestionTab';
import { mockSpaces, mockBookings, mockAnalytics } from './data/mockData';
import { CurbsideSpace } from './types';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSpace, setSelectedSpace] = useState<CurbsideSpace | null>(null);
  const [currentView, setCurrentView] = useState<'main' | 'subscription' | 'success'>('main');

  useEffect(() => {
    // Check initial auth state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Check for success URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      setCurrentView('success');
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleAuthSuccess = () => {
    // User state will be updated by the auth state change listener
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('main');
    setActiveTab('dashboard');
  };

  const handleSpaceSelect = (space: CurbsideSpace) => {
    setSelectedSpace(space);
  };

  const handleSubscriptionClick = () => {
    setCurrentView('subscription');
  };

  const handleBackToDashboard = () => {
    setCurrentView('main');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard analytics={mockAnalytics} />;
      case 'map':
        return <SpaceMap spaces={mockSpaces} onSpaceSelect={handleSpaceSelect} />;
      case 'parking':
        return <ParkingTab spaces={mockSpaces} />;
      case 'parking-ev':
        return <ParkingEVTab spaces={mockSpaces} />;
      case 'school-drop':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">School Drop-off Management</h2>
            <p className="text-gray-600">School drop-off and pickup zone management coming soon...</p>
          </div>
        );
      case 'cycling':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Cycling Infrastructure</h2>
            <p className="text-gray-600">Bike parking and cycling infrastructure management coming soon...</p>
          </div>
        );
      case 'trash-collection':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Waste Collection Management</h2>
            <p className="text-gray-600">Municipal waste collection scheduling and management coming soon...</p>
          </div>
        );
      case 'delivery':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Delivery Zone Management</h2>
            <p className="text-gray-600">Last-mile delivery and loading zone management coming soon...</p>
          </div>
        );
      case 'congestion':
        return <CongestionTab spaces={mockSpaces} />;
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  if (currentView === 'subscription') {
    return <SubscriptionPage onBack={handleBackToDashboard} />;
  }

  if (currentView === 'success') {
    return <SubscriptionSuccess onContinue={handleBackToDashboard} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSubscriptionClick={handleSubscriptionClick} onLogout={handleLogout} />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-7xl mx-auto py-8 px-6">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;