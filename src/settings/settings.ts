import { LANGUAGES, type Language } from '@/i18n/translate';
import { THEME_NAMES, type ThemeName } from '@/theme/themes';

export type Settings = {
  theme: ThemeName;
  language: Language;
  sound: boolean;
  haptics: boolean;
  aimAssist: boolean;
};

type StoredSettings = Record<string, string | undefined>;

function parseOption<T extends string>(
  value: string | undefined,
  options: readonly T[],
  fallback: T,
): T {
  return options.find((option) => option === value) ?? fallback;
}

function parseBoolean(value: string | undefined, fallback: boolean) {
  return value === undefined ? fallback : value === 'true';
}

export function parseSettings(stored: StoredSettings, deviceLanguage: Language): Settings {
  return {
    theme: parseOption(stored.theme, THEME_NAMES, 'neon'),
    language: parseOption(stored.language, LANGUAGES, deviceLanguage),
    sound: parseBoolean(stored.sound, true),
    haptics: parseBoolean(stored.haptics, true),
    aimAssist: parseBoolean(stored.aimAssist, true),
  };
}
