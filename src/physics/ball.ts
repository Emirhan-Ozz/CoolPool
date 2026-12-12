import type { Vec2 } from './vector';

export const CUE_BALL = 0;
export const EIGHT_BALL = 8;

export type AngularVelocity = { x: number; y: number; z: number };

export type Ball = {
  number: number;
  position: Vec2;
  velocity: Vec2;
  spin: AngularVelocity;
  pocketed: boolean;
};

export function createBall(number: number, position: Vec2): Ball {
  return {
    number,
    position: { ...position },
    velocity: { x: 0, y: 0 },
    spin: { x: 0, y: 0, z: 0 },
    pocketed: false,
  };
}

export const cloneBalls = (balls: Ball[]) =>
  balls.map((ball) => ({
    ...ball,
    position: { ...ball.position },
    velocity: { ...ball.velocity },
    spin: { ...ball.spin },
  }));
