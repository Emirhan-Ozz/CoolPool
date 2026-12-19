import { noHighlights } from '@/achievements/achievementRules';
import type { Database } from '@/db/database';
import { initializeDatabase } from '@/db/initializeDatabase';
import { createRepositories, type Repositories } from '@/db/repositories';
import type { FinishedMatch, MatchPlayerStats } from '@/db/repositories/matchRepository';
import { createTestDatabase } from '@/db/__tests__/createTestDatabase';

import { saveMatchResult } from './saveMatchResult';

let db: Database;
let repositories: Repositories;
let ada: number;
let can: number;
let matchTime = 1_000;

const stats = (playerId: number, overrides: Partial<MatchPlayerStats> = {}) => ({
  playerId,
  ballGroup: null,
  ballsPotted: 0,
  fouls: 1,
  shots: 4,
  breakPots: 0,
  longestRun: 0,
  ...overrides,
});

function finishedMatch(winnerId: number, overrides: Partial<FinishedMatch> = {}): FinishedMatch {
  matchTime += 1_000;
  return {
    winnerId,
    winReason: 'eight_potted',
    startedAt: matchTime,
    endedAt: matchTime + 500,
    durationSec: 90,
    playerStats: [stats(ada), stats(can)],
    shots: [],
    ...overrides,
  };
}

const play = (winnerId: number, overrides: Partial<FinishedMatch> = {}) =>
  saveMatchResult(repositories, finishedMatch(winnerId, overrides), noHighlights());

beforeEach(async () => {
  db = createTestDatabase();
  await initializeDatabase(db);
  repositories = createRepositories(db);
  ada = await repositories.players.create({ name: 'Ada', avatarKey: 'cat', color: '#ff2bd6' });
  can = await repositories.players.create({ name: 'Can', avatarKey: 'owl', color: '#22d3ee' });
});

it('saves the match and reports achievements unlocked for the first time', async () => {
  const first = await play(ada, { playerStats: [stats(ada), stats(can, { breakPots: 1 })] });
  expect(first.unlocked).toEqual([
    { playerId: ada, key: 'first_win' },
    { playerId: ada, key: 'first_match' },
    { playerId: ada, key: 'quick_win' },
    { playerId: can, key: 'break_pot' },
    { playerId: can, key: 'first_match' },
  ]);

  const second = await play(ada);
  expect(second.unlocked).toEqual([]);
  expect(await repositories.matches.getById(second.matchId)).toMatchObject({ winnerId: ada });
});

it('unlocks the streak achievement on the third win in a row', async () => {
  await play(ada);
  await play(ada);
  const third = await play(ada);

  expect(third.unlocked).toEqual([
    { playerId: ada, key: 'win_streak_3' },
    { playerId: ada, key: 'three_matches' },
    { playerId: can, key: 'three_matches' },
  ]);
  const unlockedInMatch = await repositories.achievements.listForMatch(third.matchId);
  expect(unlockedInMatch.map(({ key }) => key)).toEqual([
    'win_streak_3',
    'three_matches',
    'three_matches',
  ]);
});
