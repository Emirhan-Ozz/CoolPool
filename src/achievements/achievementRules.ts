import type { FinishedMatch } from '@/db/repositories/matchRepository';
import type { AchievementKey } from '@/db/seedAchievements';
import { EIGHT_BALL } from '@/physics/ball';
import type { PhysicsEvent } from '@/physics/simulation';
import type { Strike } from '@/physics/strike';
import type { MatchState } from '@/rules/eightBall';

export const DRAW_THRESHOLD = -0.3;
const TABLE_RUN_BALLS = 8;

export type MatchHighlights = {
  drawPot: [boolean, boolean];
  bankEight: boolean;
  tableRun: boolean;
};

export type PlayerHistory = { matches: number; currentStreak: number };

export const noHighlights = (): MatchHighlights => ({
  drawPot: [false, false],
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

  const drawPot = [...highlights.drawPot] as MatchHighlights['drawPot'];
  if (legalPots > 0 && strike.tipOffset.vertical <= DRAW_THRESHOLD) drawPot[player] = true;

  return {
    drawPot,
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
    const earned: Record<AchievementKey, boolean> = {
      first_win: isWinner,
      break_pot: stats.breakPots > 0,
      clean_match: isWinner && stats.fouls === 0,
      win_streak_3: history[index].currentStreak >= 3,
      table_run: isWinner && highlights.tableRun,
      ten_matches: history[index].matches >= 10,
      bank_eight: isWinner && highlights.bankEight,
      draw_pot: highlights.drawPot[index],
    };
    return (Object.keys(earned) as AchievementKey[]).filter((key) => earned[key]);
  }) as [AchievementKey[], AchievementKey[]];
}
