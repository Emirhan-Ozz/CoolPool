import { Modal, ScrollView, StyleSheet, View } from 'react-native';

import { AchievementBadge } from '@/achievements/AchievementBadge';
import { achievementText } from '@/achievements/achievementText';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import type { MatchAchievement } from '@/db/repositories/achievementRepository';
import { useTranslation } from '@/i18n/useTranslation';
import { opponentOf, type MatchState } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

import type { MatchPlayers } from './finishedMatch';
import { MatchStatsTable } from './MatchStatsTable';

type MatchOverDialogProps = {
  players: MatchPlayers;
  state: MatchState;
  unlocked: MatchAchievement[];
  saveFailed: boolean;
  onRematch: () => void;
  onExit: () => void;
};

export function MatchOverDialog({
  players,
  state,
  unlocked,
  saveFailed,
  onRematch,
  onExit,
}: MatchOverDialogProps) {
  const theme = useTheme();
  const { t, language } = useTranslation();
  const { winner, winReason } = state;

  return (
    <Modal
      visible={winner !== null}
      transparent
      animationType="fade"
      supportedOrientations={['landscape']}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onExit}
    >
      {winner !== null && (
        <View style={styles.backdrop}>
          <Card style={[styles.dialog, { boxShadow: `0 0 24px ${theme.glow}` }]}>
            <View style={styles.result}>
              <Icon name="trophy" size={44} color={theme.accent} />
              <AppText variant="title" accessibilityRole="header" style={styles.centered}>
                {t('game.winner', { name: players[winner].name })}
              </AppText>
              {winReason && (
                <AppText variant="caption" style={styles.centered}>
                  {t(`game.reason.${winReason}` as const, {
                    name: players[opponentOf(winner)].name,
                  })}
                </AppText>
              )}
              {saveFailed && (
                <AppText variant="caption" color={theme.warning} style={styles.centered}>
                  {t('game.saveFailed')}
                </AppText>
              )}
              <View style={styles.actions}>
                <Button label={t('game.rematch')} icon="restart" onPress={onRematch} />
                <Button label={t('game.menu')} icon="home" variant="secondary" onPress={onExit} />
              </View>
            </View>

            <View style={styles.details}>
              <MatchStatsTable
                names={[players[0].name, players[1].name]}
                stats={state.stats}
                highlight={winner}
              />
              {unlocked.length > 0 && (
                <View style={styles.unlocked}>
                  <AppText variant="label">{t('summary.unlocked')}</AppText>
                  <ScrollView style={styles.badgeList} contentContainerStyle={styles.badgeGrid}>
                    {unlocked.map((achievement) => (
                      <View
                        key={`${achievement.playerId}-${achievement.key}`}
                        style={styles.badgeRow}
                      >
                        <AchievementBadge iconKey={achievement.iconKey} size={24} />
                        <AppText variant="caption" numberOfLines={1} style={styles.badgeText}>
                          <AppText variant="caption" color={theme.text}>
                            {achievementText(achievement, language).title}
                          </AppText>
                          {' · '}
                          {players.find(({ id }) => id === achievement.playerId)?.name}
                        </AppText>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>
          </Card>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  dialog: { width: 700, maxWidth: '100%', flexDirection: 'row', gap: 24, padding: 20 },
  result: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  centered: { textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: 10, marginTop: 6 },
  details: { flex: 1.2, gap: 12, justifyContent: 'center' },
  unlocked: { gap: 6 },
  badgeList: { maxHeight: 132 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  badgeRow: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 6 },
  badgeText: { flex: 1 },
});
