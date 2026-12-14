import { CUE_BALL, createBall } from '@/physics/ball';
import { rotate, vec } from '@/physics/vector';

import { dragTurn, tapTarget } from './aimGesture';

const cueBall = vec(1, 0.6);

test('a finger moving around the cue ball turns the aim by the same angle', () => {
  const from = vec(1.5, 0.6);
  const to = vec(1, 0.6 + 0.5 * Math.tan(0.01));
  const turn = dragTurn(cueBall, from, vec(1.5, to.y), 0.1);
  expect(turn).toBeCloseTo(0.01, 4);
  const around = dragTurn(
    cueBall,
    from,
    vec(1 + 0.5 * Math.cos(0.01), 0.6 + 0.5 * Math.sin(0.01)),
    0.1,
  );
  expect(around).toBeCloseTo(0.01, 4);
});

test('turning the other way gives a negative angle and a move toward the ball none', () => {
  expect(dragTurn(cueBall, vec(1.5, 0.6), vec(1.5, 0.59), 0.1)).toBeLessThan(0);
  expect(dragTurn(cueBall, vec(1.5, 0.6), vec(1.3, 0.6), 0.1)).toBeCloseTo(0, 10);
});

test('close to the cue ball the turn is limited by the smallest radius', () => {
  const near = dragTurn(cueBall, vec(1.01, 0.6), vec(1.01, 0.61), 0.2);
  expect(near).toBeCloseTo(0.01 / 0.2, 6);
});

test('the turn matches rotating the aim vector', () => {
  const aim = vec(1, 0);
  const turned = rotate(aim, dragTurn(cueBall, vec(1.5, 0.6), vec(1.5, 0.7), 0.1));
  expect(turned.y).toBeGreaterThan(0);
});

test('a tap aims at the ball under the finger, or at the tapped spot', () => {
  const balls = [
    createBall(CUE_BALL, cueBall),
    createBall(3, vec(2, 0.6)),
    createBall(5, vec(2, 0.9)),
  ];
  expect(tapTarget(balls, vec(2.02, 0.61), 0.05)).toEqual(vec(2, 0.6));
  expect(tapTarget(balls, vec(1.5, 1), 0.05)).toEqual(vec(1.5, 1));
  expect(tapTarget(balls, vec(1.02, 0.6), 0.05)).toBeNull();
});

test('pocketed balls are not tap targets', () => {
  const pocketed = { ...createBall(3, vec(2, 0.6)), pocketed: true };
  const balls = [createBall(CUE_BALL, cueBall), pocketed];
  expect(tapTarget(balls, vec(2.01, 0.6), 0.05)).toEqual(vec(2.01, 0.6));
});
