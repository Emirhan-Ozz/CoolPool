import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { DatabaseProvider } from '@/db/DatabaseProvider';
import { SettingsProvider } from '@/settings/SettingsProvider';
import { useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const theme = useTheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: theme.background },
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <SettingsProvider>
        <StatusBar style="light" />
        <Navigator />
      </SettingsProvider>
    </DatabaseProvider>
  );
}
