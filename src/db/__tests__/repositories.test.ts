import type { Database } from '../database';
import { initializeDatabase } from '../initializeDatabase';
import { createRepositories, type Repositories } from '../repositories';
import type { FinishedMatch, MatchPlayerStats } from '../repositories/matchRepository';
import { createTestDatabase } from './createTestDatabase';

let db: Database;
let repositories: Repositories;
let ada: number;
let can: number;
let matchTime = 1_000;

const addPlayer = (name: string) =>
  repositories.players.create({ name, avatarKey: 'cat', color: '#ff2bd6' });

function playerStats(playerId: number, overrides: Partial<MatchPlayerStats> = {}) {
  return {
    playerId,
    ballGroup: null,
    ballsPotted: 0,
    fouls: 0,
    shots: 0,
    breakPots: 0,
    longestRun: 0,
    ...overrides,
  };
}

function finishedMatch(winnerId: number, overrides: Partial<FinishedMatch> = {}): FinishedMatch {
  matchTime += 1_000;
  return {
    winnerId,
    winReason: 'eight_potted',
    startedAt: matchTime,
    endedAt: matchTime + 500,
    durationSec: 120,
    playerStats: [playerStats(ada), playerStats(can)],
    shots: [],
    ...overrides,
  };
}

beforeEach(async () => {
  db = createTestDatabase();
  await initializeDatabase(db);
  repositories = createRepositories(db);
  ada = await addPlayer('Ada');
  can = await addPlayer('Can');
});

describe('initializeDatabase', () => {
  it('can run again without losing data or duplicating achievements', async () => {
    await initializeDatabase(db);

    expect(await repositories.players.list()).toHaveLength(2);
    expect(await repositories.achievements.listForPlayer(ada)).toHaveLength(8);
  });
});

describe('players', () => {
  it('detects taken names regardless of case and surrounding spaces', async () => {
    expect(await repositories.players.isNameTaken(' ada ')).toBe(true);
    expect(await repositories.players.isNameTaken('ada', ada)).toBe(false);
    await expect(addPlayer('ADA')).rejects.toThrow(/UNIQUE/);
  });

  it('updates a player', async () => {
    await repositories.players.update(ada, { name: 'Ada L.', avatarKey: 'dog', color: '#ffffff' });

    expect(await repositories.players.getById(ada)).toEqual({
      id: ada,
      name: 'Ada L.',
      avatarKey: 'dog',
      color: '#ffffff',
    });
  });

  it('keeps match history of a deleted player and frees the name', async () => {
    await repositories.matches.save(finishedMatch(ada));
    await repositories.players.remove(ada);

    expect((await repositories.players.list()).map(({ name }) => name)).toEqual(['Can']);
    expect((await repositories.matches.listRecent())[0].player1Name).toBe('Ada');
    await expect(addPlayer('Ada')).resolves.toBeGreaterThan(can);
  });
});

describe('matches', () => {
  it('saves a match with stats and shots', async () => {
    const id = await repositories.matches.save(
      finishedMatch(can, {
        winReason: 'eight_early',
        playerStats: [
          playerStats(ada, { ballGroup: 'solid', ballsPotted: 3, shots: 5, fouls: 1 }),
          playerStats(can, { ballGroup: 'stripe', ballsPotted: 4, shots: 6 }),
        ],
        shots: [
          { playerId: ada, pottedCount: 1, foulType: null },
          { playerId: can, pottedCount: 0, foulType: 'scratch' },
        ],
      }),
    );

    expect(await repositories.matches.getById(id)).toMatchObject({
      player1Name: 'Ada',
      player2Name: 'Can',
      winnerId: can,
      winReason: 'eight_early',
    });
    expect(await repositories.matches.getPlayerStats(id)).toEqual([
      playerStats(ada, { ballGroup: 'solid', ballsPotted: 3, shots: 5, fouls: 1 }),
      playerStats(can, { ballGroup: 'stripe', ballsPotted: 4, shots: 6 }),
    ]);
    expect((await repositories.matches.getShots(id))[1].foulType).toBe('scratch');
  });

  it('lists only the matches of one player, newest first', async () => {
    const bora = await addPlayer('Bora');
    const first = await repositories.matches.save(finishedMatch(ada));
    await repositories.matches.save(
      finishedMatch(bora, { playerStats: [playerStats(can), playerStats(bora)] }),
    );
    const last = await repositories.matches.save(finishedMatch(can));

    const adaMatches = await repositories.matches.listForPlayer(ada);
    expect(adaMatches.map(({ id }) => id)).toEqual([last, first]);
    expect(adaMatches[0]).toMatchObject({ player1Avatar: 'cat', player1Color: '#ff2bd6' });
  });

  it('rolls back the whole match when one part is invalid', async () => {
    const unknownPlayer = 999;
    const invalid = finishedMatch(ada, {
      shots: [{ playerId: unknownPlayer, pottedCount: 0, foulType: null }],
    });

    await expect(repositories.matches.save(invalid)).rejects.toThrow(/FOREIGN KEY/);
    expect(await repositories.matches.listRecent()).toEqual([]);
  });
});

