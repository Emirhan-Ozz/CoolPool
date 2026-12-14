import { parseSettings } from './settings';

it('uses neon and the device language on first launch', () => {
  expect(parseSettings({}, 'en')).toEqual({
    theme: 'neon',
    language: 'en',
    sound: true,
    haptics: true,
    aimAssist: true,
  });
});

it('reads stored values and ignores unknown ones', () => {
  const stored = { theme: 'unknown', language: 'tr', sound: 'false' };

  expect(parseSettings(stored, 'en')).toMatchObject({
    theme: 'neon',
    language: 'tr',
    sound: false,
  });
});

it('keeps the classic table theme', () => {
  expect(parseSettings({ theme: 'classic' }, 'tr').theme).toBe('classic');
});
