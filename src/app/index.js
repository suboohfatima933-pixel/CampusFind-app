
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import AuthScreen from '../components/auth-screen';
import SplashScreen from '../components/splash-screen';

export default function Index() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return <AuthScreen />;
}
