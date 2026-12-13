import type { FinishedMatch } from '@/db/repositories/matchRepository';

import { CPU_PLAYER_ID, toCpuMatch } from './cpuMatch';

const stats = (playerId: number, ballGroup: 'solid' | 'stripe' | null) => ({
  playerId,
  ballGroup,
  ballsPotted: 7,
  fouls: 1,
  shots: 15,
  breakPots: 0,
  longestRun: 3,
});

const finished = (
  winnerId: number,
  groups: ['solid' | 'stripe' | null, 'solid' | 'stripe' | null],
): FinishedMatch => ({
  winnerId,
  winReason: 'eight_potted',
  startedAt: 1000,
  endedAt: 181_000,
  durationSec: 180,
  playerStats: [stats(4, groups[0]), stats(CPU_PLAYER_ID, groups[1])],
  shots: [],
});

it('counts the computer group balls still on the table', () => {
  const match = toCpuMatch(finished(4, ['solid', 'stripe']), 6, [0, 9, 12, 15, 2]);

  expect(match).toMatchObject({
    playerId: 4,
    level: 6,
    playerWon: true,
    durationSec: 180,
    cpuBallsLeft: 3,
    ballsPotted: 7,
    fouls: 1,
    shots: 15,
  });
});

it('records a loss and treats an open table as all seven balls left', () => {
  expect(toCpuMatch(finished(CPU_PLAYER_ID, ['solid', 'stripe']), 2, [0, 1]).playerWon).toBe(false);
  expect(toCpuMatch(finished(4, [null, null]), 2, [0, 1, 9]).cpuBallsLeft).toBe(7);
});
