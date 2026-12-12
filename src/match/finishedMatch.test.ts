import { createMatch, judgeShot } from '@/rules/eightBall';
import type { PhysicsEvent } from '@/physics/simulation';

import { toFinishedMatch, type MatchPlayers } from './finishedMatch';

const players: MatchPlayers = [
  { id: 7, name: 'Ada', avatarKey: 'cat', color: '#fff' },
  { id: 9, name: 'Bora', avatarKey: 'owl', color: '#000' },
];

const ALL_BALLS = Array.from({ length: 16 }, (_, ball) => ball);
const earlyEight: PhysicsEvent[] = [
  { type: 'ballHit', first: 0, second: 3, speed: 1 },
  { type: 'pocketed', ball: 8, pocket: 2 },
];

it('returns nothing while the match is still running', () => {
  expect(toFinishedMatch(players, createMatch(0), 0, 1000)).toBeNull();
});

it('maps player indexes to player ids for saving', () => {
  const opened = { ...createMatch(1), isBreak: false, ballInHand: null };
  const { state } = judgeShot(opened, ALL_BALLS, earlyEight);

  expect(toFinishedMatch(players, state, 1_000, 63_400)).toEqual({
    winnerId: 7,
    winReason: 'eight_early',
    startedAt: 1_000,
    endedAt: 63_400,
    durationSec: 62,
    playerStats: [
      {
        playerId: 7,
        ballGroup: null,
        ballsPotted: 0,
        fouls: 0,
        shots: 0,
        breakPots: 0,
        longestRun: 0,
      },
      {
        playerId: 9,
        ballGroup: null,
        ballsPotted: 0,
        fouls: 0,
        shots: 1,
        breakPots: 0,
        longestRun: 0,
      },
    ],
    shots: [{ playerId: 9, pottedCount: 1, foulType: null }],
  });
});
