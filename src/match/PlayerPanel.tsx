import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import type { Player } from '@/db/repositories/playerRepository';
import { useTranslation } from '@/i18n/useTranslation';
import { EIGHT_BALL } from '@/physics/ball';
import { GROUP_BALLS, MiniBall } from '@/render/MiniBall';
import type { BallGroup } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

type PlayerPanelProps = {
  player: Player;
  group: BallGroup | null;
  ballsOnTable: number[];
  active: boolean;
  onEight: boolean;
};

function PlayerPanelView({ player, group, ballsOnTable, active, onEight }: PlayerPanelProps) {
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
        <Avatar avatarKey={player.avatarKey} color={player.color} size={22} />
        <AppText
          variant="label"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={styles.name}
        >
          {player.name}
        </AppText>
      </View>
      <AppText
        variant="caption"
        numberOfLines={1}
        color={active ? theme.text : theme.muted}
        style={styles.group}
      >
        {groupLabel}
      </AppText>
      {group && (
        <View style={styles.balls}>
          {onEight ? (
            <MiniBall number={EIGHT_BALL} potted={false} size={BALL_SIZE} />
          ) : (
            GROUP_BALLS[group].map((number) => (
              <MiniBall
                key={number}
                number={number}
                potted={!ballsOnTable.includes(number)}
                size={BALL_SIZE}
              />
            ))
          )}
        </View>
      )}
    </View>
  );
}

export const PlayerPanel = memo(PlayerPanelView);

const BALL_SIZE = 9;

const styles = StyleSheet.create({
  panel: { width: '100%', borderWidth: 1.5, borderRadius: 10, padding: 5, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { flex: 1, fontSize: 13, lineHeight: 17 },
  group: { fontSize: 11, lineHeight: 14 },
  balls: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
});
