import { Pressable, StyleSheet } from 'react-native';

import { useFeedback } from '@/feedback/useFeedback';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
};

export function Button({ label, onPress, icon, variant = 'primary', disabled }: ButtonProps) {
  const theme = useTheme();
  const { vibrate } = useFeedback();
  const colors = {
    primary: { background: theme.accent, border: theme.accent, content: theme.onAccent },
    secondary: { background: theme.surfaceRaised, border: theme.border, content: theme.text },
    danger: { background: 'transparent', border: theme.warning, content: theme.warning },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      onPress={() => {
        vibrate('tap');
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.background, borderColor: colors.border },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon && <Icon name={icon} size={16} color={colors.content} />}
      <AppText variant="label" color={colors.content} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const HIT_SLOP = { top: 5, bottom: 5 };

const styles = StyleSheet.create({
  button: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: { fontSize: 13, lineHeight: 17 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
});
