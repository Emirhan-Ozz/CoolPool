import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import type { TranslationKey } from '@/i18n/translate';
import { useTranslation } from '@/i18n/useTranslation';
import type { PlayerStats } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

type StatsRow = { label: TranslationKey; value: (stats: PlayerStats) => number };

const ROWS: StatsRow[] = [
  { label: 'summary.potted', value: (stats) => stats.ballsPotted },
  { label: 'summary.shots', value: (stats) => stats.shots },
  { label: 'summary.fouls', value: (stats) => stats.fouls },
  { label: 'summary.breakPots', value: (stats) => stats.breakPots },
  { label: 'summary.bestRun', value: (stats) => stats.longestRun },
];

type MatchStatsTableProps = {
  names: [string, string];
  stats: [PlayerStats, PlayerStats];
  highlight?: number;
};

export function MatchStatsTable({ names, stats, highlight }: MatchStatsTableProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const nameColor = (index: number) => (index === highlight ? theme.accent : theme.text);

  return (
    <View accessibilityRole="summary" style={[styles.table, { borderColor: theme.border }]}>
      <View style={[styles.row, { borderColor: theme.border }]}>
        <View style={styles.labelCell} />
        {names.map((name, index) => (
          <AppText
            key={index}
            variant="label"
            numberOfLines={1}
            color={nameColor(index)}
            style={styles.valueCell}
          >
            {name}
          </AppText>
        ))}
      </View>
      {ROWS.map((row) => (
        <View key={row.label} style={[styles.row, { borderColor: theme.border }]}>
          <AppText variant="caption" style={styles.labelCell}>
            {t(row.label)}
          </AppText>
          {stats.map((playerStats, index) => (
            <AppText key={index} style={styles.valueCell}>
              {row.value(playerStats)}
            </AppText>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  labelCell: { flex: 1.4 },
  valueCell: { flex: 1, textAlign: 'center' },
});
