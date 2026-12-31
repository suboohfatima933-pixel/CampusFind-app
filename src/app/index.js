
import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AuthScreen from '../components/auth-screen';
import SplashScreen from '../components/splash-screen';
import { useAuth } from '../context/auth-context';

export default function Index() {
  const { session, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (showSplash || isLoading) {
    return <SplashScreen />;
  }

  if (session) {
    return <Redirect href="/home" />;
  }

  return <AuthScreen />;
}
