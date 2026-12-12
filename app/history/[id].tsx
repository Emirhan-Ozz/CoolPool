import { useLocalSearchParams } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AchievementBadge } from '@/achievements/AchievementBadge';
import { achievementText } from '@/achievements/achievementText';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import type { MatchAchievement } from '@/db/repositories/achievementRepository';
import type { MatchPlayerStats, MatchShot, MatchSummary } from '@/db/repositories/matchRepository';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { formatDateTime, formatDuration } from '@/format/format';
import { useTranslation } from '@/i18n/useTranslation';
import { matchSides } from '@/match/MatchSummaryRow';
import { MatchStatsTable } from '@/match/MatchStatsTable';
import { ShotTimeline } from '@/match/ShotTimeline';
import { useTheme } from '@/theme/useTheme';

type MatchDetail = {
  match: MatchSummary;
  stats: MatchPlayerStats[];
  shots: MatchShot[];
  achievements: MatchAchievement[];
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.section}>
      <AppText variant="heading">{title}</AppText>
      {children}
    </Card>
  );
}

type Side = ReturnType<typeof matchSides>['winner'];

function PlayerSide({ player, isWinner }: { player: Side; isWinner: boolean }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.side}>
      <Avatar avatarKey={player.avatarKey} color={player.color} size={64} />
      <AppText variant="label" numberOfLines={1}>
        {player.name}
      </AppText>
      {isWinner && (
        <View style={styles.winnerTag}>
          <Icon name="trophy" size={16} color={theme.accent} />
          <AppText variant="caption" color={theme.accent}>
            {t('detail.winner')}
          </AppText>
        </View>
      )}
    </View>
  );
}

function MatchDetailView({ match, stats, shots, achievements }: MatchDetail) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const { players, winner, loser } = matchSides(match);
  const nameOf = (id: number) => players.find((player) => player.id === id)?.name ?? '';

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card style={styles.header}>
        <View style={styles.versus}>
          <PlayerSide player={players[0]} isWinner={players[0].id === winner.id} />
          <AppText variant="title" color={theme.muted} style={styles.vs}>
            {t('detail.vs')}
          </AppText>
          <PlayerSide player={players[1]} isWinner={players[1].id === winner.id} />
        </View>
        <AppText color={theme.muted} style={styles.centered}>
          {t(`game.reason.${match.winReason}` as const, { name: loser.name })}
        </AppText>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Icon name="calendar" size={16} color={theme.muted} />
            <AppText variant="caption">{formatDateTime(match.endedAt, language)}</AppText>
          </View>
          <View style={styles.metaItem}>
            <Icon name="timer-outline" size={16} color={theme.muted} />
            <AppText variant="caption">{formatDuration(match.durationSec)}</AppText>
          </View>
        </View>
      </Card>

      {stats.length === 2 && (
        <Section title={t('detail.stats')}>
          <MatchStatsTable
            names={[players[0].name, players[1].name]}
            stats={[stats[0], stats[1]]}
            highlight={players[0].id === winner.id ? 0 : 1}
          />
        </Section>
      )}

      {achievements.length > 0 && (
        <Section title={t('summary.unlocked')}>
          {achievements.map((achievement) => (
            <View key={`${achievement.playerId}-${achievement.key}`} style={styles.achievement}>
              <AchievementBadge iconKey={achievement.iconKey} />
              <View style={styles.achievementText}>
                <AppText variant="label">{achievementText(achievement, language).title}</AppText>
                <AppText variant="caption">{nameOf(achievement.playerId)}</AppText>
              </View>
            </View>
          ))}
        </Section>
      )}

      {shots.length > 0 && (
        <Section title={t('detail.shots', { count: shots.length })}>
          <ShotTimeline shots={shots} players={players} />
        </Section>
      )}
    </ScrollView>
  );
}

export default function MatchDetailScreen() {
  const { t } = useTranslation();
  const repositories = useRepositories();
  const matchId = Number(useLocalSearchParams<{ id: string }>().id);

  const detail = useFocusedQuery(
    useCallback(async (): Promise<MatchDetail | null> => {
      if (!Number.isInteger(matchId)) return null;
      const { matches, achievements } = repositories;
      const [match, stats, shots, unlocked] = await Promise.all([
        matches.getById(matchId),
        matches.getPlayerStats(matchId),
        matches.getShots(matchId),
        achievements.listForMatch(matchId),
      ]);
      return match ? { match, stats, shots, achievements: unlocked } : null;
    }, [repositories, matchId]),
  );

  return (
    <Screen title={t('detail.title')}>
      {detail === null && (
        <EmptyState
          icon="file-question-outline"
          title={t('detail.missing.title')}
          description={t('detail.missing.description')}
        />
      )}
      {detail && <MatchDetailView {...detail} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  header: { gap: 12 },
  versus: { flexDirection: 'row', alignItems: 'flex-start' },
  side: { flex: 1, alignItems: 'center', gap: 6 },
  vs: { alignSelf: 'center', paddingHorizontal: 8 },
  winnerTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  centered: { textAlign: 'center' },
  meta: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  section: { gap: 12 },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  achievementText: { flex: 1 },
});
