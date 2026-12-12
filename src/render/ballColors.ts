import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';

const BASE_COLORS = ['#f5c518', '#1f4fbf', '#d62828', '#5b2a86', '#f07f13', '#127a3e', '#7b1e1e'];

export const CUE_BALL_COLOR = '#f7f3e8';
export const STRIPE_BASE_COLOR = '#f7f3e8';

export const isStripe = (number: number) => number > EIGHT_BALL;

export function ballColor(number: number) {
  if (number === CUE_BALL) return CUE_BALL_COLOR;
  if (number === EIGHT_BALL) return '#141414';
  return BASE_COLORS[(number - 1) % BASE_COLORS.length];
}
