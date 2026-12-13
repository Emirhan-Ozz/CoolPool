import { memo } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { AppText } from '@/components/AppText';
import type { TipOffset } from '@/physics/strike';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

type SpinPickerProps = { value: TipOffset; onChange: (value: TipOffset) => void };

const SIZE = 56;
const DOT_SIZE = 12;

function SpinPickerView({ value, onChange }: SpinPickerProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  const pick = ({ nativeEvent }: GestureResponderEvent) => {
    const x = (nativeEvent.locationX - SIZE / 2) / (SIZE / 2);
    const y = (SIZE / 2 - nativeEvent.locationY) / (SIZE / 2);
    const size = Math.hypot(x, y);
    const limit = size > 1 ? 1 / size : 1;
    onChange({ side: x * limit, vertical: y * limit });
  };

  return (
    <View style={styles.container}>
      <AppText variant="caption" style={styles.caption}>
        {t('game.spin')}
      </AppText>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={t('game.spin')}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
        style={[styles.ball, { borderColor: theme.border }]}
      >
        <View pointerEvents="none" style={[styles.crossH, { backgroundColor: theme.border }]} />
        <View pointerEvents="none" style={[styles.crossV, { backgroundColor: theme.border }]} />
        <View
          pointerEvents="none"
          style={[
            styles.dot,
            {
              backgroundColor: theme.accent,
              left: SIZE / 2 + (value.side * SIZE) / 2 - DOT_SIZE / 2,
              top: SIZE / 2 - (value.vertical * SIZE) / 2 - DOT_SIZE / 2,
            },
          ]}
        />
      </View>
    </View>
  );
}

export const SpinPicker = memo(SpinPickerView);

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 2 },
  caption: { fontSize: 11, lineHeight: 14 },
  ball: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    backgroundColor: '#f7f3e8',
  },
  crossH: { position: 'absolute', left: 6, right: 6, top: SIZE / 2 - 1, height: 1 },
  crossV: { position: 'absolute', top: 6, bottom: 6, left: SIZE / 2 - 1, width: 1 },
  dot: { position: 'absolute', width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2 },
});
