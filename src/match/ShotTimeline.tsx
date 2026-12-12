import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import type { MatchShot } from '@/db/repositories/matchRepository';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

type Side = { id: number; name: string; color: string };

type ShotTimelineProps = { shots: MatchShot[]; players: readonly [Side, Side] };

export function ShotTimeline({ shots, players }: ShotTimelineProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const playerOf = (id: number) => players.find((player) => player.id === id) ?? players[0];

  return (
    <View style={styles.container}>
      <View style={styles.legend}>
        {players.map((player) => (
          <View key={player.id} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: player.color }]} />
            <AppText variant="caption">{player.name}</AppText>
          </View>
        ))}
        <View style={styles.legendItem}>
          <Icon name="alert" size={14} color={theme.warning} />
          <AppText variant="caption">{t('detail.foul')}</AppText>
        </View>
      </View>
      <View style={styles.chips}>
        {shots.map((shot, index) => {
          const player = playerOf(shot.playerId);
          const label = shot.foulType
            ? t('detail.shotFoul', { number: index + 1, name: player.name })
            : t('detail.shotPotted', {
                number: index + 1,
                name: player.name,
                count: shot.pottedCount,
              });
          return (
            <View
              key={index}
              accessible
              accessibilityLabel={label}
              style={[
                styles.chip,
                {
                  borderColor: player.color,
                  backgroundColor:
                    shot.pottedCount > 0 && !shot.foulType ? player.color : theme.surfaceRaised,
                },
              ]}
            >
              {shot.foulType ? (
                <Icon name="alert" size={14} color={theme.warning} />
              ) : (
                shot.pottedCount > 0 && (
                  <AppText variant="caption" color={theme.background} style={styles.count}>
                    {shot.pottedCount}
                  </AppText>
                )
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { fontWeight: '800' },
});
