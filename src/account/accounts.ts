import type { Repositories } from '@/db/repositories';
import type { PlayerInput } from '@/db/repositories/playerRepository';

import { createPasswordRecord, verifyPassword } from './password';

export async function registerAccount(
  { accounts }: Repositories,
  player: PlayerInput,
  password: string,
  salt: Uint8Array,
) {
  return accounts.register(player, await createPasswordRecord(password, salt));
}

export async function logIn({ accounts }: Repositories, name: string, password: string) {
  const stored = await accounts.findByName(name);
  if (!stored) return null;
  return (await verifyPassword(password, stored)) ? stored.id : null;
}
