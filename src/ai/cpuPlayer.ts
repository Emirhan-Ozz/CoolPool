import { CUE_BALL, EIGHT_BALL, type Ball } from '@/physics/ball';
import {
  BALL_RADIUS,
  BALL_RESTITUTION,
  GRAVITY,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED,
  ROLLING_FRICTION,
  SLIDING_FRICTION,
  TABLE_LENGTH,
  TABLE_WIDTH,
} from '@/physics/constants';
import type { Strike } from '@/physics/strike';
import { FOOT_SPOT, HEAD_STRING_X, POCKETS, isBlockedByTable, type Pocket } from '@/physics/table';
import {
  add,
  closestPointOnSegment,
  distance,
  dot,
  normalize,
  rightOf,
  scale,
  subtract,
  vec,
  type Vec2,
} from '@/physics/vector';
import { groupOf, isOnEight, type MatchState } from '@/rules/eightBall';
import { canPlaceBall } from '@/rules/placement';

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 10;

export type CpuPlan = { placement: Vec2 | null; strike: Strike };

type Candidate = { direction: Vec2; power: number; score: number };

const NO_SPIN = { side: 0, vertical: 0 };
const SLIDE_DECELERATION = SLIDING_FRICTION * GRAVITY;
const ROLL_DECELERATION = ROLLING_FRICTION * GRAVITY;
const SPEED_AT_POCKET = 0.35;
const SPEED_MARGIN = 1.15;
const MIN_CUT_COSINE = 0.3;
const SIDE_POCKET_MIN_ENTRY = 0.55;
const SCRATCH_LOOKAHEAD = 0.7;
const PLACEMENT_STEP = 0.12;
const TABLE_CENTER = vec(TABLE_LENGTH / 2, TABLE_WIDTH / 2);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const rotate = ({ x, y }: Vec2, angle: number) =>
  vec(x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle));

function gaussian(random: () => number) {
  const u = Math.max(random(), Number.EPSILON);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

export const aimErrorDegrees = (level: number) => 3.2 * 0.69 ** (clamp(level, 1, 10) - 1);

const powerError = (level: number) => 0.02 + 0.012 * (MAX_LEVEL - clamp(level, 1, 10));

const bestChoiceChance = (level: number) => 0.35 + 0.065 * clamp(level, 1, 10);

export function speedAfter(startSpeed: number, travel: number) {
  const slideDistance = ((12 / 49) * startSpeed ** 2) / SLIDE_DECELERATION;
  if (travel <= slideDistance) {
    return Math.sqrt(Math.max(0, startSpeed ** 2 - 2 * SLIDE_DECELERATION * travel));
  }
  const rollingSpeed = (5 / 7) * startSpeed;
  return Math.sqrt(
    Math.max(0, rollingSpeed ** 2 - 2 * ROLL_DECELERATION * (travel - slideDistance)),
  );
}

const powerForSpeed = (speed: number) =>
  (speed - MIN_SHOT_SPEED) / (MAX_SHOT_SPEED - MIN_SHOT_SPEED);

function shotPower(cueTravel: number, targetTravel: number, cutCosine: number) {
  const transfer = ((1 + BALL_RESTITUTION) / 2) * cutCosine;
  const arrives = (speed: number) =>
    speedAfter(transfer * speedAfter(speed, cueTravel), targetTravel) >= SPEED_AT_POCKET;

  if (!arrives(MAX_SHOT_SPEED)) return null;
  let low = MIN_SHOT_SPEED;
  let high = MAX_SHOT_SPEED;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (arrives(middle)) high = middle;
    else low = middle;
  }
  return clamp(powerForSpeed(high * SPEED_MARGIN), 0.05, 1);
}

export function legalTargets(balls: Ball[], state: MatchState) {
  const onTable = balls.filter((ball) => !ball.pocketed).map((ball) => ball.number);
  if (isOnEight(state, state.turn, onTable)) return [EIGHT_BALL];
  const group = state.groups[state.turn];
  return onTable.filter(
    (ball) =>
      ball !== CUE_BALL && ball !== EIGHT_BALL && (group === null || groupOf(ball) === group),
  );
}

function pathIsClear(balls: Ball[], from: Vec2, to: Vec2, ignored: number[]) {
  return balls.every(
    (ball) =>
      ball.pocketed ||
      ignored.includes(ball.number) ||
      distance(ball.position, closestPointOnSegment(ball.position, from, to)) >= 2 * BALL_RADIUS,
  );
}

function rollsIntoPocket(from: Vec2, pocket: Pocket) {
  const direction = normalize(subtract(pocket.position, from));
  for (let travel = 0; ; travel += BALL_RADIUS / 2) {
    const point = add(from, scale(direction, travel));
    if (distance(point, pocket.position) < pocket.radius) return true;
    if (travel > 0 && isBlockedByTable(point)) return false;
  }
}

function pocketEntry(pocket: Pocket, direction: Vec2) {
  const outward = subtract(pocket.position, TABLE_CENTER);
  const isSide = Math.abs(pocket.position.x - TABLE_CENTER.x) < 0.01;
  const normal = isSide
    ? vec(0, Math.sign(outward.y))
    : normalize(vec(Math.sign(outward.x), Math.sign(outward.y)));
  const facing = dot(direction, normal);
  if (isSide) return facing < SIDE_POCKET_MIN_ENTRY ? 0 : facing;
  return clamp(0.4 + facing * 0.6, 0.1, 1);
}

function scratchRisk(ghost: Vec2, cueDirection: Vec2) {
  return POCKETS.some((pocket) => {
    const end = add(ghost, scale(cueDirection, SCRATCH_LOOKAHEAD));
    return (
      distance(pocket.position, closestPointOnSegment(pocket.position, ghost, end)) <
      pocket.radius + BALL_RADIUS
    );
  });
}

