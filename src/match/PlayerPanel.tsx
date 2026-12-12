import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import type { Player } from '@/db/repositories/playerRepository';
import { useTranslation } from '@/i18n/useTranslation';
import { EIGHT_BALL } from '@/physics/ball';
import { STRIPE_BASE_COLOR, ballColor, isStripe } from '@/render/ballColors';
import type { BallGroup } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

const GROUP_BALLS: Record<BallGroup, number[]> = {
  solid: [1, 2, 3, 4, 5, 6, 7],
  stripe: [9, 10, 11, 12, 13, 14, 15],
};

function MiniBall({ number, potted }: { number: number; potted: boolean }) {
  const color = ballColor(number);
  const stripe = isStripe(number);

  return (
    <View
      style={[
        styles.miniBall,
        stripe
          ? { backgroundColor: STRIPE_BASE_COLOR, borderColor: color, borderWidth: 3 }
          : { backgroundColor: color },
        potted && styles.potted,
      ]}
    />
  );
}

type PlayerPanelProps = {
  player: Player;
  group: BallGroup | null;
  ballsOnTable: number[];
  active: boolean;
  onEight: boolean;
};

export function PlayerPanel({ player, group, ballsOnTable, active, onEight }: PlayerPanelProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const groupLabel = onEight
    ? t('game.onEight')
    : t(group ? (`game.group.${group}` as const) : 'game.group.open');

  return (
    <View
      accessibilityLabel={`${player.name}, ${groupLabel}`}
      accessibilityState={{ selected: active }}
      style={[
        styles.panel,
        { backgroundColor: theme.surface, borderColor: active ? theme.accent : theme.border },
        active && { boxShadow: `0 0 14px ${theme.glow}` },
      ]}
    >
      <View style={styles.header}>
        <Avatar avatarKey={player.avatarKey} color={player.color} size={32} />
        <AppText variant="label" numberOfLines={1} style={styles.name}>
          {player.name}
        </AppText>
      </View>
      <AppText variant="caption" color={active ? theme.text : theme.muted}>
        {groupLabel}
      </AppText>
      {group && (
        <View style={styles.balls}>
          {onEight ? (
            <MiniBall number={EIGHT_BALL} potted={false} />
          ) : (
            GROUP_BALLS[group].map((number) => (
              <MiniBall key={number} number={number} potted={!ballsOnTable.includes(number)} />
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: '100%', borderWidth: 2, borderRadius: 14, padding: 8, gap: 4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flex: 1 },
  balls: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  miniBall: { width: 13, height: 13, borderRadius: 7 },
  potted: { opacity: 0.18 },
});
