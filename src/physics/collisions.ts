import type { Ball } from './ball';
import { BALL_RADIUS, BALL_RESTITUTION, CUSHION_FRICTION, CUSHION_RESTITUTION } from './constants';
import type { Cushion, Pocket } from './table';
import { add, closestPointOnSegment, distance, dot, rightOf, scale, subtract, vec } from './vector';

export function resolveBallCollision(first: Ball, second: Ball) {
  const offset = subtract(second.position, first.position);
  const gap = Math.hypot(offset.x, offset.y);
  if (gap >= 2 * BALL_RADIUS || gap === 0) return null;

  const normal = scale(offset, 1 / gap);
  const correction = scale(normal, (2 * BALL_RADIUS - gap) / 2);
  first.position = subtract(first.position, correction);
  second.position = add(second.position, correction);

  const approachSpeed = dot(subtract(first.velocity, second.velocity), normal);
  if (approachSpeed <= 0) return null;

  const impulse = scale(normal, ((1 + BALL_RESTITUTION) / 2) * approachSpeed);
  first.velocity = subtract(first.velocity, impulse);
  second.velocity = add(second.velocity, impulse);
  return approachSpeed;
}

export function resolveCushionCollision(ball: Ball, cushion: Cushion) {
  const contact = closestPointOnSegment(ball.position, cushion.start, cushion.end);
  const gap = distance(ball.position, contact);
  if (gap >= BALL_RADIUS || gap === 0) return null;

  const normal = scale(subtract(ball.position, contact), 1 / gap);
  ball.position = add(contact, scale(normal, BALL_RADIUS));

  const normalSpeed = dot(ball.velocity, normal);
  if (normalSpeed >= 0) return null;

  const tangent = rightOf(normal);
  const tangentSpeed = dot(ball.velocity, tangent);
  const contactSlip = tangentSpeed - BALL_RADIUS * ball.spin.z;
  const maxFriction = CUSHION_FRICTION * (1 + CUSHION_RESTITUTION) * -normalSpeed;
  const friction = -Math.sign(contactSlip) * Math.min(maxFriction, (2 / 7) * Math.abs(contactSlip));

  ball.velocity = add(
    scale(normal, -CUSHION_RESTITUTION * normalSpeed),
    scale(tangent, tangentSpeed + friction),
  );
  ball.spin.z -= (5 * friction) / (2 * BALL_RADIUS);
  return -normalSpeed;
}

export function isInPocket(ball: Ball, pocket: Pocket) {
  return distance(ball.position, pocket.position) < pocket.radius;
}

export function dropIntoPocket(ball: Ball, pocket: Pocket) {
  ball.pocketed = true;
  ball.position = { ...pocket.position };
  ball.velocity = vec(0, 0);
  ball.spin = { x: 0, y: 0, z: 0 };
}
