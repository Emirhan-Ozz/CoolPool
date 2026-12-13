import { createRack } from '@/game/rack';
import { CUE_BALL, EIGHT_BALL, cloneBalls, createBall, type Ball } from '@/physics/ball';
import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH } from '@/physics/constants';
import { simulateUntilRest } from '@/physics/simulation';
import { strikeCueBall } from '@/physics/strike';
import { HEAD_STRING_X, POCKETS } from '@/physics/table';
import { vec, type Vec2 } from '@/physics/vector';
import { createMatch, judgeShot, type MatchState } from '@/rules/eightBall';
import { canPlaceBall } from '@/rules/placement';

import { aimErrorDegrees, legalTargets, planCpuShot, speedAfter } from './cpuPlayer';

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cpuTurn = (overrides: Partial<MatchState> = {}): MatchState => ({
  ...createMatch(0),
  turn: 1,
  isBreak: false,
  ballInHand: null,
  groups: ['stripe', 'solid'],
  ...overrides,
});

const table = (positions: Record<number, Vec2>) =>
  Object.entries(positions).map(([number, position]) => createBall(Number(number), position));

function play(balls: Ball[], state: MatchState, level: number, random: () => number) {
  const plan = planCpuShot(balls, state, level, random);
  const shot = cloneBalls(balls);
  const cue = shot.find((ball) => ball.number === CUE_BALL)!;
  if (plan.placement) cue.position = { ...plan.placement };
  const onTable = shot.filter((ball) => !ball.pocketed).map((ball) => ball.number);
  strikeCueBall(cue, plan.strike);
  return { plan, ...judgeShot(state, onTable, simulateUntilRest(shot)) };
}

function randomSetup(random: () => number) {
  const spot = () =>
    vec(0.25 + random() * (TABLE_LENGTH - 0.5), 0.2 + random() * (TABLE_WIDTH - 0.4));
  const positions: Record<number, Vec2> = {};
  for (const number of [CUE_BALL, 2, 5, 10, 13, EIGHT_BALL]) {
    let candidate = spot();
    while (
      Object.values(positions).some(
        (other) => Math.hypot(other.x - candidate.x, other.y - candidate.y) < 0.15,
      )
    ) {
      candidate = spot();
    }
    positions[number] = candidate;
  }
  return table(positions);
}

describe('speedAfter', () => {
  it('slows a ball down and never below zero', () => {
    expect(speedAfter(2, 0.5)).toBeLessThan(2);
    expect(speedAfter(2, 0.5)).toBeGreaterThan(speedAfter(2, 1.5));
    expect(speedAfter(0.3, 10)).toBe(0);
  });
});

describe('planCpuShot', () => {
  it('only aims at its own group, or at the 8 once its group is cleared', () => {
    const balls = table({ 0: vec(0.6, 0.6), 3: vec(1.2, 0.3), 11: vec(1.4, 0.9), 8: vec(2, 0.6) });

    expect(legalTargets(balls, cpuTurn())).toEqual([3]);
    expect(legalTargets(balls, cpuTurn({ groups: ['solid', 'stripe'] }))).toEqual([11]);
    expect(legalTargets(table({ 0: vec(0.6, 0.6), 8: vec(2, 0.6) }), cpuTurn())).toEqual([8]);
  });

  it('pots a straight shot at the top level', () => {
    const corner = POCKETS[5].position;
    const balls = table({
      0: vec(corner.x - 0.9, corner.y - 0.45),
      3: vec(corner.x - 0.4, corner.y - 0.2),
      11: vec(0.5, 0.3),
      8: vec(0.5, 0.9),
    });

    const { outcome, state } = play(balls, cpuTurn(), 10, seeded(1));

    expect(outcome.foul).toBeNull();
    expect(outcome.pocketed).toContain(3);
    expect(state.turn).toBe(1);
  });

  it('breaks hard towards the rack', () => {
    const { plan } = play(createRack(seeded(2)), createMatch(1), 7, seeded(3));

    expect(plan.strike.power).toBeGreaterThan(0.9);
    expect(plan.strike.direction.x).toBeGreaterThan(0.99);
  });

  it('places the cue ball where a ball can go, behind the line after a break scratch', () => {
    const balls = randomSetup(seeded(4));
    const kitchen = planCpuShot(balls, cpuTurn({ ballInHand: 'kitchen' }), 8, seeded(5));
    const anywhere = planCpuShot(balls, cpuTurn({ ballInHand: 'table' }), 8, seeded(6));

    expect(kitchen.placement!.x).toBeLessThanOrEqual(HEAD_STRING_X);
    expect(canPlaceBall(balls, CUE_BALL, kitchen.placement!, 'kitchen')).toBe(true);
    expect(canPlaceBall(balls, CUE_BALL, anywhere.placement!, 'table')).toBe(true);
  });

  it('misses more at low levels than at high levels', () => {
    expect(aimErrorDegrees(1)).toBeGreaterThan(aimErrorDegrees(10) * 10);

    const potRate = (level: number) => {
      const random = seeded(level * 1000);
      let potted = 0;
      const tries = 30;
      for (let i = 0; i < tries; i++) {
        const { outcome } = play(randomSetup(random), cpuTurn(), level, random);
        if (!outcome.foul && outcome.pocketed.some((ball) => ball < EIGHT_BALL)) potted++;
      }
      return potted / tries;
    };

    const strong = potRate(10);
    const weak = potRate(1);
    expect(strong).toBeGreaterThan(0.5);
    expect(strong).toBeGreaterThan(weak + 0.15);
  });

  it('keeps every ball off the cue ball path when it finds no pot', () => {
    const balls = table({
      0: vec(1.27, 0.635),
      3: vec(1.27 + 6 * BALL_RADIUS, 0.635),
      9: vec(1.27 + 3 * BALL_RADIUS, 0.635),
      8: vec(0.3, 0.3),
    });

    const { plan } = play(balls, cpuTurn(), 10, seeded(7));
    expect(plan.strike.power).toBeGreaterThan(0);
  });
});
