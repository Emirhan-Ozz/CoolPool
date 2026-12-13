import { createPasswordRecord, verifyPassword } from './password';

const salt = new Uint8Array(16).map((_, index) => index * 7);

it('accepts the right password and rejects others', async () => {
  const record = await createPasswordRecord('cue-ball', salt);

  expect(record.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(record.hash).not.toContain('cue-ball');
  await expect(verifyPassword('cue-ball', record)).resolves.toBe(true);
  await expect(verifyPassword('cue-bal', record)).resolves.toBe(false);
  await expect(verifyPassword('', record)).resolves.toBe(false);
});

it('gives different hashes for the same password with a different salt', async () => {
  const first = await createPasswordRecord('cue-ball', salt);
  const second = await createPasswordRecord(
    'cue-ball',
    salt.map((byte) => byte + 1),
  );

  expect(first.hash).not.toBe(second.hash);
});
