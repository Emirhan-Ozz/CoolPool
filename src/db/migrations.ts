import type { Database } from './database';

const createInitialSchema = `
  CREATE TABLE players (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL COLLATE NOCASE CHECK (length(trim(name)) BETWEEN 1 AND 16),
    avatar_key TEXT NOT NULL,
    color TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    deleted_at INTEGER
  );
  CREATE UNIQUE INDEX idx_players_active_name ON players (name) WHERE deleted_at IS NULL;

  CREATE TABLE matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player1_id INTEGER NOT NULL REFERENCES players (id),
    player2_id INTEGER NOT NULL REFERENCES players (id),
    winner_id INTEGER NOT NULL REFERENCES players (id),
    win_reason TEXT NOT NULL CHECK (win_reason IN ('eight_potted', 'eight_early', 'eight_scratch')),
    started_at INTEGER NOT NULL,
    ended_at INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL CHECK (duration_sec >= 0),
    CHECK (player1_id <> player2_id),
    CHECK (winner_id IN (player1_id, player2_id))
  );
  CREATE INDEX idx_matches_player1 ON matches (player1_id);
  CREATE INDEX idx_matches_player2 ON matches (player2_id);
  CREATE INDEX idx_matches_winner ON matches (winner_id);
  CREATE INDEX idx_matches_ended_at ON matches (ended_at);

  CREATE TABLE match_player_stats (
    match_id INTEGER NOT NULL REFERENCES matches (id) ON DELETE CASCADE,
    player_id INTEGER NOT NULL REFERENCES players (id),
    ball_group TEXT CHECK (ball_group IN ('solid', 'stripe')),
    balls_potted INTEGER NOT NULL DEFAULT 0,
    fouls INTEGER NOT NULL DEFAULT 0,
    shots INTEGER NOT NULL DEFAULT 0,
    break_pots INTEGER NOT NULL DEFAULT 0,
    longest_run INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (match_id, player_id)
  );
  CREATE INDEX idx_match_player_stats_player ON match_player_stats (player_id);

  CREATE TABLE shots (
    match_id INTEGER NOT NULL REFERENCES matches (id) ON DELETE CASCADE,
    shot_no INTEGER NOT NULL,
    player_id INTEGER NOT NULL REFERENCES players (id),
    potted_count INTEGER NOT NULL DEFAULT 0,
    foul_type TEXT CHECK (foul_type IN ('scratch', 'wrong_ball', 'no_contact', 'no_rail')),
    PRIMARY KEY (match_id, shot_no)
  );

  CREATE TABLE achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    title_tr TEXT NOT NULL,
    title_en TEXT NOT NULL,
    desc_tr TEXT NOT NULL,
    desc_en TEXT NOT NULL,
    icon_key TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE player_achievements (
    player_id INTEGER NOT NULL REFERENCES players (id) ON DELETE CASCADE,
    achievement_id INTEGER NOT NULL REFERENCES achievements (id) ON DELETE CASCADE,
    match_id INTEGER REFERENCES matches (id) ON DELETE SET NULL,
    unlocked_at INTEGER NOT NULL,
    PRIMARY KEY (player_id, achievement_id)
  );

  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

const addAccountsAndComputerMatches = `
  ALTER TABLE players ADD COLUMN password_hash TEXT;
  ALTER TABLE players ADD COLUMN password_salt TEXT;

  CREATE TABLE cpu_matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_id INTEGER NOT NULL REFERENCES players (id),
    level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 10),
    player_won INTEGER NOT NULL CHECK (player_won IN (0, 1)),
    win_reason TEXT NOT NULL CHECK (win_reason IN ('eight_potted', 'eight_early', 'eight_scratch')),
    started_at INTEGER NOT NULL,
    ended_at INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL CHECK (duration_sec >= 0),
    cpu_balls_left INTEGER NOT NULL CHECK (cpu_balls_left BETWEEN 0 AND 7),
    balls_potted INTEGER NOT NULL DEFAULT 0,
    fouls INTEGER NOT NULL DEFAULT 0,
    shots INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX idx_cpu_matches_level ON cpu_matches (level, player_won, duration_sec);
  CREATE INDEX idx_cpu_matches_player ON cpu_matches (player_id);
`;

const migrations = [createInitialSchema, addAccountsAndComputerMatches];

export async function runMigrations(db: Database) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (let version = currentVersion; version < migrations.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