describe('stats', () => {
  it('ranks players by wins and includes players without matches', async () => {
    await addPlayer('Ece');
    const stats: FinishedMatch['playerStats'] = [
      playerStats(ada, { ballsPotted: 7, fouls: 1 }),
      playerStats(can, { ballsPotted: 2, fouls: 2 }),
    ];
    await repositories.matches.save(finishedMatch(ada, { playerStats: stats }));
    await repositories.matches.save(finishedMatch(ada, { playerStats: stats }));
    await repositories.matches.save(finishedMatch(can, { playerStats: stats }));

    const leaderboard = await repositories.stats.getLeaderboard();

    expect(leaderboard.map(({ name }) => name)).toEqual(['Ada', 'Can', 'Ece']);
    expect(leaderboard[0]).toMatchObject({
      matches: 3,
      wins: 2,
      winRate: 67,
      ballsPotted: 21,
      averageFouls: 1,
    });
    expect(leaderboard[2]).toMatchObject({ matches: 0, wins: 0, winRate: 0, averageFouls: 0 });
  });

  it('returns zeros for a player without matches', async () => {
    expect(await repositories.stats.getPlayerTotals(ada)).toMatchObject({
      matches: 0,
      winRate: 0,
      potsPerShot: 0,
    });
    expect(await repositories.stats.getWinStreaks(ada)).toEqual({ current: 0, longest: 0 });
  });

  it('calculates current and longest win streaks', async () => {
    for (const winner of [ada, ada, ada, can, ada]) {
      await repositories.matches.save(finishedMatch(winner));
    }

    expect(await repositories.stats.getWinStreaks(ada)).toEqual({ current: 1, longest: 3 });
    expect(await repositories.stats.getWinStreaks(can)).toEqual({ current: 0, longest: 1 });
  });
});

describe('achievements', () => {
  it('unlocks an achievement only once', async () => {
    const matchId = await repositories.matches.save(finishedMatch(ada));

    expect(await repositories.achievements.unlock(ada, 'first_win', matchId)).toBe(true);
    expect(await repositories.achievements.unlock(ada, 'first_win', matchId)).toBe(false);

    const unlocked = (await repositories.achievements.listForPlayer(ada)).filter(
      ({ unlockedAt }) => unlockedAt !== null,
    );
    expect(unlocked.map(({ key }) => key)).toEqual(['first_win']);
  });
});

describe('settings and reset', () => {
  it('overwrites a setting and keeps it when player data is deleted', async () => {
    const matchId = await repositories.matches.save(finishedMatch(ada));
    await repositories.achievements.unlock(ada, 'first_win', matchId);
    await repositories.settings.set('theme', 'aqua');
    await repositories.settings.set('theme', 'ruby');

    await repositories.deletePlayersAndMatches();

    expect(await repositories.players.list()).toEqual([]);
    expect(await repositories.matches.listRecent()).toEqual([]);
    expect(await repositories.settings.getAll()).toEqual({ theme: 'ruby' });
  });
});
