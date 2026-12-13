import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { LANGUAGE_LABELS, LANGUAGES } from '@/i18n/translate';
import { useTheme } from '@/theme/useTheme';

import { useSettings } from './SettingsProvider';

export function LanguagePicker() {
  const theme = useTheme();
  const { settings, updateSetting } = useSettings();

  return (
    <View
      style={[styles.group, { backgroundColor: theme.surface, borderColor: theme.border }]}
      accessibilityRole="radiogroup"
    >
      {LANGUAGES.map((language) => {
        const isSelected = language === settings.language;

        return (
          <Pressable
            key={language}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => updateSetting('language', language)}
            style={[styles.option, isSelected && { backgroundColor: theme.accent }]}
          >
            <AppText variant="label" color={isSelected ? theme.onAccent : theme.text}>
              {LANGUAGE_LABELS[language]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', borderWidth: 1, borderRadius: 16, padding: 4, gap: 4 },
  option: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
