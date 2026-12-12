import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import type { Player } from '@/db/repositories/playerRepository';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

function PlayerRow({ player }: { player: Player }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('players.open', { name: player.name })}
      onPress={() => router.push(`/profile/${player.id}`)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Avatar avatarKey={player.avatarKey} color={player.color} />
      <AppText variant="label" style={styles.name}>
        {player.name}
      </AppText>
      <Icon name="chevron-right" size={22} color={theme.muted} />
    </Pressable>
  );
}

function EmptyPlayers() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <Icon name="account-group" size={56} color={theme.muted} />
      <AppText variant="heading">{t('players.empty.title')}</AppText>
      <AppText color={theme.muted} style={styles.emptyDescription}>
        {t('players.empty.description')}
      </AppText>
    </View>
  );
}

export default function PlayersScreen() {
  const { t } = useTranslation();
  const { players: repository } = useRepositories();
  const players = useFocusedQuery(repository.list);

  return (
    <Screen title={t('players.title')}>
      <FlatList
        data={players}
        keyExtractor={(player) => String(player.id)}
        renderItem={({ item }) => <PlayerRow player={item} />}
        ListEmptyComponent={players && EmptyPlayers}
        contentContainerStyle={styles.list}
      />
      <View style={styles.footer}>
        <Button label={t('players.add')} icon="plus" onPress={() => router.push('/players/new')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderWidth: 1,
    borderRadius: 16,
  },
  name: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyDescription: { textAlign: 'center' },
  footer: { padding: 16 },
});
