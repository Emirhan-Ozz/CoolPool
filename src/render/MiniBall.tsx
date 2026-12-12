import { StyleSheet, View } from 'react-native';

import { EIGHT_BALL } from '@/physics/ball';
import type { BallGroup } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

import { STRIPE_BASE_COLOR, ballColor, isStripe } from './ballColors';

export const GROUP_BALLS: Record<BallGroup, number[]> = {
  solid: [1, 2, 3, 4, 5, 6, 7],
  stripe: [9, 10, 11, 12, 13, 14, 15],
};

type MiniBallProps = { number: number; potted?: boolean; size?: number };

export function MiniBall({ number, potted = false, size = 13 }: MiniBallProps) {
  const theme = useTheme();
  const color = ballColor(number);

  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size / 2 },
        isStripe(number)
          ? {
              backgroundColor: STRIPE_BASE_COLOR,
              borderColor: color,
              borderWidth: Math.round(size * 0.23),
            }
          : { backgroundColor: color },
        number === EIGHT_BALL && { borderColor: theme.muted, borderWidth: 1 },
        potted && styles.potted,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  potted: { opacity: 0.18 },
});
