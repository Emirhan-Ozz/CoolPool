import type { FinishedMatch, MatchPlayerStats } from '@/db/repositories/matchRepository';
import type { PhysicsEvent } from '@/physics/simulation';
import type { Strike } from '@/physics/strike';
import { vec } from '@/physics/vector';
import { createMatch, judgeShot, type MatchState } from '@/rules/eightBall';

import { collectHighlights, earnedAchievements, noHighlights } from './achievementRules';

const hit = (ball: number): PhysicsEvent => ({ type: 'ballHit', first: 0, second: ball, speed: 1 });
const rail = (ball: number): PhysicsEvent => ({ type: 'cushionHit', ball, speed: 1 });
const pot = (ball: number): PhysicsEvent => ({ type: 'pocketed', ball, pocket: 0 });

const strike = (vertical = 0): Strike => ({
  direction: vec(1, 0),
  power: 0.5,
  tipOffset: { side: 0, vertical },
});

const onTheEight = (currentRun = 0): MatchState => ({
  ...createMatch(0),
  isBreak: false,
  ballInHand: null,
  groups: ['solid', 'stripe'],
  currentRun,
});

function highlightsOf(state: MatchState, events: PhysicsEvent[], vertical = 0) {
  const ballsOnTable = [0, 8, 9, 10];
  const after = judgeShot(state, ballsOnTable, events).state;
  return collectHighlights(noHighlights(), state, after, strike(vertical), events);
}

const stats = (playerId: number, overrides: Partial<MatchPlayerStats> = {}): MatchPlayerStats => ({
  playerId,
  ballGroup: 'solid',
  ballsPotted: 3,
  fouls: 1,
  shots: 10,
  breakPots: 0,
  longestRun: 2,
  ...overrides,
});

const match = (first: MatchPlayerStats, second: MatchPlayerStats): FinishedMatch => ({
  winnerId: first.playerId,
  winReason: 'eight_potted',
  startedAt: 0,
  endedAt: 60_000,
  durationSec: 60,
  playerStats: [first, second],
  shots: [],
});

const newcomer = { matches: 1, currentStreak: 0 };

describe('highlights', () => {
  it('marks a draw shot that pots a legal ball', () => {
    const events = [hit(8), pot(8)];
    expect(highlightsOf(onTheEight(), events, -0.6).drawPot).toEqual([true, false]);
    expect(highlightsOf(onTheEight(), events, 0.6).drawPot).toEqual([false, false]);
  });

  it('ignores a draw shot that only pots on a foul', () => {
    const events = [hit(9), pot(9)];
    expect(highlightsOf(onTheEight(), events, -0.6).drawPot).toEqual([false, false]);
  });

  it('marks a bank only when the 8 touches a cushion before dropping', () => {
    expect(highlightsOf(onTheEight(), [hit(8), rail(8), pot(8)]).bankEight).toBe(true);
    expect(highlightsOf(onTheEight(), [hit(8), pot(8), rail(0)]).bankEight).toBe(false);
  });

  it('marks a table run when the winning visit pots eight balls', () => {
    expect(highlightsOf(onTheEight(7), [hit(8), pot(8)]).tableRun).toBe(true);
    expect(highlightsOf(onTheEight(3), [hit(8), pot(8)]).tableRun).toBe(false);
  });
});

describe('earned achievements', () => {
  it('rewards the winner and the break potter', () => {
    const [winner, loser] = earnedAchievements(
      match(stats(1), stats(2, { breakPots: 2 })),
      noHighlights(),
      [newcomer, newcomer],
    );
    expect(winner).toEqual(['first_win']);
    expect(loser).toEqual(['break_pot']);
  });

  it('rewards a clean win, a bank finish and a table run only to the winner', () => {
    const highlights = {
      drawPot: [false, true] as [boolean, boolean],
      bankEight: true,
      tableRun: true,
    };
    const [winner, loser] = earnedAchievements(
      match(stats(1, { fouls: 0 }), stats(2, { fouls: 0 })),
      highlights,
      [newcomer, newcomer],
    );
    expect(winner).toEqual(['first_win', 'clean_match', 'table_run', 'bank_eight']);
    expect(loser).toEqual(['draw_pot']);
  });

  it('uses match history for streaks and match counts', () => {
    const [winner, loser] = earnedAchievements(match(stats(1), stats(2)), noHighlights(), [
      { matches: 4, currentStreak: 3 },
      { matches: 10, currentStreak: 0 },
    ]);
    expect(winner).toEqual(['first_win', 'win_streak_3']);
    expect(loser).toEqual(['ten_matches']);
  });
});
