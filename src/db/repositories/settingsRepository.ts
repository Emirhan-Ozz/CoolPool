import type { Database } from '../database';

export function createSettingsRepository(db: Database) {
  return {
    async getAll() {
      const rows = await db.getAllAsync<{ key: string; value: string }>(
        'SELECT key, value FROM settings',
      );
      return Object.fromEntries(rows.map(({ key, value }) => [key, value]));
    },

    async set(key: string, value: string) {
      await db.runAsync(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
        [key, value],
      );
    },

    async remove(key: string) {
      await db.runAsync('DELETE FROM settings WHERE key = ?', [key]);
    },
  };
}
