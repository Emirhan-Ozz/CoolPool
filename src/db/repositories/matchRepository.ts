import type { BallGroup, FoulType, WinReason } from '@/rules/eightBall';

import type { Database } from '../database';

export type { BallGroup, FoulType, WinReason };

export type MatchPlayerStats = {
  playerId: number;
  ballGroup: BallGroup | null;
  ballsPotted: number;
  fouls: number;
  shots: number;
  breakPots: number;
  longestRun: number;
};

export type MatchShot = {
  playerId: number;
  pottedCount: number;
  foulType: FoulType | null;
};

export type FinishedMatch = {
  winnerId: number;
  winReason: WinReason;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  playerStats: [MatchPlayerStats, MatchPlayerStats];
  shots: MatchShot[];
};

export type MatchSummary = {
  id: number;
  player1Id: number;
  player1Name: string;
  player1Avatar: string;
  player1Color: string;
  player2Id: number;
  player2Name: string;
  player2Avatar: string;
  player2Color: string;
  winnerId: number;
  winReason: WinReason;
  endedAt: number;
  durationSec: number;
};

const MATCH_SUMMARY_QUERY = `
  SELECT
    m.id,
    m.player1_id AS player1Id,
    p1.name AS player1Name,
    p1.avatar_key AS player1Avatar,
    p1.color AS player1Color,
    m.player2_id AS player2Id,
    p2.name AS player2Name,
    p2.avatar_key AS player2Avatar,
    p2.color AS player2Color,
    m.winner_id AS winnerId,
    m.win_reason AS winReason,
    m.ended_at AS endedAt,
    m.duration_sec AS durationSec
  FROM matches m
  JOIN players p1 ON p1.id = m.player1_id
  JOIN players p2 ON p2.id = m.player2_id
`;

export function createMatchRepository(db: Database) {
  return {
    async save(match: FinishedMatch) {
      const [first, second] = match.playerStats;
      let matchId = 0;

      await db.withTransactionAsync(async () => {
        const result = await db.runAsync(
          `INSERT INTO matches
             (player1_id, player2_id, winner_id, win_reason, started_at, ended_at, duration_sec)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            first.playerId,
            second.playerId,
            match.winnerId,
            match.winReason,
            match.startedAt,
            match.endedAt,
            match.durationSec,
          ],
        );
        matchId = result.lastInsertRowId;

        for (const stats of match.playerStats) {
          await db.runAsync(
            `INSERT INTO match_player_stats
               (match_id, player_id, ball_group, balls_potted, fouls, shots, break_pots, longest_run)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              matchId,
              stats.playerId,
              stats.ballGroup,
              stats.ballsPotted,
              stats.fouls,
              stats.shots,
              stats.breakPots,
              stats.longestRun,
            ],
          );
        }

        for (const [index, shot] of match.shots.entries()) {
          await db.runAsync(
            `INSERT INTO shots (match_id, shot_no, player_id, potted_count, foul_type)
             VALUES (?, ?, ?, ?, ?)`,
            [matchId, index + 1, shot.playerId, shot.pottedCount, shot.foulType],
          );
        }
      });

      return matchId;
    },

    listRecent(limit = 50) {
      return db.getAllAsync<MatchSummary>(
        `${MATCH_SUMMARY_QUERY} ORDER BY m.ended_at DESC, m.id DESC LIMIT ?`,
        [limit],
      );
    },

    listForPlayer(playerId: number, limit = 5) {
      return db.getAllAsync<MatchSummary>(
        `${MATCH_SUMMARY_QUERY}
         WHERE ? IN (m.player1_id, m.player2_id)
         ORDER BY m.ended_at DESC, m.id DESC
         LIMIT ?`,
        [playerId, limit],
      );
    },

    getById(id: number) {
      return db.getFirstAsync<MatchSummary>(`${MATCH_SUMMARY_QUERY} WHERE m.id = ?`, [id]);
    },

    getPlayerStats(matchId: number) {
      return db.getAllAsync<MatchPlayerStats>(
        `SELECT
           s.player_id AS playerId,
           s.ball_group AS ballGroup,
           s.balls_potted AS ballsPotted,
           s.fouls,
           s.shots,
           s.break_pots AS breakPots,
           s.longest_run AS longestRun
         FROM match_player_stats s
         JOIN matches m ON m.id = s.match_id
         WHERE s.match_id = ?
         ORDER BY s.player_id = m.player2_id`,
        [matchId],
      );
    },

    getShots(matchId: number) {
      return db.getAllAsync<MatchShot>(
        `SELECT player_id AS playerId, potted_count AS pottedCount, foul_type AS foulType
         FROM shots
         WHERE match_id = ?
         ORDER BY shot_no`,
        [matchId],
      );
    },
  };
}
