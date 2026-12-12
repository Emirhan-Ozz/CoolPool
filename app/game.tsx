import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Icon, type IconName } from '@/components/Icon';
import { PowerBar } from '@/game/PowerBar';
import { SpinPicker } from '@/game/SpinPicker';
import { useLandscape } from '@/game/useLandscape';
import { useTableSimulation } from '@/game/useTableSimulation';
import { useTranslation } from '@/i18n/useTranslation';
import { CUE_BALL } from '@/physics/ball';
import { predictShot } from '@/physics/prediction';
import type { TipOffset } from '@/physics/strike';
import { length, subtract, vec, type Vec2 } from '@/physics/vector';
import { PoolTable } from '@/render/PoolTable';
import { createTableLayout } from '@/render/tableLayout';
import { useSettings } from '@/settings/SettingsProvider';
import { useTheme } from '@/theme/useTheme';

const NO_SPIN: TipOffset = { side: 0, vertical: 0 };

function SideButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.sideButton,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Icon name={icon} color={theme.text} />
    </Pressable>
  );
}

export default function GameScreen() {
  useLandscape();
  const theme = useTheme();
  const { t } = useTranslation();
  const { aimAssist } = useSettings().settings;
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [aim, setAim] = useState<Vec2>(vec(1, 0));
  const [power, setPower] = useState(0);
  const [tipOffset, setTipOffset] = useState(NO_SPIN);

  const { balls, frames, isMoving, shoot, respawnCueBall, rerack } = useTableSimulation();
  const layout = useMemo(() => createTableLayout(area.width, area.height), [area]);
  const cueBall = balls.find((ball) => ball.number === CUE_BALL && !ball.pocketed);
  const canAim = !isMoving && cueBall !== undefined;
  const prediction = useMemo(() => (canAim ? predictShot(balls, aim) : null), [canAim, balls, aim]);

  const aimAt = (event: GestureResponderEvent) => {
    if (!cueBall) return;
    const point = layout.toTable(vec(event.nativeEvent.locationX, event.nativeEvent.locationY));
    const direction = subtract(point, cueBall.position);
    if (length(direction) > 0.01) setAim(direction);
  };

  const takeShot = () => {
    shoot({ direction: aim, power, tipOffset }, (events) => {
      if (events.some((event) => event.type === 'pocketed' && event.ball === CUE_BALL)) {
        respawnCueBall();
      }
    });
    setPower(0);
    setTipOffset(NO_SPIN);
  };

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <StatusBar hidden />
      <View style={styles.sidePanel}>
        <SideButton icon="arrow-left" label={t('common.back')} onPress={() => router.back()} />
        <SpinPicker value={tipOffset} onChange={setTipOffset} />
        <SideButton icon="restart" label={t('game.rerack')} onPress={rerack} />
      </View>

      <View style={styles.tableArea}>
        <View
          style={styles.tableFrame}
          onLayout={({ nativeEvent }) =>
            setArea({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })
          }
        >
          {area.width > 0 && (
            <View
              accessibilityHint={t('game.aimHint')}
              onStartShouldSetResponder={() => canAim}
              onResponderGrant={aimAt}
              onResponderMove={aimAt}
            >
              <PoolTable
                layout={layout}
                colors={theme.table}
                balls={balls}
                frames={frames}
                aim={canAim ? aim : null}
                power={power}
                prediction={prediction}
                showPaths={aimAssist}
              />
            </View>
          )}
        </View>
        <AppText variant="caption" style={styles.hint}>
          {t('game.aimHint')}
        </AppText>
      </View>

      <View style={styles.powerPanel}>
        <PowerBar power={power} disabled={!canAim} onChange={setPower} onRelease={takeShot} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row' },
  sidePanel: {
    width: 112,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  sideButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableArea: { flex: 1, paddingTop: 8, paddingBottom: 18 },
  tableFrame: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { textAlign: 'center', paddingVertical: 4 },
  powerPanel: { width: 96 },
});
