import { useCallback } from 'react';

import { useSettings } from '@/settings/SettingsProvider';

import { translate, type TranslationKey, type TranslationParams } from './translate';

export function useTranslation() {
  const { language } = useSettings().settings;

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(language, key, params),
    [language],
  );

  return { t, language };
}
