import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AchievementBadge } from '@/achievements/AchievementBadge';
import { achievementText } from '@/achievements/achievementText';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { StatTile } from '@/components/StatTile';
import { useRepositories } from '@/db/DatabaseProvider';
import type { PlayerAchievement } from '@/db/repositories/achievementRepository';
import type { MatchSummary } from '@/db/repositories/matchRepository';
import type { Player } from '@/db/repositories/playerRepository';
import type { PlayerTotals, WinStreaks } from '@/db/repositories/statsRepository';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { formatDate, formatDuration } from '@/format/format';
import { useTranslation } from '@/i18n/useTranslation';
import { MatchSummaryRow } from '@/match/MatchSummaryRow';
import { useTheme } from '@/theme/useTheme';

type Profile = {
  player: Player;
  totals: PlayerTotals;
  streaks: WinStreaks;
  achievements: PlayerAchievement[];
  recent: MatchSummary[];
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.section}>
      <AppText variant="heading">{title}</AppText>
      {children}
    </Card>
  );
}

function AchievementRow({ achievement }: { achievement: PlayerAchievement }) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const { title, description } = achievementText(achievement, language);
  const unlocked = achievement.unlockedAt !== null;

  return (
    <View
      accessible
      accessibilityLabel={`${title}, ${description}, ${unlocked ? t('profile.unlocked') : t('profile.locked')}`}
      style={styles.achievement}
    >
      <AchievementBadge iconKey={achievement.iconKey} unlocked={unlocked} size={44} />
      <View style={styles.achievementText}>
        <AppText variant="label" color={unlocked ? theme.text : theme.muted}>
          {title}
        </AppText>
        <AppText variant="caption">{description}</AppText>
        {achievement.unlockedAt !== null && (
          <AppText variant="caption" color={theme.accent}>
            {formatDate(achievement.unlockedAt, language)}
          </AppText>
        )}
      </View>
    </View>
  );
}

function ProfileView({ player, totals, streaks, achievements, recent }: Profile) {
  const theme = useTheme();
  const { t } = useTranslation();
  const unlockedCount = achievements.filter(({ unlockedAt }) => unlockedAt !== null).length;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card style={styles.header}>
        <Avatar avatarKey={player.avatarKey} color={player.color} size={72} />
        <View style={styles.headerText}>
          <AppText variant="title" numberOfLines={1}>
            {player.name}
          </AppText>
          <AppText variant="caption">
            {t('leaderboard.record', { wins: totals.wins, matches: totals.matches })}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('players.edit', { name: player.name })}
          onPress={() => router.push(`/players/${player.id}`)}
          style={({ pressed }) => [
            styles.edit,
            { borderColor: theme.border },
            pressed && { backgroundColor: theme.surfaceRaised },
          ]}
        >
          <Icon name="pencil" size={20} color={theme.text} />
        </Pressable>
      </Card>

      <Section title={t('profile.stats')}>
        <View style={styles.tiles}>
          <StatTile icon="billiards" label={t('profile.matches')} value={totals.matches} />
          <StatTile icon="trophy" label={t('profile.wins')} value={totals.wins} />
          <StatTile
            icon="percent"
            label={t('leaderboard.winRate')}
            value={t('common.percent', { value: totals.winRate })}
          />
          <StatTile icon="circle-slice-8" label={t('summary.potted')} value={totals.ballsPotted} />
          <StatTile icon="target" label={t('profile.potsPerShot')} value={totals.potsPerShot} />
          <StatTile icon="alert" label={t('profile.averageFouls')} value={totals.averageFouls} />
          <StatTile icon="chart-line" label={t('summary.bestRun')} value={totals.bestRun} />
          <StatTile icon="fire" label={t('profile.currentStreak')} value={streaks.current} />
          <StatTile icon="medal" label={t('profile.longestStreak')} value={streaks.longest} />
          <StatTile
            icon="timer-outline"
            label={t('profile.timePlayed')}
            value={formatDuration(totals.totalDurationSec)}
          />
        </View>
      </Section>

      <Section
        title={t('profile.achievements', { count: unlockedCount, total: achievements.length })}
      >
        {achievements.map((achievement) => (
          <AchievementRow key={achievement.key} achievement={achievement} />
        ))}
      </Section>

      <Section title={t('profile.recent')}>
        {recent.length === 0 ? (
          <AppText color={theme.muted}>{t('history.empty.description')}</AppText>
        ) : (
          recent.map((match) => <MatchSummaryRow key={match.id} match={match} />)
        )}
      </Section>
    </ScrollView>
  );
}

export default function ProfileScreen() {
  const { t } = useTranslation();
  const repositories = useRepositories();
  const playerId = Number(useLocalSearchParams<{ id: string }>().id);

  const profile = useFocusedQuery(
    useCallback(async (): Promise<Profile | null> => {
      if (!Number.isInteger(playerId)) return null;
      const { players, stats, achievements, matches } = repositories;
      const [player, totals, streaks, unlocked, recent] = await Promise.all([
        players.getById(playerId),
        stats.getPlayerTotals(playerId),
        stats.getWinStreaks(playerId),
        achievements.listForPlayer(playerId),
        matches.listForPlayer(playerId),
      ]);
      return player ? { player, totals, streaks, achievements: unlocked, recent } : null;
    }, [repositories, playerId]),
  );

  return (
    <Screen title={t('profile.title')}>
      {profile === null && (
        <EmptyState
          icon="account-question-outline"
          title={t('profile.missing.title')}
          description={t('profile.missing.description')}
        />
      )}
      {profile && <ProfileView {...profile} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerText: { flex: 1 },
  edit: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { gap: 12 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  achievementText: { flex: 1 },
});
