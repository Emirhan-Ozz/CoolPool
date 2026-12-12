import type { Player } from '@/db/repositories/playerRepository';
import type { FinishedMatch } from '@/db/repositories/matchRepository';
import type { MatchState } from '@/rules/eightBall';

export type MatchPlayers = [Player, Player];

export function toFinishedMatch(
  players: MatchPlayers,
  state: MatchState,
  startedAt: number,
  endedAt: number,
): FinishedMatch | null {
  if (state.winner === null || state.winReason === null) return null;

  const playerStats = players.map((player, index) => ({
    playerId: player.id,
    ballGroup: state.groups[index],
    ...state.stats[index],
  })) as FinishedMatch['playerStats'];

  return {
    winnerId: players[state.winner].id,
    winReason: state.winReason,
    startedAt,
    endedAt,
    durationSec: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
    playerStats,
    shots: state.shots.map(({ player, pottedCount, foul }) => ({
      playerId: players[player].id,
      pottedCount,
      foulType: foul,
    })),
  };
}
