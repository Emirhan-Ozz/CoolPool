import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme/useTheme';

import { useSettings } from './SettingsProvider';

type SettingSwitchProps = {
  setting: 'sound' | 'haptics' | 'aimAssist';
  label: string;
  hint?: string;
};

export function SettingSwitch({ setting, label, hint }: SettingSwitchProps) {
  const theme = useTheme();
  const { settings, updateSetting } = useSettings();

  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <AppText variant="label">{label}</AppText>
        {hint && <AppText variant="caption">{hint}</AppText>}
      </View>
      <Switch
        accessibilityLabel={label}
        value={settings[setting]}
        onValueChange={(value) => updateSetting(setting, value)}
        trackColor={{ false: theme.border, true: theme.accent }}
        thumbColor={theme.text}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12 },
  texts: { flex: 1 },
});
