import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { usePlansManager } from './hooks/usePlansManager';
import { Dashboard, LoginScreen, SplashScreen, InstallPrompt } from './components';

const AuthenticatedApp = () => {
  const { user, logout } = useAuth();
  const manager = usePlansManager();

  return <Dashboard user={user} onSignOut={logout} manager={manager} />;
};

const AppShell = () => {
  const { user, loading, authError, signInWithGoogle } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen isVisible={true} />;
  }

  if (!user) {
    return <LoginScreen onSignIn={signInWithGoogle} authError={authError} loading={loading} />;
  }

  return (
    <>
      <AuthenticatedApp />
      <InstallPrompt />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
