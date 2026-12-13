import { getRandomBytes } from 'expo-crypto';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useRepositories } from '@/db/DatabaseProvider';
import type { PlayerInput } from '@/db/repositories/playerRepository';

import { logIn as checkLogIn, registerAccount } from './accounts';
import { SALT_BYTES } from './password';

const SESSION_KEY = 'session_player_id';

type SessionContextValue = {
  accountId: number | null;
  logIn: (name: string, password: string) => Promise<boolean>;
  register: (player: PlayerInput, password: string) => Promise<void>;
  logOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const repositories = useRepositories();
  const [accountId, setAccountId] = useState<number | null | undefined>(undefined);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const restore = async () => {
      const stored = Number((await repositories.settings.getAll())[SESSION_KEY]);
      const valid = Number.isInteger(stored) && (await repositories.accounts.isAccount(stored));
      setAccountId(valid ? stored : null);
    };
    restore().catch((reason: unknown) => setError(reason ?? new Error('Session failed')));
  }, [repositories]);

  const startSession = useCallback(
    async (id: number) => {
      await repositories.settings.set(SESSION_KEY, String(id));
      setAccountId(id);
    },
    [repositories],
  );

  const logIn = useCallback(
    async (name: string, password: string) => {
      const id = await checkLogIn(repositories, name, password);
      if (id === null) return false;
      await startSession(id);
      return true;
    },
    [repositories, startSession],
  );

  const register = useCallback(
    async (player: PlayerInput, password: string) => {
      const id = await registerAccount(repositories, player, password, getRandomBytes(SALT_BYTES));
      await startSession(id);
    },
    [repositories, startSession],
  );

  const logOut = useCallback(async () => {
    await repositories.settings.remove(SESSION_KEY);
    setAccountId(null);
  }, [repositories]);

  const value = useMemo(
    () => (accountId === undefined ? null : { accountId, logIn, register, logOut }),
    [accountId, logIn, register, logOut],
  );

  if (error) throw error;
  if (!value) return null;
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const context = use(SessionContext);
  if (!context) throw new Error('useSession must be used inside SessionProvider');
  return context;
}
