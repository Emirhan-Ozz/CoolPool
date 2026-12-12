import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type EmptyStateProps = { icon: IconName; title: string; description: string; children?: ReactNode };

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={styles.empty}>
      <Icon name={icon} size={56} color={theme.muted} />
      <AppText variant="heading" style={styles.centered}>
        {title}
      </AppText>
      <AppText color={theme.muted} style={styles.centered}>
        {description}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  centered: { textAlign: 'center' },
});
