import React, { useState } from 'react';
import { Check, Crown, Loader2 } from 'lucide-react';
import { StripeProduct } from '../../stripe-config';
import { createCheckoutSession } from '../../lib/stripe';

interface SubscriptionCardProps {
  product: StripeProduct;
  isCurrentPlan?: boolean;
  onCheckoutStart?: () => void;
  onCheckoutComplete?: () => void;
}

const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  product,
  isCurrentPlan = false,
  onCheckoutStart,
  onCheckoutComplete,
}) => {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (isCurrentPlan) return;

    setLoading(true);
    onCheckoutStart?.();

    try {
      const { url } = await createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/subscription/success`,
        cancelUrl: `${window.location.origin}/subscription`,
      });

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      setLoading(false);
      onCheckoutComplete?.();
    }
  };

  const features = [
    'Complete business model framework',
    'Strategic planning tools',
    'Market analysis templates',
    'Financial projections',
    'Implementation roadmap',
    'Priority support',
  ];

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 p-8 relative ${
      isCurrentPlan ? 'border-blue-500' : 'border-gray-200'
    }`}>
      {isCurrentPlan && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
            <Crown className="h-4 w-4" />
            <span>Current Plan</span>
          </div>
        </div>
      )}

      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h3>
        <p className="text-gray-600 mb-4">{product.description}</p>
        <div className="text-4xl font-bold text-gray-900 mb-2">
          HUF250,000
          <span className="text-lg font-normal text-gray-600">/month</span>
        </div>
      </div>

      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-center space-x-3">
            <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={handleSubscribe}
        disabled={loading || isCurrentPlan}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
          isCurrentPlan
            ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {loading ? (
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processing...</span>
          </div>
        ) : isCurrentPlan ? (
          'Current Plan'
        ) : (
          'Subscribe Now'
        )}
      </button>
    </div>
  );
};

export default SubscriptionCard;