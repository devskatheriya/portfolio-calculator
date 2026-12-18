/**
 * Splash Screen Component
 * Displays app logo and loading indicator on initial app load
 */

import React from 'react';

function SplashScreen({ isVisible }) {
  const [isFadingOut, setIsFadingOut] = React.useState(false);

  React.useEffect(() => {
    if (!isVisible) {
      setIsFadingOut(true);
    }
  }, [isVisible]);

  if (!isVisible && isFadingOut) {
    // Keep component mounted during fade out
    return (
      <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-page splash-fade-out`}>
        <div className="mb-8">
          <img 
            src="/icon.png" 
            alt="Portfolio Calculator" 
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-2xl shadow-2xl"
          />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-fg mb-4">
          Portfolio Calculator
        </h1>
      </div>
    );
  }

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-page">
      {/* Logo */}
      <div className="mb-8 animate-pulse">
        <img 
          src="/icon.png" 
          alt="Portfolio Calculator" 
          className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-2xl shadow-2xl"
        />
      </div>

      {/* App Name */}
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-fg mb-4 animate-fade-in">
        Portfolio Calculator
      </h1>

      {/* Loading Spinner */}
      <div className="relative w-16 h-16 mt-6">
        <div className="absolute inset-0 border-4 border-line rounded-full"></div>
        <div className="absolute inset-0 border-4 border-accent rounded-full border-t-transparent animate-spin"></div>
      </div>
      
      {/* Loading Dots */}
      <div className="flex items-center justify-center space-x-2 mt-4">
        <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>

      {/* Loading Text */}
      <p className="mt-6 text-sm sm:text-base text-muted animate-pulse">
        Loading...
      </p>
    </div>
  );
}

export default SplashScreen;

