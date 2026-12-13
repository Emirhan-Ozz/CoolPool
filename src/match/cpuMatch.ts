import type { Player } from '@/db/repositories/playerRepository';
import type { CpuMatch } from '@/db/repositories/cpuMatchRepository';
import type { FinishedMatch } from '@/db/repositories/matchRepository';
import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';
import { groupOf } from '@/rules/eightBall';

export const CPU_PLAYER_ID = 0;
const BALLS_PER_GROUP = 7;

export const cpuOpponent = (name: string): Player => ({
  id: CPU_PLAYER_ID,
  name,
  avatarKey: 'robot',
  color: '#9e9eb8',
});

export function toCpuMatch(match: FinishedMatch, level: number, ballsLeft: number[]): CpuMatch {
  const [player, cpu] = match.playerStats;
  const cpuBallsLeft =
    cpu.ballGroup === null
      ? BALLS_PER_GROUP
      : ballsLeft.filter(
          (ball) => ball !== CUE_BALL && ball !== EIGHT_BALL && groupOf(ball) === cpu.ballGroup,
        ).length;

  return {
    playerId: player.playerId,
    level,
    playerWon: match.winnerId === player.playerId,
    winReason: match.winReason,
    startedAt: match.startedAt,
    endedAt: match.endedAt,
    durationSec: match.durationSec,
    cpuBallsLeft,
    ballsPotted: player.ballsPotted,
    fouls: player.fouls,
    shots: player.shots,
  };
}
