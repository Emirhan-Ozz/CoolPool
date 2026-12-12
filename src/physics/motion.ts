import type { Ball } from './ball';
import {
  BALL_RADIUS,
  GRAVITY,
  REST_SPEED,
  ROLLING_FRICTION,
  ROLLING_SLIP,
  SIDE_SPIN_DECELERATION,
  SLIDING_FRICTION,
} from './constants';
import { length, vec } from './vector';

const SPIN_CHANGE_PER_FORCE = 5 / (2 * BALL_RADIUS);

export const contactSlip = ({ velocity, spin }: Ball) =>
  vec(velocity.x - BALL_RADIUS * spin.y, velocity.y + BALL_RADIUS * spin.x);

function rollNaturally(ball: Ball) {
  ball.spin.x = -ball.velocity.y / BALL_RADIUS;
  ball.spin.y = ball.velocity.x / BALL_RADIUS;
}

function slide(ball: Ball, dt: number) {
  const slip = contactSlip(ball);
  const slipSpeed = length(slip);
  const deceleration = SLIDING_FRICTION * GRAVITY * dt;

  if (slipSpeed <= 3.5 * deceleration) {
    const rollingVelocity = vec(
      ball.velocity.x - (slip.x * 2) / 7,
      ball.velocity.y - (slip.y * 2) / 7,
    );
    ball.velocity = rollingVelocity;
    rollNaturally(ball);
    return;
  }

  const direction = vec(slip.x / slipSpeed, slip.y / slipSpeed);
  ball.velocity.x -= deceleration * direction.x;
  ball.velocity.y -= deceleration * direction.y;
  ball.spin.x -= SPIN_CHANGE_PER_FORCE * deceleration * direction.y;
  ball.spin.y += SPIN_CHANGE_PER_FORCE * deceleration * direction.x;
}

function roll(ball: Ball, dt: number) {
  const speed = length(ball.velocity);
  const deceleration = ROLLING_FRICTION * GRAVITY * dt;
  const factor = speed <= deceleration ? 0 : (speed - deceleration) / speed;

  ball.velocity.x *= factor;
  ball.velocity.y *= factor;
  rollNaturally(ball);
}

function slowSideSpin(ball: Ball, dt: number) {
  const change = SIDE_SPIN_DECELERATION * dt;
  ball.spin.z = Math.abs(ball.spin.z) <= change ? 0 : ball.spin.z - Math.sign(ball.spin.z) * change;
}

export function isBallMoving(ball: Ball) {
  return length(ball.velocity) > REST_SPEED || length(contactSlip(ball)) > ROLLING_SLIP;
}

export function applyFriction(ball: Ball, dt: number) {
  if (length(contactSlip(ball)) > ROLLING_SLIP) slide(ball, dt);
  else roll(ball, dt);

  slowSideSpin(ball, dt);

  if (!isBallMoving(ball)) {
    ball.velocity = vec(0, 0);
    ball.spin.x = 0;
    ball.spin.y = 0;
  }
}
