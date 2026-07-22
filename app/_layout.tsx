import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SorvoProvider } from '@/context/SorvoContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SorvoProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </SorvoProvider>
    </SafeAreaProvider>
  );
}
