import type { Ball } from './ball';
import {
  dropIntoPocket,
  isInPocket,
  resolveBallCollision,
  resolveCushionCollision,
} from './collisions';
import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH, TIME_STEP } from './constants';
import { applyFriction, isBallMoving } from './motion';
import { CUSHIONS, POCKETS } from './table';
import { distance, length } from './vector';

export type PhysicsEvent =
  | { type: 'ballHit'; first: number; second: number; speed: number }
  | { type: 'cushionHit'; ball: number; speed: number }
  | { type: 'pocketed'; ball: number; pocket: number };

const MAX_TRAVEL_PER_SUBSTEP = BALL_RADIUS * 0.4;
const OFF_TABLE_MARGIN = 0.15;

const isOffTable = ({ position: { x, y } }: Ball) =>
  x < -OFF_TABLE_MARGIN ||
  y < -OFF_TABLE_MARGIN ||
  x > TABLE_LENGTH + OFF_TABLE_MARGIN ||
  y > TABLE_WIDTH + OFF_TABLE_MARGIN;

function nearestPocket(ball: Ball) {
  return POCKETS.reduce((best, pocket) =>
    distance(pocket.position, ball.position) < distance(best.position, ball.position)
      ? pocket
      : best,
  );
}

function substep(balls: Ball[], dt: number, events: PhysicsEvent[]) {
  for (const ball of balls) {
    applyFriction(ball, dt);
    ball.position.x += ball.velocity.x * dt;
    ball.position.y += ball.velocity.y * dt;
  }

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const speed = resolveBallCollision(balls[i], balls[j]);
      if (speed !== null) {
        events.push({ type: 'ballHit', first: balls[i].number, second: balls[j].number, speed });
      }
    }
  }

  for (const ball of balls) {
    for (const cushion of CUSHIONS) {
      const speed = resolveCushionCollision(ball, cushion);
      if (speed !== null) events.push({ type: 'cushionHit', ball: ball.number, speed });
    }

    const pocket =
      POCKETS.find((candidate) => isInPocket(ball, candidate)) ??
      (isOffTable(ball) ? nearestPocket(ball) : undefined);
    if (pocket) {
      dropIntoPocket(ball, pocket);
      events.push({ type: 'pocketed', ball: ball.number, pocket: pocket.id });
    }
  }
}

export function stepSimulation(balls: Ball[], dt = TIME_STEP) {
  const events: PhysicsEvent[] = [];
  const onTable = balls.filter((ball) => !ball.pocketed);
  const fastest = Math.max(0, ...onTable.map((ball) => length(ball.velocity)));
  const substeps = Math.max(1, Math.ceil((fastest * dt) / MAX_TRAVEL_PER_SUBSTEP));

  for (let i = 0; i < substeps; i++) {
    substep(
      onTable.filter((ball) => !ball.pocketed),
      dt / substeps,
      events,
    );
  }
  return events;
}

export const isTableAtRest = (balls: Ball[]) =>
  balls.every((ball) => ball.pocketed || !isBallMoving(ball));

export function simulateUntilRest(balls: Ball[], maxSeconds = 60) {
  const events: PhysicsEvent[] = [];
  for (let time = 0; time < maxSeconds && !isTableAtRest(balls); time += TIME_STEP) {
    events.push(...stepSimulation(balls));
  }
  return events;
}
