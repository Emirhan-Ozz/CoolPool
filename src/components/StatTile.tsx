import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type StatTileProps = { icon: IconName; label: string; value: string | number };

export function StatTile({ icon, label, value }: StatTileProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.tile, { backgroundColor: theme.surfaceRaised, borderColor: theme.border }]}
    >
      <Icon name={icon} size={20} color={theme.accent} />
      <AppText variant="heading">{value}</AppText>
      <AppText variant="caption" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexBasis: '47%', flexGrow: 1, gap: 2, padding: 12, borderWidth: 1, borderRadius: 12 },
});
