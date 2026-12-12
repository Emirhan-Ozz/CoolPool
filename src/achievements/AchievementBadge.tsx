import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { useTheme } from '@/theme/useTheme';

type AchievementBadgeProps = { iconKey: string; unlocked?: boolean; size?: number };

export function AchievementBadge({ iconKey, unlocked = true, size = 40 }: AchievementBadgeProps) {
  const theme = useTheme();
  const color = unlocked ? theme.accent : theme.muted;

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          backgroundColor: theme.surfaceRaised,
          opacity: unlocked ? 1 : 0.45,
          boxShadow: unlocked ? `0 0 10px ${theme.glow}` : undefined,
        },
      ]}
    >
      <Icon name={(unlocked ? iconKey : 'lock') as IconName} size={size * 0.55} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
