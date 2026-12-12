import { TABLE_LENGTH, TABLE_WIDTH } from '@/physics/constants';
import { vec, type Vec2 } from '@/physics/vector';

export const RAIL_SIZE = 0.1;

const TOTAL_LENGTH = TABLE_LENGTH + 2 * RAIL_SIZE;
const TOTAL_WIDTH = TABLE_WIDTH + 2 * RAIL_SIZE;

export type TableLayout = {
  width: number;
  height: number;
  scale: number;
  toScreen: (point: Vec2) => Vec2;
  toTable: (point: Vec2) => Vec2;
};

export function createTableLayout(availableWidth: number, availableHeight: number): TableLayout {
  const scale = Math.min(availableWidth / TOTAL_LENGTH, availableHeight / TOTAL_WIDTH);

  return {
    width: TOTAL_LENGTH * scale,
    height: TOTAL_WIDTH * scale,
    scale,
    toScreen: ({ x, y }) => vec((x + RAIL_SIZE) * scale, (y + RAIL_SIZE) * scale),
    toTable: ({ x, y }) => vec(x / scale - RAIL_SIZE, y / scale - RAIL_SIZE),
  };
}
