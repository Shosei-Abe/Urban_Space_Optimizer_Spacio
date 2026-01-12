import React, { useEffect, useState } from 'react';
import { PricingCard } from './PricingCard';
import { STRIPE_PRODUCTS } from '../stripe-config';
import { getUserSubscription, UserSubscription } from '../lib/supabase';
import { supabase } from '../lib/supabase';

export const PricingSection: React.FC = () => {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserAndSubscription = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        
        if (user) {
          const userSubscription = await getUserSubscription();
          setSubscription(userSubscription);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndSubscription();
  }, []);

  if (loading) {
    return (
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-96 mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Find the perfect plan for your parking needs. Upgrade or downgrade at any time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
          {STRIPE_PRODUCTS.map((product, index) => (
            <PricingCard
              key={product.id}
              product={product}
              isPopular={product.name === 'Pro'}
              currentPlan={subscription?.price_id}
            />
          ))}
        </div>

        {user && subscription && (
          <div className="mt-12 text-center">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Current Subscription
              </h3>
              <p className="text-gray-600">
                You're currently on the{' '}
                <span className="font-medium text-blue-600">
                  {STRIPE_PRODUCTS.find(p => p.priceId === subscription.price_id)?.name || 'Unknown'}
                </span>{' '}
                plan
              </p>
              {subscription.cancel_at_period_end && (
                <p className="text-orange-600 text-sm mt-2">
                  Your subscription will cancel at the end of the current period
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};