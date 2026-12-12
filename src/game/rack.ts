import { CUE_BALL, EIGHT_BALL, createBall, type Ball } from '@/physics/ball';
import { BALL_RADIUS } from '@/physics/constants';
import { FOOT_SPOT, HEAD_SPOT } from '@/physics/table';
import { vec } from '@/physics/vector';

const RACK_GAP = 0.0002;
const SOLIDS = [1, 2, 3, 4, 5, 6, 7];
const STRIPES = [9, 10, 11, 12, 13, 14, 15];

function shuffle<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function rackPositions() {
  const spacing = 2 * BALL_RADIUS + RACK_GAP;
  const rowGap = (spacing * Math.sqrt(3)) / 2;

  return [0, 1, 2, 3, 4].flatMap((row) =>
    Array.from({ length: row + 1 }, (_, index) =>
      vec(FOOT_SPOT.x + row * rowGap, FOOT_SPOT.y + (index - row / 2) * spacing),
    ),
  );
}

const EIGHT_SLOT = 4;
const BACK_CORNER_SLOTS = [10, 14];

export function rackOrder(random: () => number) {
  const [firstCorner, secondCorner] = random() < 0.5 ? [SOLIDS, STRIPES] : [STRIPES, SOLIDS];
  const cornerBalls = [shuffle(firstCorner, random)[0], shuffle(secondCorner, random)[0]];
  const rest = shuffle(
    [...SOLIDS, ...STRIPES].filter((number) => !cornerBalls.includes(number)),
    random,
  );

  return Array.from({ length: 15 }, (_, slot) => {
    if (slot === EIGHT_SLOT) return EIGHT_BALL;
    const corner = BACK_CORNER_SLOTS.indexOf(slot);
    return corner >= 0 ? cornerBalls[corner] : rest.pop()!;
  });
}

export function createRack(random: () => number = Math.random): Ball[] {
  const positions = rackPositions();
  return [
    createBall(CUE_BALL, HEAD_SPOT),
    ...rackOrder(random).map((number, slot) => createBall(number, positions[slot])),
  ];
}
