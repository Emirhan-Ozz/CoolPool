import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import type { MatchSummary } from '@/db/repositories/matchRepository';
import { formatDateTime, formatDuration } from '@/format/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

export function matchSides(match: MatchSummary) {
  const first = {
    id: match.player1Id,
    name: match.player1Name,
    avatarKey: match.player1Avatar,
    color: match.player1Color,
  };
  const second = {
    id: match.player2Id,
    name: match.player2Name,
    avatarKey: match.player2Avatar,
    color: match.player2Color,
  };
  return match.winnerId === first.id
    ? { players: [first, second] as const, winner: first, loser: second }
    : { players: [first, second] as const, winner: second, loser: first };
}

export function MatchSummaryRow({ match }: { match: MatchSummary }) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const { winner, loser } = matchSides(match);
  const title = t('history.beat', { winner: winner.name, loser: loser.name });
  const details = `${formatDateTime(match.endedAt, language)} · ${formatDuration(match.durationSec)}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${details}`}
      onPress={() => router.push(`/history/${match.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View>
        <Avatar avatarKey={winner.avatarKey} color={winner.color} size={44} />
        <View style={[styles.trophy, { backgroundColor: theme.accent }]}>
          <Icon name="trophy" size={12} color={theme.background} />
        </View>
      </View>
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {details}
        </AppText>
      </View>
      <Icon name="chevron-right" size={22} color={theme.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderWidth: 1,
    borderRadius: 16,
  },
  trophy: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
});
