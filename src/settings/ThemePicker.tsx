import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { THEME_NAMES, themes } from '@/theme/themes';

import { useSettings } from './SettingsProvider';

export function ThemePicker() {
  const { settings, updateSetting } = useSettings();

  return (
    <View style={styles.grid}>
      {THEME_NAMES.map((name) => {
        const theme = themes[name];
        const isSelected = name === settings.theme;

        return (
          <Pressable
            key={name}
            accessibilityRole="radio"
            accessibilityLabel={theme.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => updateSetting('theme', name)}
            style={[
              styles.option,
              {
                backgroundColor: theme.surface,
                borderColor: isSelected ? theme.active : theme.border,
              },
              isSelected && { boxShadow: `0 0 16px ${theme.glow}` },
            ]}
          >
            <AppText variant="label" color={theme.text}>
              {theme.label}
            </AppText>
            <View style={styles.swatches}>
              {[theme.accent, theme.surfaceRaised, theme.success, theme.warning].map((color) => (
                <View key={color} style={[styles.swatch, { backgroundColor: color }]} />
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  option: { flexGrow: 1, flexBasis: '45%', gap: 10, padding: 16, borderWidth: 2, borderRadius: 16 },
  swatches: { flexDirection: 'row', gap: 6 },
  swatch: { width: 20, height: 20, borderRadius: 10 },
});
