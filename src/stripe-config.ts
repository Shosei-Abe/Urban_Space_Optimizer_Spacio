export interface StripeProduct {
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
}

export const stripeProducts: StripeProduct[] = [
  {
    priceId: 'price_1RaBaWQRwyr4ayDGbhLcNUXE',
    name: 'Business model',
    description: 'Complete business model package for your organization',
    mode: 'subscription',
  },
];