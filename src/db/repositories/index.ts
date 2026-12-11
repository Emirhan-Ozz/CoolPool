import type { Database } from '../database';
import { createAchievementRepository } from './achievementRepository';
import { createMatchRepository } from './matchRepository';
import { createPlayerRepository } from './playerRepository';
import { createSettingsRepository } from './settingsRepository';
import { createStatsRepository } from './statsRepository';

export function createRepositories(db: Database) {
  return {
    players: createPlayerRepository(db),
    matches: createMatchRepository(db),
    stats: createStatsRepository(db),
    achievements: createAchievementRepository(db),
    settings: createSettingsRepository(db),

    async deletePlayersAndMatches() {
      await db.withTransactionAsync(async () => {
        await db.execAsync('DELETE FROM matches; DELETE FROM players;');
      });
    },
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
