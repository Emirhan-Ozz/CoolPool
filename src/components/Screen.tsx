import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon } from './Icon';

type ScreenProps = { title?: string; background?: number; children: ReactNode };

function ScreenHeader({ title }: { title: string }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={() => router.back()}
        style={({ pressed }) => [styles.back, pressed && { backgroundColor: theme.surfaceRaised }]}
      >
        <Icon name="arrow-left" color={theme.text} />
      </Pressable>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
    </View>
  );
}

export function Screen({ title, background, children }: ScreenProps) {
  const theme = useTheme();

  return (
    <LinearGradient
      colors={[theme.backgroundTop, theme.background, theme.backgroundBottom]}
      style={styles.fill}
    >
      {background !== undefined && (
        <Image source={background} style={StyleSheet.absoluteFill} contentFit="cover" />
      )}
      <SafeAreaView style={styles.fill}>
        {title && <ScreenHeader title={title} />}
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
