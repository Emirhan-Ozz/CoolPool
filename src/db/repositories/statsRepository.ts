import type { Database } from '../database';
import type { Player } from './playerRepository';

export type LeaderboardEntry = Player & {
  matches: number;
  wins: number;
  winRate: number;
  ballsPotted: number;
  averageFouls: number;
};

export type PlayerTotals = {
  matches: number;
  wins: number;
  winRate: number;
  ballsPotted: number;
  averageFouls: number;
  potsPerShot: number;
  bestRun: number;
  totalDurationSec: number;
};

export type WinStreaks = { current: number; longest: number };

const PLAYER_RESULTS_CTE = `
  WITH results AS (
    SELECT winner_id = ?1 AS won, ROW_NUMBER() OVER (ORDER BY ended_at, id) AS seq
    FROM matches
    WHERE ?1 IN (player1_id, player2_id)
  )
`;

export function createStatsRepository(db: Database) {
  return {
    getLeaderboard() {
      return db.getAllAsync<LeaderboardEntry>(`
        SELECT
          p.id,
          p.name,
          p.avatar_key AS avatarKey,
          p.color,
          COUNT(m.id) AS matches,
          COALESCE(SUM(m.winner_id = p.id), 0) AS wins,
          COALESCE(ROUND(100.0 * SUM(m.winner_id = p.id) / COUNT(m.id)), 0) AS winRate,
          COALESCE(SUM(s.balls_potted), 0) AS ballsPotted,
          COALESCE(ROUND(AVG(s.fouls), 1), 0) AS averageFouls
        FROM players p
        LEFT JOIN match_player_stats s ON s.player_id = p.id
        LEFT JOIN matches m ON m.id = s.match_id
        WHERE p.deleted_at IS NULL
        GROUP BY p.id
        ORDER BY wins DESC, winRate DESC, ballsPotted DESC, p.name
      `);
    },

    async getPlayerTotals(playerId: number) {
      const totals = await db.getFirstAsync<PlayerTotals>(
        `SELECT
           COUNT(*) AS matches,
           COALESCE(SUM(m.winner_id = s.player_id), 0) AS wins,
           COALESCE(ROUND(100.0 * SUM(m.winner_id = s.player_id) / COUNT(*)), 0) AS winRate,
           COALESCE(SUM(s.balls_potted), 0) AS ballsPotted,
           COALESCE(ROUND(AVG(s.fouls), 1), 0) AS averageFouls,
           COALESCE(ROUND(1.0 * SUM(s.balls_potted) / NULLIF(SUM(s.shots), 0), 2), 0) AS potsPerShot,
           COALESCE(MAX(s.longest_run), 0) AS bestRun,
           COALESCE(SUM(m.duration_sec), 0) AS totalDurationSec
         FROM match_player_stats s
         JOIN matches m ON m.id = s.match_id
         WHERE s.player_id = ?`,
        [playerId],
      );
      return totals!;
    },

    async getWinStreaks(playerId: number) {
      const streaks = await db.getFirstAsync<WinStreaks>(
        `${PLAYER_RESULTS_CTE},
         numbered_wins AS (
           SELECT seq - ROW_NUMBER() OVER (ORDER BY seq) AS streak_id FROM results WHERE won
         ),
         streaks AS (
           SELECT COUNT(*) AS length FROM numbered_wins GROUP BY streak_id
         )
         SELECT
           (SELECT COUNT(*) FROM results
            WHERE seq > COALESCE((SELECT MAX(seq) FROM results WHERE NOT won), 0)) AS current,
           COALESCE((SELECT MAX(length) FROM streaks), 0) AS longest`,
        [playerId],
      );
      return streaks!;
    },
  };
}
