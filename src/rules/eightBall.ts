import { CUE_BALL, EIGHT_BALL } from '@/physics/ball';
import type { PhysicsEvent } from '@/physics/simulation';

export type PlayerIndex = 0 | 1;
export type BallGroup = 'solid' | 'stripe';
export type FoulType = 'scratch' | 'no_contact' | 'wrong_ball' | 'no_rail';
export type WinReason = 'eight_potted' | 'eight_early' | 'eight_scratch';
export type PlacementArea = 'kitchen' | 'table';

export type PlayerStats = {
  ballsPotted: number;
  fouls: number;
  shots: number;
  breakPots: number;
  longestRun: number;
};

export type ShotRecord = { player: PlayerIndex; pottedCount: number; foul: FoulType | null };

export type MatchState = {
  turn: PlayerIndex;
  groups: [BallGroup | null, BallGroup | null];
  isBreak: boolean;
  ballInHand: PlacementArea | null;
  winner: PlayerIndex | null;
  winReason: WinReason | null;
  currentRun: number;
  stats: [PlayerStats, PlayerStats];
  shots: ShotRecord[];
};

export type ShotOutcome = {
  player: PlayerIndex;
  foul: FoulType | null;
  pocketed: number[];
  groupAssigned: BallGroup | null;
  continues: boolean;
  respotEight: boolean;
};

const emptyStats = (): PlayerStats => ({
  ballsPotted: 0,
  fouls: 0,
  shots: 0,
  breakPots: 0,
  longestRun: 0,
});

export const opponentOf = (player: PlayerIndex): PlayerIndex => (player === 0 ? 1 : 0);

export const groupOf = (ball: number): BallGroup => (ball < EIGHT_BALL ? 'solid' : 'stripe');

const otherGroup = (group: BallGroup): BallGroup => (group === 'solid' ? 'stripe' : 'solid');

export function createMatch(breaker: PlayerIndex): MatchState {
  return {
    turn: breaker,
    groups: [null, null],
    isBreak: true,
    ballInHand: 'kitchen',
    winner: null,
    winReason: null,
    currentRun: 0,
    stats: [emptyStats(), emptyStats()],
    shots: [],
  };
}

export function isOnEight(state: MatchState, player: PlayerIndex, ballsOnTable: number[]) {
  const group = state.groups[player];
  return (
    group !== null &&
    !ballsOnTable.some(
      (ball) => ball !== CUE_BALL && ball !== EIGHT_BALL && groupOf(ball) === group,
    )
  );
}

function isLegalFirstContact(state: MatchState, ballsOnTable: number[], ball: number) {
  const group = state.groups[state.turn];
  if (group === null) return ball !== EIGHT_BALL;
  if (isOnEight(state, state.turn, ballsOnTable)) return ball === EIGHT_BALL;
  return ball !== EIGHT_BALL && groupOf(ball) === group;
}

const isCueContact = (event: PhysicsEvent) =>
  event.type === 'ballHit' && (event.first === CUE_BALL || event.second === CUE_BALL);

function firstContact(events: PhysicsEvent[]) {
  const index = events.findIndex(isCueContact);
  const event = events[index];
  if (!event || event.type !== 'ballHit') return null;
  return { index, ball: event.first === CUE_BALL ? event.second : event.first };
}

function pocketedBalls(events: PhysicsEvent[]) {
  const balls: number[] = [];
  for (const event of events) {
    if (event.type === 'pocketed' && !balls.includes(event.ball)) balls.push(event.ball);
  }
  return balls;
}

function findFoul(
  state: MatchState,
  ballsOnTable: number[],
  events: PhysicsEvent[],
  pocketed: number[],
): FoulType | null {
  if (pocketed.includes(CUE_BALL)) return 'scratch';

  const contact = firstContact(events);
  if (!contact) return 'no_contact';
  if (state.isBreak) return null;
  if (!isLegalFirstContact(state, ballsOnTable, contact.ball)) return 'wrong_ball';

  const railAfterContact = events
    .slice(contact.index + 1)
    .some((event) => event.type === 'cushionHit');
  return railAfterContact || pocketed.length > 0 ? null : 'no_rail';
}

function assignGroups(state: MatchState, foul: FoulType | null, groupBalls: number[]) {
  const player = state.turn;
  if (state.isBreak || foul || state.groups[player] !== null || groupBalls.length === 0) {
    return { groups: state.groups, assigned: null };
  }

  const assigned = groupOf(groupBalls[0]);
  const groups: MatchState['groups'] =
    player === 0 ? [assigned, otherGroup(assigned)] : [otherGroup(assigned), assigned];
  return { groups, assigned };
}

function decideEight(state: MatchState, foul: FoulType | null, onEight: boolean) {
  const player = state.turn;
  if (state.isBreak) return { winner: null, winReason: null, respotEight: true };
  if (foul) return { winner: opponentOf(player), winReason: 'eight_scratch' as const };
  if (!onEight) return { winner: opponentOf(player), winReason: 'eight_early' as const };
  return { winner: player, winReason: 'eight_potted' as const };
}

export function judgeShot(state: MatchState, ballsOnTable: number[], events: PhysicsEvent[]) {
  const player = state.turn;
  const pocketed = pocketedBalls(events);
  const objectBalls = pocketed.filter((ball) => ball !== CUE_BALL);
  const groupBalls = objectBalls.filter((ball) => ball !== EIGHT_BALL);
  const eightPotted = objectBalls.includes(EIGHT_BALL);
  const foul = findFoul(state, ballsOnTable, events, pocketed);

  const eight = eightPotted
    ? decideEight(state, foul, isOnEight(state, player, ballsOnTable))
    : { winner: null, winReason: null };
  const respotEight = 'respotEight' in eight;
  const { groups, assigned } = assignGroups(state, foul, groupBalls);
  const ownGroup = groups[player];

  const legalPots = foul
    ? []
    : [
        ...groupBalls.filter((ball) => ownGroup === null || groupOf(ball) === ownGroup),
        ...(eight.winner === player ? [EIGHT_BALL] : []),
      ];
  const continues =
    !foul &&
    eight.winner === null &&
    (state.isBreak ? objectBalls.length > 0 : legalPots.length > 0);
  const run = state.currentRun + legalPots.length;

  const stats = state.stats.map((current, index) =>
    index === player
      ? {
          ballsPotted: current.ballsPotted + legalPots.length,
          fouls: current.fouls + (foul ? 1 : 0),
          shots: current.shots + 1,
          breakPots: current.breakPots + (state.isBreak ? groupBalls.length : 0),
          longestRun: Math.max(current.longestRun, run),
        }
      : current,
  ) as MatchState['stats'];

  const next: MatchState = {
    turn: continues || eight.winner !== null ? player : opponentOf(player),
    groups,
    isBreak: false,
    ballInHand: foul && eight.winner === null ? (state.isBreak ? 'kitchen' : 'table') : null,
    winner: eight.winner,
    winReason: eight.winReason,
    currentRun: continues ? run : 0,
    stats,
    shots: [...state.shots, { player, pottedCount: objectBalls.length, foul }],
  };

  const outcome: ShotOutcome = {
    player,
    foul,
    pocketed: objectBalls,
    groupAssigned: assigned,
    continues,
    respotEight,
  };
  return { state: next, outcome };
}
