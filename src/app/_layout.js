
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/auth-context';
import { ClaimsProvider } from '../context/claims-context';
import { ReportsProvider } from '../context/reports-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ReportsProvider>
          <ClaimsProvider>
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="index" options={{ animation: 'fade' }} />
              <Stack.Screen name="home" options={{ animation: 'none' }} />
              <Stack.Screen name="my-reports" options={{ animation: 'none' }} />
              <Stack.Screen name="claims" options={{ animation: 'none' }} />
              <Stack.Screen name="report-form" />
              <Stack.Screen name="report-details" />
            </Stack>
          </ClaimsProvider>
        </ReportsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
