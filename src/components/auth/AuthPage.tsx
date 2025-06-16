import React from 'react';
import { SignIn, SignUp } from '@clerk/clerk-react';
import { MapPin, Shield, Zap, Globe, Users, TrendingUp } from 'lucide-react';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = React.useState(false);

  const features = [
    {
      icon: MapPin,
      title: 'Smart Space Management',
      description: 'Real-time monitoring and optimization of urban spaces'
    },
    {
      icon: Zap,
      title: 'EV Integration',
      description: 'Complete electric vehicle charging infrastructure'
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-level security with advanced authentication'
    },
    {
      icon: Globe,
      title: 'Multi-City Support',
      description: 'Scalable platform for cities worldwide'
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Advanced user management and role-based access'
    },
    {
      icon: TrendingUp,
      title: 'Advanced Analytics',
      description: 'AI-powered insights and predictive analytics'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex">
      {/* Left Side - Branding and Features */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-center px-12 py-12">
        <div className="max-w-lg">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-blue-600 rounded-xl">
              <MapPin className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">SmartCurb</h1>
              <p className="text-gray-600">Urban Space Management Platform</p>
            </div>
          </div>

          {/* Welcome Message */}
          <div className="mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to the Future of Urban Management
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Transform your city with intelligent curbside management. From parking to deliveries, 
              school zones to cycling infrastructure - manage it all with real-time data and smart automation.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-4 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20">
                <div className="flex-shrink-0 p-2 bg-blue-100 rounded-lg">
                  <feature.icon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">200+</div>
              <div className="text-sm text-gray-600">Cities Served</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">1M+</div>
              <div className="text-sm text-gray-600">Daily Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">99.9%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Authentication */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center space-x-2 mb-8">
            <MapPin className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">SmartCurb</h1>
          </div>

          {/* Auth Toggle */}
          <div className="mb-8">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setIsSignUp(false)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  !isSignUp
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setIsSignUp(true)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  isSignUp
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Clerk Auth Components */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            {isSignUp ? (
              <SignUp
                routing="hash"
                signInUrl="#sign-in"
                afterSignUpUrl="/"
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "shadow-none border-none bg-transparent p-8",
                    headerTitle: "text-2xl font-bold text-gray-900 mb-2",
                    headerSubtitle: "text-gray-600 mb-6",
                    socialButtonsBlockButton: "w-full mb-3 border border-gray-300 hover:bg-gray-50 transition-colors py-3 px-4 rounded-lg",
                    socialButtonsBlockButtonText: "font-medium text-gray-700",
                    socialButtonsBlockButtonArrow: "text-gray-400",
                    dividerLine: "bg-gray-200",
                    dividerText: "text-gray-500 text-sm px-4",
                    formFieldInput: "w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900",
                    formFieldLabel: "text-gray-700 font-medium mb-2",
                    formButtonPrimary: "w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors mt-4",
                    footerActionLink: "text-blue-600 hover:text-blue-700 font-medium",
                    identityPreviewText: "text-gray-700",
                    identityPreviewEditButton: "text-blue-600 hover:text-blue-700",
                    formFieldInputShowPasswordButton: "text-gray-500 hover:text-gray-700",
                    otpCodeFieldInput: "border border-gray-300 rounded-lg text-center",
                    formFieldSuccessText: "text-green-600",
                    formFieldErrorText: "text-red-600",
                    alertText: "text-red-600",
                    formFieldHintText: "text-gray-500 text-sm",
                  }
                }}
              />
            ) : (
              <SignIn
                routing="hash"
                signUpUrl="#sign-up"
                afterSignInUrl="/"
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "shadow-none border-none bg-transparent p-8",
                    headerTitle: "text-2xl font-bold text-gray-900 mb-2",
                    headerSubtitle: "text-gray-600 mb-6",
                    socialButtonsBlockButton: "w-full mb-3 border border-gray-300 hover:bg-gray-50 transition-colors py-3 px-4 rounded-lg",
                    socialButtonsBlockButtonText: "font-medium text-gray-700",
                    socialButtonsBlockButtonArrow: "text-gray-400",
                    dividerLine: "bg-gray-200",
                    dividerText: "text-gray-500 text-sm px-4",
                    formFieldInput: "w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900",
                    formFieldLabel: "text-gray-700 font-medium mb-2",
                    formButtonPrimary: "w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors mt-4",
                    footerActionLink: "text-blue-600 hover:text-blue-700 font-medium",
                    identityPreviewText: "text-gray-700",
                    identityPreviewEditButton: "text-blue-600 hover:text-blue-700",
                    formFieldInputShowPasswordButton: "text-gray-500 hover:text-gray-700",
                    otpCodeFieldInput: "border border-gray-300 rounded-lg text-center",
                    formFieldSuccessText: "text-green-600",
                    formFieldErrorText: "text-red-600",
                    alertText: "text-red-600",
                    formFieldHintText: "text-gray-500 text-sm",
                  }
                }}
              />
            )}
          </div>

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-900">Enterprise Security</h4>
                <p className="text-sm text-blue-700 mt-1">
                  Your data is protected with bank-level security, including multi-factor authentication, 
                  Web3 wallet integration, and enterprise-grade encryption.
                </p>
              </div>
            </div>
          </div>

          {/* Support Links */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Need help? <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Contact Support</a>
            </p>
            <p className="mt-2">
              <a href="#" className="text-gray-500 hover:text-gray-700">Privacy Policy</a>
              {' • '}
              <a href="#" className="text-gray-500 hover:text-gray-700">Terms of Service</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;