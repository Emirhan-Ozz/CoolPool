import { useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

type PowerBarProps = {
  power: number;
  disabled: boolean;
  onChange: (power: number) => void;
  onRelease: () => void;
};

const MIN_SHOT_POWER = 0.03;
const CUE_TRAVEL = 0.6;

export function PowerBar({ power, disabled, onChange, onRelease }: PowerBarProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [trackHeight, setTrackHeight] = useState(1);
  const startY = useRef(0);

  const powerAt = (event: GestureResponderEvent) =>
    Math.min(1, Math.max(0, (event.nativeEvent.pageY - startY.current) / trackHeight));

  return (
    <View style={styles.container}>
      <AppText variant="caption" style={styles.caption}>
        {t('game.power')}
      </AppText>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel={t('game.power')}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(power * 100) }}
        onLayout={(event: LayoutChangeEvent) => setTrackHeight(event.nativeEvent.layout.height)}
        onStartShouldSetResponder={() => !disabled}
        onResponderGrant={(event) => {
          startY.current = event.nativeEvent.pageY;
          onChange(0);
        }}
        onResponderMove={(event) => onChange(powerAt(event))}
        onResponderRelease={() => (power >= MIN_SHOT_POWER ? onRelease() : onChange(0))}
        style={[
          styles.track,
          { backgroundColor: theme.surface, borderColor: theme.border },
          disabled && styles.disabled,
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              height: `${power * 100}%`,
              backgroundColor: theme.accent,
              boxShadow: `0 0 10px ${theme.glow}`,
            },
          ]}
        />
        <View
          pointerEvents="none"
          style={[styles.cue, { transform: [{ translateY: power * trackHeight * CUE_TRAVEL }] }]}
        >
          <View style={styles.cueTip} />
          <View style={styles.cueShaft} />
          <View style={styles.cueButt} />
        </View>
      </View>
      <AppText variant="caption" style={styles.caption}>
        {t('common.percent', { value: Math.round(power * 100) })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', gap: 2 },
  caption: { fontSize: 11, lineHeight: 14 },
  track: { flex: 1, width: 34, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  fill: { width: '100%', borderRadius: 12 },
  cue: {
    position: 'absolute',
    top: 6,
    bottom: 0,
    left: '50%',
    width: 8,
    marginLeft: -4,
    alignItems: 'center',
  },
  cueTip: {
    width: 6,
    height: 5,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: '#3a6fb0',
  },
  cueShaft: { width: 6, flex: 3, backgroundColor: '#e3c79a' },
  cueButt: {
    width: 8,
    flex: 2,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: '#5a3118',
  },
  disabled: { opacity: 0.4 },
});
