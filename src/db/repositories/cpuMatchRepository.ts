import type { WinReason } from '@/rules/eightBall';

import type { Database } from '../database';
import type { Player } from './playerRepository';

export type CpuMatch = {
  playerId: number;
  level: number;
  playerWon: boolean;
  winReason: WinReason;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  cpuBallsLeft: number;
  ballsPotted: number;
  fouls: number;
  shots: number;
};

export type CpuLeaderboardEntry = Player & {
  bestTimeSec: number;
  ballsLeft: number;
  wins: number;
  matches: number;
};

export function createCpuMatchRepository(db: Database) {
  return {
    async save(match: CpuMatch) {
      const result = await db.runAsync(
        `INSERT INTO cpu_matches
           (player_id, level, player_won, win_reason, started_at, ended_at, duration_sec,
            cpu_balls_left, balls_potted, fouls, shots)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          match.playerId,
          match.level,
          match.playerWon ? 1 : 0,
          match.winReason,
          match.startedAt,
          match.endedAt,
          match.durationSec,
          match.cpuBallsLeft,
          match.ballsPotted,
          match.fouls,
          match.shots,
        ],
      );
      return result.lastInsertRowId;
    },

    getLeaderboard(level: number) {
      return db.getAllAsync<CpuLeaderboardEntry>(
        `WITH ranked_wins AS (
           SELECT
             player_id,
             duration_sec,
             cpu_balls_left,
             ROW_NUMBER() OVER (
               PARTITION BY player_id
               ORDER BY duration_sec, cpu_balls_left DESC, ended_at, id
             ) AS position
           FROM cpu_matches
           WHERE level = ?1 AND player_won = 1
         ),
         totals AS (
           SELECT player_id, COUNT(*) AS matches, SUM(player_won) AS wins
           FROM cpu_matches
           WHERE level = ?1
           GROUP BY player_id
         )
         SELECT
           p.id,
           p.name,
           p.avatar_key AS avatarKey,
           p.color,
           w.duration_sec AS bestTimeSec,
           w.cpu_balls_left AS ballsLeft,
           t.wins,
           t.matches
         FROM ranked_wins w
         JOIN players p ON p.id = w.player_id
         JOIN totals t ON t.player_id = w.player_id
         WHERE w.position = 1 AND p.deleted_at IS NULL
         ORDER BY w.duration_sec, w.cpu_balls_left DESC, p.name`,
        [level],
      );
    },
  };
}
