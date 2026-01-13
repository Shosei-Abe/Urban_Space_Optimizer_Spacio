import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { StripeProduct, formatPrice } from '../stripe-config';
import { useAuth } from '../hooks/useAuth';

interface PricingCardProps {
  product: StripeProduct;
  isPopular?: boolean;
  currentPlan?: StripeProduct | null;
}

export function PricingCard({ product, isPopular = false, currentPlan }: PricingCardProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const isCurrentPlan = currentPlan?.priceId === product.priceId;

  const handleSubscribe = async () => {
    if (!user) {
      // Redirect to sign in
      window.location.href = '/auth';
      return;
    }

    if (product.price === 0) {
      // Free plan - no checkout needed
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: product.priceId,
          mode: product.mode,
        }),
      });

      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getButtonText = () => {
    if (loading) return 'Loading...';
    if (isCurrentPlan) return 'Current Plan';
    if (product.price === 0) return 'Get Started';
    if (!user) return 'Sign Up';
    return 'Subscribe';
  };

  const features = getFeatures(product.name);

  return (
    <div className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl ${
      isPopular ? 'border-blue-500 scale-105' : 'border-gray-200'
    }`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
            Most Popular
          </span>
        </div>
      )}
      
      <div className="p-8">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h3>
          <p className="text-gray-600 mb-4">{product.description}</p>
          <div className="mb-6">
            <span className="text-4xl font-bold text-gray-900">
              {formatPrice(product.price, product.currency)}
            </span>
            {product.price > 0 && (
              <span className="text-gray-600 ml-2">/month</span>
            )}
          </div>
        </div>

        <ul className="space-y-4 mb-8">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={handleSubscribe}
          disabled={loading || isCurrentPlan}
          className={`w-full py-3 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center ${
            isCurrentPlan
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : isPopular
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
              : 'bg-gray-900 text-white hover:bg-gray-800'
          }`}
        >
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {getButtonText()}
        </button>
      </div>
    </div>
  );
}

function getFeatures(planName: string): string[] {
  const features = {
    'Free': [
      'Basic parking spot search',
      'Up to 5 searches per day',
      'Standard support',
      'Mobile app access'
    ],
    'Lite': [
      'Everything in Free',
      'Unlimited searches',
      'Real-time availability',
      'Email support',
      'Basic analytics'
    ],
    'Pro': [
      'Everything in Lite',
      'Advanced filtering',
      'Reservation system',
      'Priority support',
      'Detailed analytics',
      'API access'
    ],
    'Small business': [
      'Everything in Pro',
      'Multi-location management',
      'Team collaboration',
      'Custom integrations',
      'Dedicated account manager',
      'Advanced reporting'
    ],
    'Business': [
      'Everything in Small business',
      'Enterprise-grade security',
      'Custom branding',
      'SLA guarantee',
      'On-premise deployment',
      '24/7 phone support'
    ]
  };

  return features[planName as keyof typeof features] || [];
}