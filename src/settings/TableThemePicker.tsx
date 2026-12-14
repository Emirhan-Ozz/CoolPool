import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { THEME_NAMES, themes } from '@/theme/themes';
import { useTheme } from '@/theme/useTheme';

import { useSettings } from './SettingsProvider';

const CHIP = 34;

export function TableThemePicker() {
  const current = useTheme();
  const { settings, updateSetting } = useSettings();

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {THEME_NAMES.map((name) => {
        const { label, table } = themes[name];
        const isSelected = name === settings.theme;

        return (
          <Pressable
            key={name}
            accessibilityRole="radio"
            accessibilityLabel={label}
            accessibilityState={{ selected: isSelected }}
            hitSlop={4}
            onPress={() => updateSetting('theme', name)}
            style={styles.option}
          >
            <View
              style={[styles.ring, { borderColor: isSelected ? current.active : 'transparent' }]}
            >
              <View
                style={[styles.table, { backgroundColor: table.cloth, borderColor: table.rail }]}
              >
                <View style={[styles.pocket, { backgroundColor: table.pocket }]} />
              </View>
            </View>
            <AppText
              variant="caption"
              numberOfLines={1}
              color={isSelected ? current.text : current.muted}
              style={styles.label}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  option: { flex: 1, alignItems: 'center', gap: 2 },
  ring: { padding: 2, borderWidth: 2, borderRadius: 10 },
  table: {
    width: CHIP,
    height: CHIP * 0.62,
    borderRadius: 5,
    borderWidth: 4,
    alignItems: 'flex-end',
  },
  pocket: { width: 5, height: 5, borderRadius: 2.5, marginTop: -2, marginRight: -2 },
  label: { fontSize: 10, lineHeight: 13 },
});
