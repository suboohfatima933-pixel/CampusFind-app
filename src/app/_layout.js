
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from '../components/splash-screen';
import { AuthProvider, useAuth } from '../context/auth-context';
import { ClaimsProvider } from '../context/claims-context';
import { ReportsProvider } from '../context/reports-context';

function AppNavigator() {
  const router = useRouter();
  const segments = useSegments();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const currentRoute = segments[0];
    const isAuthRoute =
      !currentRoute || currentRoute === 'index' || currentRoute === 'auth';

    if (!session && !isAuthRoute) {
      router.replace('/');
    }
  }, [session, isLoading, segments, router]);

  if (
    isLoading &&
    segments.length > 0 &&
    segments[0] !== 'index' &&
    segments[0] !== 'auth'
  ) {
    return <SplashScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="auth/callback" options={{ animation: 'fade' }} />
      <Stack.Screen name="home" options={{ animation: 'none' }} />
      <Stack.Screen name="my-reports" options={{ animation: 'none' }} />
      <Stack.Screen name="claims" options={{ animation: 'none' }} />
      <Stack.Screen name="report-form" />
      <Stack.Screen name="report-details" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ReportsProvider>
          <ClaimsProvider>
            <AppNavigator />
          </ClaimsProvider>
        </ReportsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
