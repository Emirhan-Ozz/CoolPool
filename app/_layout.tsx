import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SessionProvider } from '@/account/SessionProvider';
import { DatabaseProvider } from '@/db/DatabaseProvider';
import { translate } from '@/i18n/translate';
import { SettingsProvider, getDeviceLanguage } from '@/settings/SettingsProvider';
import { themes } from '@/theme/themes';
import { useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync();
ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => undefined);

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

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const theme = themes.neon;
  const language = getDeviceLanguage();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <View style={[styles.error, { backgroundColor: theme.background }]}>
      <StatusBar hidden />
      <Text style={[styles.errorTitle, { color: theme.text }]}>
        {translate(language, 'error.title')}
      </Text>
      <Text style={[styles.errorText, { color: theme.muted }]}>
        {translate(language, 'error.description')}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        style={({ pressed }) => [
          styles.retry,
          { backgroundColor: theme.accent, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text style={[styles.retryText, { color: theme.onAccent }]}>
          {translate(language, 'error.retry')}
        </Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <SettingsProvider>
        <SessionProvider>
          <StatusBar hidden />
          <Navigator />
        </SessionProvider>
      </SettingsProvider>
    </DatabaseProvider>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  errorTitle: { fontSize: 22, fontWeight: '700' },
  errorText: { fontSize: 16, textAlign: 'center', maxWidth: 480 },
  retry: {
    marginTop: 8,
    minHeight: 48,
    paddingHorizontal: 32,
    borderRadius: 14,
    justifyContent: 'center',
  },
  retryText: { fontSize: 16, fontWeight: '700' },
});
