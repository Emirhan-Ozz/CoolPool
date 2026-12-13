import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

export const MIN_PASSWORD_LENGTH = 4;
export const SALT_BYTES = 16;
const ITERATIONS = 2000;
const KEY_BYTES = 32;

export type PasswordRecord = { hash: string; salt: string };

async function derive(password: string, salt: Uint8Array) {
  const key = await pbkdf2Async(sha256, utf8ToBytes(password), salt, {
    c: ITERATIONS,
    dkLen: KEY_BYTES,
  });
  return bytesToHex(key);
}

export async function createPasswordRecord(
  password: string,
  salt: Uint8Array,
): Promise<PasswordRecord> {
  return { hash: await derive(password, salt), salt: bytesToHex(salt) };
}

export async function verifyPassword(password: string, record: PasswordRecord) {
  const hash = await derive(password, hexToBytes(record.salt));
  if (hash.length !== record.hash.length) return false;
  let difference = 0;
  for (let i = 0; i < hash.length; i++) {
    difference |= hash.charCodeAt(i) ^ record.hash.charCodeAt(i);
  }
  return difference === 0;
}
