import React from 'react';
import { PricingSection } from '../components/PricingSection';

export const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Pricing Plans</h1>
            <p className="mt-4 text-lg text-gray-600">
              Choose the plan that best fits your parking management needs
            </p>
          </div>
        </div>
      </div>
      
      <PricingSection />
    </div>
  );
};