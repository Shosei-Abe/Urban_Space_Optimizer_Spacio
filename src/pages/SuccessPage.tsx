import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { getUserSubscription, UserSubscription } from '../lib/supabase';
import { getProductByPriceId, formatPrice } from '../stripe-config';

export const SuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        // Wait a moment for webhook to process
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const userSubscription = await getUserSubscription();
        setSubscription(userSubscription);
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    if (sessionId) {
      fetchSubscription();
    } else {
      setLoading(false);
    }
  }, [sessionId]);

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-red-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Session</h1>
            <p className="text-gray-600 mb-6">
              This success page requires a valid session ID from Stripe checkout.
            </p>
            <Link
              to="/pricing"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              View Pricing Plans
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Processing Your Subscription</h1>
            <p className="text-gray-600">
              Please wait while we set up your account...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const product = subscription?.price_id ? getProductByPriceId(subscription.price_id) : null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Welcome to Your New Plan!
          </h1>
          
          {product ? (
            <div className="mb-6">
              <p className="text-gray-600 mb-2">
                You've successfully subscribed to the
              </p>
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <h2 className="text-xl font-semibold text-blue-900">{product.name}</h2>
                <p className="text-blue-700">
                  {formatPrice(product.price, product.currency)}
                  {product.price > 0 && '/month'}
                </p>
              </div>
              <p className="text-sm text-gray-500">
                Your subscription is now active and you have access to all {product.name} features.
              </p>
            </div>
          ) : (
            <div className="mb-6">
              <p className="text-gray-600">
                Your subscription has been activated successfully!
              </p>
            </div>
          )}

          <div className="space-y-3">
            <Link
              to="/"
              className="block w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
            
            <Link
              to="/pricing"
              className="block w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              View All Plans
            </Link>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Session ID: {sessionId}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};