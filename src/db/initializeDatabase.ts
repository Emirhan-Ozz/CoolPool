import type { Database } from './database';
import { runMigrations } from './migrations';
import { seedAchievements } from './seedAchievements';

export async function initializeDatabase(db: Database) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.execAsync('PRAGMA foreign_keys = ON');
  await runMigrations(db);
  await seedAchievements(db);
}
