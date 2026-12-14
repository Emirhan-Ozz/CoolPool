import { CUE_BALL, type Ball } from '@/physics/ball';
import { distance, length, subtract, type Vec2 } from '@/physics/vector';

export function dragTurn(cueBall: Vec2, from: Vec2, to: Vec2, minRadius: number) {
  const arm = subtract(from, cueBall);
  const move = subtract(to, from);
  const armLength = Math.max(length(arm), 1e-9);
  const radius = Math.max(armLength, minRadius);
  return (arm.x * move.y - arm.y * move.x) / (armLength * radius);
}

export function tapTarget(balls: Ball[], point: Vec2, reach: number): Vec2 | null {
  const cueBall = balls.find((ball) => ball.number === CUE_BALL && !ball.pocketed);
  if (!cueBall || distance(point, cueBall.position) < reach) return null;
  let closest: Ball | null = null;
  for (const ball of balls) {
    if (ball.pocketed || ball.number === CUE_BALL) continue;
    const gap = distance(point, ball.position);
    if (gap < reach && (!closest || gap < distance(point, closest.position))) closest = ball;
  }
  return closest ? closest.position : point;
}
