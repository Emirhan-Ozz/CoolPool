import en from './en.json';
import tr from './tr.json';

export const LANGUAGES = ['tr', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];
export type TranslationKey = keyof typeof tr;
export type TranslationParams = Record<string, string | number>;

export const LANGUAGE_LABELS: Record<Language, string> = { tr: 'Türkçe', en: 'English' };

const translations: Record<Language, Record<TranslationKey, string>> = { tr, en };

export function translate(language: Language, key: TranslationKey, params: TranslationParams = {}) {
  return translations[language][key].replace(/\{(\w+)\}/g, (placeholder, name) =>
    String(params[name] ?? placeholder),
  );
}
