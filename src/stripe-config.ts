export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  mode: 'subscription' | 'payment';
}

export const STRIPE_PRODUCTS: StripeProduct[] = [
  {
    id: 'prod_SVC51otdcS3LU6',
    priceId: 'price_1RaBgtQRwyr4ayDG6lJUK3I1',
    name: 'Free',
    description: 'Perfect for getting started with basic features',
    price: 0,
    currency: 'HUF',
    mode: 'subscription'
  },
  {
    id: 'prod_SVCIIXufzMZgAL',
    priceId: 'price_1RaBu3QRwyr4ayDGFChRa5bB',
    name: 'Lite',
    description: 'Essential features for individuals and small teams',
    price: 1990,
    currency: 'HUF',
    mode: 'subscription'
  },
  {
    id: 'prod_SVC4hyA3dOC1wc',
    priceId: 'price_1RaBgVQRwyr4ayDGVnn3MdzE',
    name: 'Pro',
    description: 'Advanced features for growing businesses',
    price: 8000,
    currency: 'HUF',
    mode: 'subscription'
  },
  {
    id: 'prod_SVC3QDei3XcBoK',
    priceId: 'price_1RaBfrQRwyr4ayDGd4GJ7Pyy',
    name: 'Small business',
    description: 'Comprehensive solution for small businesses',
    price: 100000,
    currency: 'HUF',
    mode: 'subscription'
  },
  {
    id: 'prod_SVBy8pNfjSNmxj',
    priceId: 'price_1RaBaWQRwyr4ayDGbhLcNUXE',
    name: 'Business',
    description: 'Enterprise-grade features for large organizations',
    price: 250000,
    currency: 'HUF',
    mode: 'subscription'
  }
];

export const formatPrice = (price: number, currency: string): string => {
  if (price === 0) return 'Free';
  
  return new Intl.NumberFormat('hu-HU', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const getProductById = (id: string): StripeProduct | undefined => {
  return STRIPE_PRODUCTS.find(product => product.id === id);
};

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return STRIPE_PRODUCTS.find(product => product.priceId === priceId);
};

export const stripeProducts = STRIPE_PRODUCTS;