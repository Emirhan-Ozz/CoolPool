import { CUE_BALL, createBall } from '../ball';
import { BALL_RADIUS } from '../constants';
import { predictShot } from '../prediction';
import { isBlockedByTable } from '../table';
import { add, scale, vec } from '../vector';

it('finds the ghost ball position and the object ball direction', () => {
  const balls = [createBall(CUE_BALL, vec(0.5, 0.6)), createBall(1, vec(1, 0.6 + BALL_RADIUS))];

  const prediction = predictShot(balls, vec(1, 0))!;

  expect(prediction.target?.ball).toBe(1);
  expect(prediction.ghost.y).toBeCloseTo(0.6, 6);
  expect(prediction.ghost.x).toBeCloseTo(1 - Math.sqrt(3) * BALL_RADIUS, 6);
  expect(prediction.target!.direction.x).toBeCloseTo(Math.sqrt(3) / 2, 6);
  expect(prediction.target!.direction.y).toBeCloseTo(0.5, 6);
  expect(prediction.target!.cueDirection.y).toBeLessThan(0);
});

it('stops at the cushion when no ball is in the way', () => {
  const balls = [createBall(CUE_BALL, vec(0.5, 0.6)), createBall(1, vec(1, 1))];

  const prediction = predictShot(balls, vec(0, -1))!;

  expect(prediction.target).toBeNull();
  expect(prediction.ghost.x).toBeCloseTo(0.5, 6);
  expect(prediction.ghost.y).toBeCloseTo(BALL_RADIUS, 3);
});

it('stops where a slow, fine march first touches the table, in every direction', () => {
  const start = vec(0.7, 0.3);
  const balls = [createBall(CUE_BALL, start)];
  for (let degree = 0; degree < 360; degree += 3) {
    const direction = vec(Math.cos((degree * Math.PI) / 180), Math.sin((degree * Math.PI) / 180));
    let travel = 0;
    while (!isBlockedByTable(add(start, scale(direction, travel + 0.0005)))) travel += 0.0005;

    const ghost = predictShot(balls, direction)!.ghost;

    expect(Math.hypot(ghost.x - start.x, ghost.y - start.y)).toBeCloseTo(travel, 3);
  }
});

it('returns nothing when the cue ball is pocketed', () => {
  const cueBall = { ...createBall(CUE_BALL, vec(0, 0)), pocketed: true };
  expect(predictShot([cueBall], vec(1, 0))).toBeNull();
});
