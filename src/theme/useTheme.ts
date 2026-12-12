import { useSettings } from '@/settings/SettingsProvider';

import { themes } from './themes';

export function useTheme() {
  return themes[useSettings().settings.theme];
}
