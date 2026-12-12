import { StyleSheet, View } from 'react-native';

import { getAvatarIcon } from '@/players/playerAppearance';
import { useTheme } from '@/theme/useTheme';

import { Icon } from './Icon';

type AvatarProps = { avatarKey: string; color: string; size?: number };

export function Avatar({ avatarKey, color, size = 48 }: AvatarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          backgroundColor: theme.surfaceRaised,
        },
      ]}
    >
      <Icon name={getAvatarIcon(avatarKey)} size={size * 0.58} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
