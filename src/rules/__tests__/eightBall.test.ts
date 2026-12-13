import type { PhysicsEvent } from '@/physics/simulation';

import { createMatch, isOnEight, judgeShot, type MatchState } from '../eightBall';

const ALL_BALLS = Array.from({ length: 16 }, (_, ball) => ball);

const hit = (ball: number): PhysicsEvent => ({ type: 'ballHit', first: 0, second: ball, speed: 1 });
const rail = (ball: number): PhysicsEvent => ({ type: 'cushionHit', ball, speed: 1 });
const pot = (ball: number): PhysicsEvent => ({ type: 'pocketed', ball, pocket: 0 });

const afterBreak = (overrides: Partial<MatchState> = {}): MatchState => ({
  ...createMatch(0),
  isBreak: false,
  ballInHand: null,
  ...overrides,
});

const solidsVsStripes = (overrides: Partial<MatchState> = {}) =>
  afterBreak({ groups: ['solid', 'stripe'], ...overrides });

const without = (...balls: number[]) => ALL_BALLS.filter((ball) => !balls.includes(ball));

describe('break', () => {
  it('starts with the breaker placing the cue ball behind the head string', () => {
    expect(createMatch(1)).toMatchObject({ turn: 1, isBreak: true, ballInHand: 'kitchen' });
  });

  it('keeps the table open and the turn when a ball drops on the break', () => {
    const { state, outcome } = judgeShot(createMatch(0), ALL_BALLS, [hit(1), pot(3), pot(12)]);

    expect(outcome).toMatchObject({ foul: null, continues: true, groupAssigned: null });
    expect(state).toMatchObject({ turn: 0, groups: [null, null], isBreak: false });
    expect(state.stats[0]).toMatchObject({ breakPots: 2, ballsPotted: 2, longestRun: 2 });
  });

  it('passes the turn when nothing drops on the break', () => {
    const { state } = judgeShot(createMatch(0), ALL_BALLS, [hit(1), rail(5)]);
    expect(state).toMatchObject({ turn: 1, ballInHand: null });
  });

  it('respots the 8 instead of ending the match when it drops on the break', () => {
    const { state, outcome } = judgeShot(createMatch(0), ALL_BALLS, [hit(1), pot(8)]);

    expect(outcome).toMatchObject({ respotEight: true, continues: true });
    expect(state.winner).toBeNull();
  });

  it('gives ball in hand behind the head string after a scratch on the break', () => {
    const { state, outcome } = judgeShot(createMatch(0), ALL_BALLS, [hit(1), pot(0)]);

    expect(outcome.foul).toBe('scratch');
    expect(state).toMatchObject({ turn: 1, isBreak: false, ballInHand: 'kitchen' });
  });
});

describe('open table', () => {
  it('gives the group of the first legally potted ball', () => {
    const { state, outcome } = judgeShot(afterBreak({ turn: 1 }), ALL_BALLS, [
      hit(10),
      pot(10),
      pot(2),
    ]);

    expect(outcome.groupAssigned).toBe('stripe');
    expect(state).toMatchObject({ groups: ['solid', 'stripe'], turn: 1 });
    expect(state.stats[1].ballsPotted).toBe(1);
  });

  it('does not assign groups on a foul', () => {
    const { state } = judgeShot(afterBreak(), ALL_BALLS, [hit(3), pot(3), pot(0)]);
    expect(state.groups).toEqual([null, null]);
  });

  it('is a foul to hit the 8 first', () => {
    expect(judgeShot(afterBreak(), ALL_BALLS, [hit(8), rail(8)]).outcome.foul).toBe('wrong_ball');
  });
});

