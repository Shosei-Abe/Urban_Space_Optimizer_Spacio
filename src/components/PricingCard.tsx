import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { StripeProduct, formatPrice } from '../stripe-config';
import { createCheckoutSession } from '../lib/supabase';

interface PricingCardProps {
  product: StripeProduct;
  isPopular?: boolean;
  currentPlan?: string | null;
}

export const PricingCard: React.FC<PricingCardProps> = ({ 
  product, 
  isPopular = false,
  currentPlan 
}) => {
  const [loading, setLoading] = useState(false);
  const isCurrentPlan = currentPlan === product.priceId;

  const handleSubscribe = async () => {
    if (product.price === 0 || isCurrentPlan) return;
    
    setLoading(true);
    try {
      const checkoutUrl = await createCheckoutSession(product.priceId);
      window.location.href = checkoutUrl;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Failed to start checkout process. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getButtonText = () => {
    if (isCurrentPlan) return 'Current Plan';
    if (product.price === 0) return 'Get Started';
    return 'Subscribe';
  };

  const getButtonVariant = () => {
    if (isCurrentPlan) return 'bg-gray-100 text-gray-500 cursor-not-allowed';
    if (isPopular) return 'bg-blue-600 hover:bg-blue-700 text-white';
    return 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-300';
  };

  const features = getFeaturesByPlan(product.name);

  return (
    <div className={`relative rounded-2xl p-8 ${
      isPopular 
        ? 'bg-blue-50 border-2 border-blue-200 shadow-lg' 
        : 'bg-white border border-gray-200 shadow-sm'
    }`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
            Most Popular
          </span>
        </div>
      )}
      
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h3>
        <p className="text-gray-600 mb-6">{product.description}</p>
        
        <div className="mb-8">
          <span className="text-4xl font-bold text-gray-900">
            {formatPrice(product.price, product.currency)}
          </span>
          {product.price > 0 && (
            <span className="text-gray-600 ml-2">/month</span>
          )}
        </div>

        <button
          onClick={handleSubscribe}
          disabled={loading || isCurrentPlan || product.price === 0}
          className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${getButtonVariant()}`}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Processing...
            </div>
          ) : (
            getButtonText()
          )}
        </button>
      </div>

      <div className="mt-8">
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const getFeaturesByPlan = (planName: string): string[] => {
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
      'On-premise deployment option',
      'White-label solution'
    ]
  };

  return features[planName as keyof typeof features] || [];
};