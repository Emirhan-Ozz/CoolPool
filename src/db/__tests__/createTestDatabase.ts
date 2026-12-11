import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { Database } from '../database';

export function createTestDatabase() {
  const sqlite = new DatabaseSync(':memory:');

  const adapter = {
    async execAsync(sql: string) {
      sqlite.exec(sql);
    },
    async runAsync(sql: string, params: SQLInputValue[] = []) {
      const { lastInsertRowid, changes } = sqlite.prepare(sql).run(...params);
      return { lastInsertRowId: Number(lastInsertRowid), changes: Number(changes) };
    },
    async getAllAsync(sql: string, params: SQLInputValue[] = []) {
      return sqlite
        .prepare(sql)
        .all(...params)
        .map((row) => ({ ...row }));
    },
    async getFirstAsync(sql: string, params: SQLInputValue[] = []) {
      const row = sqlite.prepare(sql).get(...params);
      return row ? { ...row } : null;
    },
    async withTransactionAsync(task: () => Promise<void>) {
      sqlite.exec('BEGIN');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  return adapter as unknown as Database;
}
