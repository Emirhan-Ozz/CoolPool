import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import type { LeaderboardEntry } from '@/db/repositories/statsRepository';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

function LeaderboardRow({ entry, rank }: { entry: LeaderboardEntry; rank: number }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const rate = t('common.percent', { value: entry.winRate });
  const record = t('leaderboard.record', { wins: entry.wins, matches: entry.matches });
  const details = t('leaderboard.details', {
    potted: entry.ballsPotted,
    fouls: entry.averageFouls,
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${rank}. ${entry.name}, ${record}, ${rate}, ${details}`}
      onPress={() => router.push(`/profile/${entry.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: rank === 1 && entry.wins > 0 ? theme.accent : theme.border,
        },
      ]}
    >
      <AppText
        variant="heading"
        color={rank === 1 ? theme.accent : theme.muted}
        style={styles.rank}
      >
        {rank}
      </AppText>
      <Avatar avatarKey={entry.avatarKey} color={entry.color} size={44} />
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={1}>
          {entry.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {record}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {details}
        </AppText>
      </View>
      <View style={styles.rate}>
        <AppText variant="title">{rate}</AppText>
        <AppText variant="caption">{t('leaderboard.winRate')}</AppText>
      </View>
    </Pressable>
  );
}

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const { stats } = useRepositories();
  const entries = useFocusedQuery(stats.getLeaderboard);

  return (
    <Screen title={t('leaderboard.title')}>
      <FlatList
        data={entries}
        keyExtractor={(entry) => String(entry.id)}
        renderItem={({ item, index }) => <LeaderboardRow entry={item} rank={index + 1} />}
        ListEmptyComponent={
          entries && (
            <EmptyState
              icon="podium"
              title={t('leaderboard.empty.title')}
              description={t('leaderboard.empty.description')}
            />
          )
        }
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 16,
  },
  rank: { width: 24, textAlign: 'center' },
  text: { flex: 1 },
  rate: { alignItems: 'flex-end' },
});
