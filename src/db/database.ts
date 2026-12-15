import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'cuestrike.db';

export type Database = Pick<
  SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getAllAsync' | 'getFirstAsync' | 'withTransactionAsync'
>;
