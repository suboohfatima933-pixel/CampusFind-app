
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReportsProvider } from '../context/reports-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ReportsProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        />
      </ReportsProvider>
    </SafeAreaProvider>
  );
}
