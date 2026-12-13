import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { MAX_LEVEL, MIN_LEVEL } from '@/ai/cpuPlayer';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import type { CpuLeaderboardEntry } from '@/db/repositories/cpuMatchRepository';
import type { LeaderboardEntry } from '@/db/repositories/statsRepository';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { formatDuration } from '@/format/format';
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

type Board = 'twoPlayers' | 'cpu';

const LEVELS = Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, index) => MIN_LEVEL + index);

function Chip({
  label,
  selected,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.accent : theme.surface,
          borderColor: selected ? theme.accent : theme.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <AppText variant="label" color={selected ? theme.onAccent : theme.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

function CpuLeaderboardRow({ entry, rank }: { entry: CpuLeaderboardEntry; rank: number }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const time = formatDuration(entry.bestTimeSec);
  const details = t('leaderboard.cpu.details', {
    balls: entry.ballsLeft,
    wins: entry.wins,
    matches: entry.matches,
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${rank}. ${entry.name}, ${t('leaderboard.cpu.bestTime')} ${time}, ${details}`}
      onPress={() => router.push(`/profile/${entry.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: rank === 1 ? theme.accent : theme.border,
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
          {details}
        </AppText>
      </View>
      <View style={styles.rate}>
        <AppText variant="title">{time}</AppText>
        <AppText variant="caption">{t('leaderboard.cpu.bestTime')}</AppText>
      </View>
    </Pressable>
  );
}

function TwoPlayerBoard() {
  const { t } = useTranslation();
  const { stats } = useRepositories();
  const entries = useFocusedQuery(stats.getLeaderboard);

  return (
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
  );
}

function CpuBoard() {
  const { t } = useTranslation();
  const { cpuMatches } = useRepositories();
  const [level, setLevel] = useState(MIN_LEVEL);
  const entries = useFocusedQuery(
    useCallback(() => cpuMatches.getLeaderboard(level), [cpuMatches, level]),
  );

  return (
    <View style={styles.board}>
      <View style={styles.levels}>
        {LEVELS.map((option) => (
          <Chip
            key={option}
            label={String(option)}
            accessibilityLabel={t('cpu.levelOption', { level: option })}
            selected={option === level}
            onPress={() => setLevel(option)}
          />
        ))}
      </View>
      <FlatList
        data={entries}
        keyExtractor={(entry) => String(entry.id)}
        renderItem={({ item, index }) => <CpuLeaderboardRow entry={item} rank={index + 1} />}
        ListEmptyComponent={
          entries && (
            <EmptyState
              icon="robot-happy"
              title={t('leaderboard.cpu.empty.title')}
              description={t('leaderboard.cpu.empty.description', { level })}
            />
          )
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const [board, setBoard] = useState<Board>('twoPlayers');

  return (
    <Screen title={t('leaderboard.title')}>
      <View style={styles.tabs}>
        <Chip
          label={t('leaderboard.tab.twoPlayers')}
          selected={board === 'twoPlayers'}
          onPress={() => setBoard('twoPlayers')}
        />
        <Chip
          label={t('leaderboard.tab.cpu')}
          selected={board === 'cpu'}
          onPress={() => setBoard('cpu')}
        />
      </View>
      {board === 'twoPlayers' ? <TwoPlayerBoard /> : <CpuBoard />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16, gap: 12 },
  tabs: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: 4 },
  board: { flex: 1 },
  levels: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  chip: {
    minHeight: 36,
    minWidth: 40,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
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
