import type { PasswordRecord } from '@/account/password';

import type { Database } from '../database';
import type { PlayerInput } from './playerRepository';

export type StoredAccount = { id: number } & PasswordRecord;

export function createAccountRepository(db: Database) {
  return {
    async register({ name, avatarKey, color }: PlayerInput, password: PasswordRecord) {
      const result = await db.runAsync(
        `INSERT INTO players (name, avatar_key, color, created_at, password_hash, password_salt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name.trim(), avatarKey, color, Date.now(), password.hash, password.salt],
      );
      return result.lastInsertRowId;
    },

    findByName(name: string) {
      return db.getFirstAsync<StoredAccount>(
        `SELECT id, password_hash AS hash, password_salt AS salt
         FROM players
         WHERE name = ? AND deleted_at IS NULL AND password_hash IS NOT NULL`,
        [name.trim()],
      );
    },

    async isAccount(playerId: number) {
      const row = await db.getFirstAsync(
        `SELECT 1 FROM players
         WHERE id = ? AND deleted_at IS NULL AND password_hash IS NOT NULL`,
        [playerId],
      );
      return row !== null;
    },
  };
}
