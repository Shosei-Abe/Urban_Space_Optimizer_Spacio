@@ .. @@
 import React from 'react';
-import { MapPin, Search, Clock, Shield } from 'lucide-react';
+import { Link } from 'react-router-dom';
+import { MapPin, Search, Clock, Shield, ArrowRight } from 'lucide-react';
+import { useAuth } from '../hooks/useAuth';
+import { useSubscription } from '../hooks/useSubscription';
 
 export function Home() {
+  const { user } = useAuth();
+  const { currentPlan } = useSubscription();
+
   return (
-    <div className="min-h-screen bg-white">
-      {/* Header */}
-      <header className="bg-white shadow-sm">
-        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
-          <div className="flex justify-between items-center h-16">
-            <div className="flex items-center">
-              <MapPin className="h-8 w-8 text-blue-600" />
-              <span className="ml-2 text-xl font-bold text-gray-900">ParkFinder</span>
-            </div>
-            <nav className="hidden md:flex space-x-8">
-              <a href="#features" className="text-gray-700 hover:text-blue-600">Features</a>
-              <a href="#pricing" className="text-gray-700 hover:text-blue-600">Pricing</a>
-              <a href="#contact" className="text-gray-700 hover:text-blue-600">Contact</a>
-            </nav>
-            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
-              Get Started
-            </button>
-          </div>
-        </div>
-      </header>
+    <div className="min-h-screen bg-white">
 
       {/* Hero Section */}
       <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="text-center">
+            {user && currentPlan && (
+              <div className="mb-6">
+                <span className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
+                  Welcome back! You're on the {currentPlan.name} plan
+                </span>
+              </div>
+            )}
             <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
               Find Perfect Parking
               <span className="text-blue-600"> Anywhere</span>
             </h1>
             <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
               Discover available parking spots in real-time, reserve your space, and never worry about parking again.
             </p>
             <div className="flex flex-col sm:flex-row gap-4 justify-center">
-              <button className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors">
-                Start Searching
-              </button>
-              <button className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors">
-                Learn More
-              </button>
+              <Link
+                to={user ? "/parking" : "/auth"}
+                className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center"
+              >
+                {user ? "Find Parking" : "Get Started"}
+                <ArrowRight className="ml-2 h-5 w-5" />
+              </Link>
+              <Link
+                to="/pricing"
+                className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
+              >
+                View Pricing
+              </Link>
             </div>
           </div>
         </div>
@@ .. @@
           </div>
         </div>
       </section>
+
+      {/* CTA Section */}
+      <section className="bg-blue-600 py-16">
+        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
+          <h2 className="text-3xl font-bold text-white mb-4">
+            Ready to never worry about parking again?
+          </h2>
+          <p className="text-xl text-blue-100 mb-8">
+            Join thousands of drivers who have made parking effortless.
+          </p>
+          <Link
+            to={user ? "/parking" : "/pricing"}
+            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
+          >
+            {user ? "Start Searching" : "Choose Your Plan"}
+            <ArrowRight className="ml-2 h-5 w-5" />
+          </Link>
+        </div>
+      </section>
     </div>
   );
 }