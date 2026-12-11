import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { createContext, use, useMemo, type ReactNode } from 'react';

import { DATABASE_NAME } from './database';
import { initializeDatabase } from './initializeDatabase';
import { createRepositories, type Repositories } from './repositories';

const RepositoriesContext = createContext<Repositories | null>(null);

function RepositoriesProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const repositories = useMemo(() => createRepositories(db), [db]);

  return <RepositoriesContext value={repositories}>{children}</RepositoriesContext>;
}

export function DatabaseProvider({ children }: { children: ReactNode }) {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      <RepositoriesProvider>{children}</RepositoriesProvider>
    </SQLiteProvider>
  );
}

export function useRepositories() {
  const repositories = use(RepositoriesContext);
  if (!repositories) throw new Error('useRepositories must be used inside DatabaseProvider');
  return repositories;
}
