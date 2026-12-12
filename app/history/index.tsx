import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { useTranslation } from '@/i18n/useTranslation';
import { MatchSummaryRow } from '@/match/MatchSummaryRow';

function EmptyHistory() {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon="history"
      title={t('history.empty.title')}
      description={t('history.empty.description')}
    >
      <View style={styles.emptyAction}>
        <Button
          label={t('menu.newMatch')}
          icon="billiards"
          onPress={() => router.replace('/match/new')}
        />
      </View>
    </EmptyState>
  );
}

export default function HistoryScreen() {
  const { t } = useTranslation();
  const { matches } = useRepositories();
  const recent = useFocusedQuery(matches.listRecent);

  return (
    <Screen title={t('history.title')}>
      <FlatList
        data={recent}
        keyExtractor={(match) => String(match.id)}
        renderItem={({ item }) => <MatchSummaryRow match={item} />}
        ListEmptyComponent={recent && EmptyHistory}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16, gap: 12 },
  emptyAction: { alignSelf: 'stretch', marginTop: 8 },
});
