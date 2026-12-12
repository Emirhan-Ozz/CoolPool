import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';
import { BALL_RADIUS } from '@/physics/constants';
import { HEAD_SPOT } from '@/physics/table';
import { distance } from '@/physics/vector';

import { createRack, rackOrder } from './rack';

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

it('places the cue ball and all 15 balls without overlaps', () => {
  const balls = createRack(seeded(1));

  expect(balls.map(({ number }) => number).sort((a, b) => a - b)).toEqual(
    Array.from({ length: 16 }, (_, number) => number),
  );
  expect(balls.find(({ number }) => number === CUE_BALL)!.position).toEqual(HEAD_SPOT);

  for (const first of balls) {
    for (const second of balls) {
      if (first !== second) {
        expect(distance(first.position, second.position)).toBeGreaterThanOrEqual(2 * BALL_RADIUS);
      }
    }
  }
});

it.each([1, 2, 3, 4, 5])(
  'puts the 8 in the middle and both groups in the back corners (seed %i)',
  (seed) => {
    const order = rackOrder(seeded(seed));
    const isSolid = (number: number) => number < EIGHT_BALL;

    expect(order[4]).toBe(EIGHT_BALL);
    expect(isSolid(order[10])).not.toBe(isSolid(order[14]));
  },
);
