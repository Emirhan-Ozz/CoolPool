import type { FinishedMatch } from '@/db/repositories/matchRepository';
import type { AchievementKey } from '@/db/seedAchievements';
import { EIGHT_BALL } from '@/physics/ball';
import type { PhysicsEvent } from '@/physics/simulation';
import type { Strike } from '@/physics/strike';
import type { MatchState } from '@/rules/eightBall';

export const DRAW_THRESHOLD = -0.3;
export const FOLLOW_THRESHOLD = 0.3;
export const SIDE_THRESHOLD = 0.3;
const TABLE_RUN_BALLS = 8;
const QUICK_WIN_SEC = 600;

export type MatchHighlights = {
  drawPot: [boolean, boolean];
  followPot: [boolean, boolean];
  sidePot: [boolean, boolean];
  bankEight: boolean;
  tableRun: boolean;
};

export type PlayerHistory = { matches: number; currentStreak: number };

export const noHighlights = (): MatchHighlights => ({
  drawPot: [false, false],
  followPot: [false, false],
  sidePot: [false, false],
  bankEight: false,
  tableRun: false,
});

function eightBankedIn(events: PhysicsEvent[]) {
  const pocketIndex = events.findIndex(
    (event) => event.type === 'pocketed' && event.ball === EIGHT_BALL,
  );
  return events
    .slice(0, Math.max(0, pocketIndex))
    .some((event) => event.type === 'cushionHit' && event.ball === EIGHT_BALL);
}

export function collectHighlights(
  highlights: MatchHighlights,
  before: MatchState,
  after: MatchState,
  strike: Strike,
  events: PhysicsEvent[],
): MatchHighlights {
  const player = before.turn;
  const legalPots = after.stats[player].ballsPotted - before.stats[player].ballsPotted;
  const wonByEight = after.winner === player && after.winReason === 'eight_potted';

  const { side, vertical } = strike.tipOffset;
  const mark = (marks: [boolean, boolean], hit: boolean) => {
    const next = [...marks] as [boolean, boolean];
    if (legalPots > 0 && hit) next[player] = true;
    return next;
  };

  return {
    drawPot: mark(highlights.drawPot, vertical <= DRAW_THRESHOLD),
    followPot: mark(highlights.followPot, vertical >= FOLLOW_THRESHOLD),
    sidePot: mark(highlights.sidePot, Math.abs(side) >= SIDE_THRESHOLD),
    bankEight: highlights.bankEight || (wonByEight && eightBankedIn(events)),
    tableRun:
      highlights.tableRun || (wonByEight && before.currentRun + legalPots >= TABLE_RUN_BALLS),
  };
}

export function earnedAchievements(
  match: FinishedMatch,
  highlights: MatchHighlights,
  history: [PlayerHistory, PlayerHistory],
) {
  return match.playerStats.map((stats, index) => {
    const isWinner = stats.playerId === match.winnerId;
    const ownShots = match.shots.filter((shot) => shot.playerId === stats.playerId);
    const earned: Record<AchievementKey, boolean> = {
      first_win: isWinner,
      break_pot: stats.breakPots > 0,
      clean_match: isWinner && stats.fouls === 0,
      win_streak_3: history[index].currentStreak >= 3,
      table_run: isWinner && highlights.tableRun,
      ten_matches: history[index].matches >= 10,
      bank_eight: isWinner && highlights.bankEight,
      draw_pot: highlights.drawPot[index],
      first_match: history[index].matches >= 1,
      first_pot: stats.ballsPotted >= 1,
      double_pot: ownShots.some((shot) => shot.pottedCount >= 2 && shot.foulType === null),
      run_three: stats.longestRun >= 3,
      five_pots: stats.ballsPotted >= 5,
      follow_pot: highlights.followPot[index],
      side_pot: highlights.sidePot[index],
      quick_win: isWinner && match.durationSec < QUICK_WIN_SEC,
      three_matches: history[index].matches >= 3,
      break_and_run:
        isWinner &&
        match.winReason === 'eight_potted' &&
        match.shots.length > 0 &&
        ownShots.length === match.shots.length,
    };
    return (Object.keys(earned) as AchievementKey[]).filter((key) => earned[key]);
  }) as [AchievementKey[], AchievementKey[]];
}
