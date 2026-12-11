import type { Database } from '../database';

export type Player = {
  id: number;
  name: string;
  avatarKey: string;
  color: string;
};

export type PlayerInput = Omit<Player, 'id'>;

const PLAYER_COLUMNS = 'id, name, avatar_key AS avatarKey, color';

export function createPlayerRepository(db: Database) {
  return {
    list() {
      return db.getAllAsync<Player>(
        `SELECT ${PLAYER_COLUMNS} FROM players WHERE deleted_at IS NULL ORDER BY name`,
      );
    },

    getById(id: number) {
      return db.getFirstAsync<Player>(`SELECT ${PLAYER_COLUMNS} FROM players WHERE id = ?`, [id]);
    },

    async isNameTaken(name: string, exceptId?: number) {
      const row = await db.getFirstAsync(
        'SELECT 1 FROM players WHERE name = ? AND deleted_at IS NULL AND id <> ?',
        [name.trim(), exceptId ?? 0],
      );
      return row !== null;
    },

    async create({ name, avatarKey, color }: PlayerInput) {
      const result = await db.runAsync(
        'INSERT INTO players (name, avatar_key, color, created_at) VALUES (?, ?, ?, ?)',
        [name.trim(), avatarKey, color, Date.now()],
      );
      return result.lastInsertRowId;
    },

    async update(id: number, { name, avatarKey, color }: PlayerInput) {
      await db.runAsync('UPDATE players SET name = ?, avatar_key = ?, color = ? WHERE id = ?', [
        name.trim(),
        avatarKey,
        color,
        id,
      ]);
    },

    async remove(id: number) {
      await db.runAsync('UPDATE players SET deleted_at = ? WHERE id = ?', [Date.now(), id]);
    },
  };
}
