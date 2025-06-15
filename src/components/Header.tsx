import React, { useState, useEffect } from 'react';
import { MapPin, Bell, User, Settings, Crown, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUserSubscription } from '../lib/stripe';

interface HeaderProps {
  onSubscriptionClick: () => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSubscriptionClick, onLogout }) => {
  const [user, setUser] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);

    if (user) {
      try {
        const subscriptionData = await getUserSubscription();
        setSubscription(subscriptionData);
      } catch (error) {
        console.error('Error loading subscription:', error);
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <MapPin className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">SmartCurb</h1>
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            Resource Management Platform
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          {subscription && subscription.subscription_status === 'active' && (
            <button
              onClick={onSubscriptionClick}
              className="flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Crown className="h-4 w-4" />
              <span className="text-sm font-medium">Business Plan</span>
            </button>
          )}
          
          {(!subscription || subscription.subscription_status !== 'active') && (
            <button
              onClick={onSubscriptionClick}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors"
            >
              <Crown className="h-4 w-4" />
              <span className="text-sm font-medium">Upgrade</span>
            </button>
          )}
          
          <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
          </button>
          
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Settings className="h-5 w-5" />
          </button>
          
          <div className="flex items-center space-x-2 bg-gray-100 rounded-full px-3 py-2">
            <User className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              {user?.email?.split('@')[0] || 'User'}
            </span>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            title="Sign Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;