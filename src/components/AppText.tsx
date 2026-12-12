import { StyleSheet, Text, type TextProps } from 'react-native';

import { useTheme } from '@/theme/useTheme';

type AppTextProps = TextProps & {
  variant?: 'title' | 'heading' | 'label' | 'body' | 'caption';
  color?: string;
};

export function AppText({ variant = 'body', color, style, ...props }: AppTextProps) {
  const theme = useTheme();
  const defaultColor = variant === 'caption' ? theme.muted : theme.text;

  return <Text {...props} style={[styles[variant], { color: color ?? defaultColor }, style]} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 24, lineHeight: 32, fontWeight: '800' },
  heading: { fontSize: 18, lineHeight: 26, fontWeight: '700' },
  label: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24 },
  caption: { fontSize: 14, lineHeight: 20 },
});
