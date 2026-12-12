import type { Ball } from './ball';
import { BALL_RADIUS, MAX_SHOT_SPEED, MAX_TIP_OFFSET, MIN_SHOT_SPEED } from './constants';
import { normalize, scale, type Vec2 } from './vector';

export type TipOffset = { side: number; vertical: number };

export type Strike = {
  direction: Vec2;
  power: number;
  tipOffset: TipOffset;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const shotSpeed = (power: number) =>
  MIN_SHOT_SPEED + (MAX_SHOT_SPEED - MIN_SHOT_SPEED) * clamp(power, 0, 1);

export function strikeCueBall(cueBall: Ball, { direction, power, tipOffset }: Strike) {
  const aim = normalize(direction);
  const speed = shotSpeed(power);
  const vertical = clamp(tipOffset.vertical, -1, 1) * MAX_TIP_OFFSET;
  const side = clamp(tipOffset.side, -1, 1) * MAX_TIP_OFFSET;
  const spinRate = (5 * speed) / (2 * BALL_RADIUS);

  cueBall.velocity = scale(aim, speed);
  cueBall.spin = {
    x: -spinRate * vertical * aim.y,
    y: spinRate * vertical * aim.x,
    z: -spinRate * side,
  };
}
