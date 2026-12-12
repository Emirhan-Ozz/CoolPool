import { earnedAchievements, type MatchHighlights } from '@/achievements/achievementRules';
import type { Repositories } from '@/db/repositories';
import type { FinishedMatch } from '@/db/repositories/matchRepository';
import type { AchievementKey } from '@/db/seedAchievements';

export type UnlockedAchievement = { playerId: number; key: AchievementKey };

export async function saveMatchResult(
  { matches, stats, achievements }: Repositories,
  match: FinishedMatch,
  highlights: MatchHighlights,
) {
  const matchId = await matches.save(match);

  const history = await Promise.all(
    match.playerStats.map(async ({ playerId }) => {
      const [totals, streaks] = await Promise.all([
        stats.getPlayerTotals(playerId),
        stats.getWinStreaks(playerId),
      ]);
      return { matches: totals.matches, currentStreak: streaks.current };
    }),
  );

  const earned = earnedAchievements(match, highlights, [history[0], history[1]]);
  const unlocked: UnlockedAchievement[] = [];

  for (const [index, keys] of earned.entries()) {
    const { playerId } = match.playerStats[index];
    for (const key of keys) {
      if (await achievements.unlock(playerId, key, matchId)) unlocked.push({ playerId, key });
    }
  }

  return { matchId, unlocked };
}