function potCandidates(balls: Ball[], cue: Vec2, targets: number[]) {
  const candidates: Candidate[] = [];

  for (const number of targets) {
    const target = balls.find((ball) => ball.number === number)!;
    for (const pocket of POCKETS) {
      const toPocket = subtract(pocket.position, target.position);
      const targetTravel = Math.max(0, distance(pocket.position, target.position) - pocket.radius);
      const targetDirection = normalize(toPocket);
      const ghost = subtract(target.position, scale(targetDirection, 2 * BALL_RADIUS));
      const cueTravel = distance(cue, ghost);
      if (cueTravel < BALL_RADIUS) continue;

      const direction = normalize(subtract(ghost, cue));
      const cutCosine = dot(direction, targetDirection);
      if (cutCosine < MIN_CUT_COSINE) continue;

      const entry = pocketEntry(pocket, targetDirection);
      if (entry === 0) continue;
      if (isBlockedByTable(ghost) || !rollsIntoPocket(target.position, pocket)) continue;
      if (!pathIsClear(balls, cue, ghost, [CUE_BALL, number])) continue;
      if (!pathIsClear(balls, target.position, pocket.position, [CUE_BALL, number])) continue;

      const power = shotPower(cueTravel, targetTravel, cutCosine);
      if (power === null) continue;

      const tangent = rightOf(targetDirection);
      const cueDirection = normalize(scale(tangent, Math.sign(dot(direction, tangent)) || 1));
      const scratch = cutCosine < 0.98 && scratchRisk(ghost, cueDirection) ? 0.35 : 1;
      const score = (cutCosine ** 2 * entry * scratch) / (1 + 0.6 * cueTravel + 1.2 * targetTravel);
      candidates.push({ direction, power, score });
    }
  }

  return candidates.sort((first, second) => second.score - first.score);
}

function safetyShot(balls: Ball[], cue: Vec2, targets: number[]): Candidate {
  const byDistance = targets
    .map((number) => balls.find((ball) => ball.number === number)!)
    .sort((first, second) => distance(cue, first.position) - distance(cue, second.position));
  const reachable =
    byDistance.find((ball) => pathIsClear(balls, cue, ball.position, [CUE_BALL, ball.number])) ??
    byDistance[0];
  const direction = reachable
    ? normalize(subtract(reachable.position, cue))
    : normalize(subtract(TABLE_CENTER, cue));
  return { direction, power: 0.4, score: 0 };
}

function withCueAt(balls: Ball[], spot: Vec2) {
  return balls.map((ball) => (ball.number === CUE_BALL ? { ...ball, position: spot } : ball));
}

function placementSpots(balls: Ball[], state: MatchState) {
  const area = state.ballInHand!;
  const maxX = area === 'kitchen' ? HEAD_STRING_X : TABLE_LENGTH - BALL_RADIUS;
  const spots: Vec2[] = [];
  for (let x = BALL_RADIUS * 2; x <= maxX; x += PLACEMENT_STEP) {
    for (let y = BALL_RADIUS * 2; y <= TABLE_WIDTH - BALL_RADIUS * 2; y += PLACEMENT_STEP) {
      const spot = vec(x, y);
      if (canPlaceBall(balls, CUE_BALL, spot, area)) spots.push(spot);
    }
  }
  return spots;
}

function choosePlacement(balls: Ball[], state: MatchState, level: number, targets: number[]) {
  const cue = balls.find((ball) => ball.number === CUE_BALL)!;
  const area = state.ballInHand!;
  const current =
    !cue.pocketed && canPlaceBall(balls, CUE_BALL, cue.position, area) ? cue.position : null;
  if (level <= 3 && current) return current;

  let best: { spot: Vec2; score: number } | null = null;
  for (const spot of placementSpots(balls, state)) {
    const [top] = potCandidates(withCueAt(balls, spot), spot, targets);
    const score = top?.score ?? -1;
    if (!best || score > best.score) best = { spot, score };
  }
  return best?.spot ?? current ?? cue.position;
}

function breakShot(cue: Vec2, level: number, random: () => number): Candidate {
  const spread = (gaussian(random) * aimErrorDegrees(level) * Math.PI) / 180;
  return {
    direction: rotate(normalize(subtract(FOOT_SPOT, cue)), spread),
    power: clamp(0.8 + 0.02 * level, 0, 1),
    score: 1,
  };
}

function pickCandidate(candidates: Candidate[], level: number, random: () => number) {
  if (candidates.length === 0) return null;
  if (random() < bestChoiceChance(level)) return candidates[0];
  return candidates[Math.floor(random() * Math.min(3, candidates.length))];
}

export function planCpuShot(
  balls: Ball[],
  state: MatchState,
  level: number,
  random: () => number = Math.random,
): CpuPlan {
  const targets = legalTargets(balls, state);
  const placement =
    state.ballInHand && !state.isBreak ? choosePlacement(balls, state, level, targets) : null;
  const table = placement ? withCueAt(balls, placement) : balls;
  const cue = table.find((ball) => ball.number === CUE_BALL)!.position;

  if (state.isBreak) {
    const shot = breakShot(cue, level, random);
    return {
      placement,
      strike: { direction: shot.direction, power: shot.power, tipOffset: NO_SPIN },
    };
  }

  const chosen =
    pickCandidate(potCandidates(table, cue, targets), level, random) ??
    safetyShot(table, cue, targets);
  const angleError = (gaussian(random) * aimErrorDegrees(level) * Math.PI) / 180;
  const power = clamp(chosen.power * (1 + gaussian(random) * powerError(level)), 0.05, 1);

  return {
    placement,
    strike: { direction: rotate(chosen.direction, angleError), power, tipOffset: NO_SPIN },
  };
}