describe('fouls', () => {
  it.each<[string, PhysicsEvent[], string]>([
    ['the cue ball is potted', [hit(2), rail(2), pot(0)], 'scratch'],
    ['the cue ball touches nothing', [rail(0)], 'no_contact'],
    ['an opponent ball is hit first', [hit(11), rail(11)], 'wrong_ball'],
    ['no ball reaches a cushion after contact', [hit(2)], 'no_rail'],
  ])('calls a foul when %s', (_, events, foul) => {
    const { state, outcome } = judgeShot(solidsVsStripes(), ALL_BALLS, events);

    expect(outcome.foul).toBe(foul);
    expect(state).toMatchObject({ turn: 1, ballInHand: 'table', currentRun: 0 });
    expect(state.stats[0].fouls).toBe(1);
  });

  it('does not count a cushion hit before contact', () => {
    expect(judgeShot(solidsVsStripes(), ALL_BALLS, [rail(0), hit(2)]).outcome.foul).toBe('no_rail');
  });

  it('accepts a pot without a cushion hit', () => {
    expect(judgeShot(solidsVsStripes(), ALL_BALLS, [hit(2), pot(2)]).outcome.foul).toBeNull();
  });

  it('keeps the balls potted on a foul down but does not count them', () => {
    const { state, outcome } = judgeShot(solidsVsStripes(), ALL_BALLS, [hit(2), pot(2), pot(0)]);

    expect(outcome.pocketed).toEqual([2]);
    expect(state.stats[0].ballsPotted).toBe(0);
  });
});

describe('turns', () => {
  it('ends the turn when only an opponent ball drops', () => {
    const { state, outcome } = judgeShot(solidsVsStripes(), ALL_BALLS, [hit(2), pot(11)]);

    expect(outcome).toMatchObject({ foul: null, continues: false });
    expect(state).toMatchObject({ turn: 1, ballInHand: null });
  });

  it('counts the longest run across one inning', () => {
    let state = solidsVsStripes();
    state = judgeShot(state, ALL_BALLS, [hit(1), pot(1)]).state;
    state = judgeShot(state, without(1), [hit(2), pot(2), pot(3)]).state;
    state = judgeShot(state, without(1, 2, 3), [hit(4), rail(4)]).state;

    expect(state.turn).toBe(1);
    expect(state.stats[0]).toMatchObject({ longestRun: 3, shots: 3, ballsPotted: 3 });
    expect(state.shots.map(({ pottedCount }) => pottedCount)).toEqual([1, 2, 0]);
  });
});

describe('the 8 ball', () => {
  const onTheEight = without(1, 2, 3, 4, 5, 6, 7);

  it('knows when a player is on the 8', () => {
    const state = solidsVsStripes();
    expect(isOnEight(state, 0, onTheEight)).toBe(true);
    expect(isOnEight(state, 1, onTheEight)).toBe(false);
  });

  it('must be hit first once the group is cleared', () => {
    const { outcome } = judgeShot(solidsVsStripes(), onTheEight, [hit(9), rail(9)]);
    expect(outcome.foul).toBe('wrong_ball');
  });

  it('wins the match when potted legally', () => {
    const { state } = judgeShot(solidsVsStripes(), onTheEight, [hit(8), pot(8)]);
    expect(state).toMatchObject({ winner: 0, winReason: 'eight_potted', ballInHand: null });
  });

  it('loses the match when potted before the group is cleared', () => {
    const { state } = judgeShot(solidsVsStripes(), without(1), [hit(2), pot(2), pot(8)]);
    expect(state).toMatchObject({ winner: 1, winReason: 'eight_early' });
  });

  it('loses the match when potted on the open table', () => {
    const { state } = judgeShot(afterBreak(), ALL_BALLS, [hit(3), pot(8)]);
    expect(state).toMatchObject({ winner: 1, winReason: 'eight_early' });
  });

  it('loses the match when the cue ball follows the 8', () => {
    const { state } = judgeShot(solidsVsStripes(), onTheEight, [hit(8), pot(8), pot(0)]);
    expect(state).toMatchObject({ winner: 1, winReason: 'eight_scratch', ballInHand: null });
  });
});
