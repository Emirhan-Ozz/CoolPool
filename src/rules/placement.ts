import type { Ball } from '@/physics/ball';
import { BALL_RADIUS, TABLE_LENGTH, TABLE_WIDTH } from '@/physics/constants';
import { HEAD_STRING_X, POCKETS, isOnPlayingSurface } from '@/physics/table';
import { add, distance, scale, vec, type Vec2 } from '@/physics/vector';

import type { PlacementArea } from './eightBall';

const SEARCH_STEP = BALL_RADIUS / 2;

export const isSpotFree = (balls: Ball[], spot: Vec2, ignoredBall: number) =>
  balls.every(
    (ball) =>
      ball.number === ignoredBall ||
      ball.pocketed ||
      distance(ball.position, spot) >= 2 * BALL_RADIUS,
  );

export function clampToArea(spot: Vec2, area: PlacementArea) {
  const maxX = area === 'kitchen' ? HEAD_STRING_X : TABLE_LENGTH - BALL_RADIUS;
  return vec(
    Math.min(maxX, Math.max(BALL_RADIUS, spot.x)),
    Math.min(TABLE_WIDTH - BALL_RADIUS, Math.max(BALL_RADIUS, spot.y)),
  );
}

export const canPlaceBall = (balls: Ball[], ball: number, spot: Vec2, area: PlacementArea) =>
  (area === 'table' || spot.x <= HEAD_STRING_X) &&
  isOnPlayingSurface(spot) &&
  POCKETS.every((pocket) => distance(pocket.position, spot) >= pocket.radius + BALL_RADIUS) &&
  isSpotFree(balls, spot, ball);

export function findFreeSpot(balls: Ball[], ball: number, start: Vec2, direction: Vec2) {
  for (const sign of [1, -1]) {
    for (
      let spot = start;
      isOnPlayingSurface(spot);
      spot = add(spot, scale(direction, sign * SEARCH_STEP))
    ) {
      if (isSpotFree(balls, spot, ball)) return spot;
    }
  }
  return start;
}
