import { CUE_BALL, EIGHT_BALL, createBall } from '@/physics/ball';
import { BALL_RADIUS } from '@/physics/constants';
import { FOOT_SPOT, HEAD_SPOT, HEAD_STRING_X } from '@/physics/table';
import { distance, vec } from '@/physics/vector';

import { canPlaceBall, clampToArea, findFreeSpot } from '../placement';

const balls = [createBall(CUE_BALL, HEAD_SPOT), createBall(3, vec(1.5, 0.6))];

it('only lets the cue ball go behind the head string on the break', () => {
  expect(canPlaceBall(balls, CUE_BALL, vec(HEAD_STRING_X - 0.1, 0.4), 'kitchen')).toBe(true);
  expect(canPlaceBall(balls, CUE_BALL, vec(HEAD_STRING_X + 0.1, 0.4), 'kitchen')).toBe(false);
  expect(canPlaceBall(balls, CUE_BALL, vec(HEAD_STRING_X + 0.1, 0.4), 'table')).toBe(true);
});

it('does not place the cue ball on another ball, a cushion or a pocket', () => {
  expect(canPlaceBall(balls, CUE_BALL, vec(1.5 + BALL_RADIUS, 0.6), 'table')).toBe(false);
  expect(canPlaceBall(balls, CUE_BALL, vec(0.5, BALL_RADIUS / 2), 'table')).toBe(false);
  expect(canPlaceBall(balls, CUE_BALL, vec(0.03, 0.03), 'table')).toBe(false);
});

it('clamps a dragged spot into the allowed area', () => {
  expect(clampToArea(vec(2, -1), 'kitchen')).toEqual(vec(HEAD_STRING_X, BALL_RADIUS));
});

it('puts the 8 back behind the foot spot when the spot is taken', () => {
  const crowded = [createBall(EIGHT_BALL, vec(0, 0)), createBall(5, FOOT_SPOT)];
  const spot = findFreeSpot(crowded, EIGHT_BALL, FOOT_SPOT, vec(1, 0));

  expect(spot.y).toBe(FOOT_SPOT.y);
  expect(spot.x).toBeGreaterThan(FOOT_SPOT.x);
  expect(distance(spot, FOOT_SPOT)).toBeGreaterThanOrEqual(2 * BALL_RADIUS);
});
