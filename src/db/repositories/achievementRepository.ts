import type { Database } from '../database';
import type { AchievementKey } from '../seedAchievements';

export type AchievementInfo = {
  key: AchievementKey;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  iconKey: string;
};

export type MatchAchievement = AchievementInfo & { playerId: number };

export type PlayerAchievement = AchievementInfo & { unlockedAt: number | null };

const ACHIEVEMENT_COLUMNS = `
  a.key,
  a.title_tr AS titleTr,
  a.title_en AS titleEn,
  a.desc_tr AS descTr,
  a.desc_en AS descEn,
  a.icon_key AS iconKey
`;

export function createAchievementRepository(db: Database) {
  return {
    listForPlayer(playerId: number) {
      return db.getAllAsync<PlayerAchievement>(
        `SELECT ${ACHIEVEMENT_COLUMNS}, pa.unlocked_at AS unlockedAt
         FROM achievements a
         LEFT JOIN player_achievements pa ON pa.achievement_id = a.id AND pa.player_id = ?
         ORDER BY a.sort_order`,
        [playerId],
      );
    },

    listForMatch(matchId: number) {
      return db.getAllAsync<MatchAchievement>(
        `SELECT ${ACHIEVEMENT_COLUMNS}, pa.player_id AS playerId
         FROM player_achievements pa
         JOIN achievements a ON a.id = pa.achievement_id
         WHERE pa.match_id = ?
         ORDER BY pa.player_id, a.sort_order`,
        [matchId],
      );
    },

    async unlock(playerId: number, key: AchievementKey, matchId: number) {
      const result = await db.runAsync(
        `INSERT OR IGNORE INTO player_achievements (player_id, achievement_id, match_id, unlocked_at)
         SELECT ?, id, ?, ? FROM achievements WHERE key = ?`,
        [playerId, matchId, Date.now(), key],
      );
      return result.changes > 0;
    },
  };
}
