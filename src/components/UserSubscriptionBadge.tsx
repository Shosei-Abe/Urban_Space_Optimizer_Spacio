import React, { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';
import { getUserSubscription, UserSubscription } from '../lib/supabase';
import { getProductByPriceId } from '../stripe-config';
import { supabase } from '../lib/supabase';

export const UserSubscriptionBadge: React.FC = () => {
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
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndSubscription();

    // Listen for auth changes
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
          const userSubscription = await getUserSubscription();
          setSubscription(userSubscription);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setSubscription(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authSubscription.unsubscribe();
    };
  }, []);

  if (loading || !user || !subscription?.price_id) {
    return null;
  }

  const product = getProductByPriceId(subscription.price_id);
  
  if (!product || product.name === 'Free') {
    return null;
  }

  const getBadgeColor = (planName: string) => {
    switch (planName) {
      case 'Lite':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pro':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Small business':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Business':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getBadgeColor(product.name)}`}>
      <Crown className="w-4 h-4 mr-1" />
      {product.name}
    </div>
  );
};