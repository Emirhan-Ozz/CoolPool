import { router } from 'expo-router';
import { useState } from 'react';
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

type PlayerOptionProps = { player: Player; order: number; onPress: () => void };

function PlayerOption({ player, order, onPress }: PlayerOptionProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const selected = order > 0;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={
        selected ? `${player.name}, ${t('match.playerNumber', { number: order })}` : player.name
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceRaised : theme.surface,
          borderColor: selected ? theme.accent : theme.border,
        },
        selected && { boxShadow: `0 0 12px ${theme.glow}` },
      ]}
    >
      <Avatar avatarKey={player.avatarKey} color={player.color} />
      <AppText variant="label" style={styles.name}>
        {player.name}
      </AppText>
      <View
        style={[
          styles.badge,
          selected
            ? { backgroundColor: theme.accent, borderColor: theme.accent }
            : { borderColor: theme.border },
        ]}
      >
        {selected && (
          <AppText variant="label" color={theme.onAccent}>
            {order}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

function NotEnoughPlayers() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.empty}>
      <Icon name="account-multiple-plus" size={56} color={theme.muted} />
      <AppText color={theme.muted} style={styles.centered}>
        {t('match.needPlayers')}
      </AppText>
      <Button label={t('players.add')} icon="plus" onPress={() => router.push('/players/new')} />
    </View>
  );
}

export default function NewMatchScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { players: repository } = useRepositories();
  const players = useFocusedQuery(repository.list);
  const [selected, setSelected] = useState<number[]>([]);

  const visibleSelection = selected.filter((id) => players?.some((player) => player.id === id));
  const [first, second] = visibleSelection;
  const breaker = players?.find((player) => player.id === first);

  const toggle = (id: number) =>
    setSelected((current) => {
      const active = current.filter((selectedId) => visibleSelection.includes(selectedId));
      if (active.includes(id)) return active.filter((selectedId) => selectedId !== id);
      return active.length < 2 ? [...active, id] : [active[0], id];
    });

  const start = () =>
    router.replace({ pathname: '/game', params: { player1: first, player2: second } });

  if (players && players.length < 2) {
    return (
      <Screen title={t('match.title')}>
        <NotEnoughPlayers />
      </Screen>
    );
  }

  return (
    <Screen title={t('match.title')}>
      <AppText color={theme.muted} style={styles.subtitle}>
        {t('match.choosePlayers')}
      </AppText>
      <FlatList
        data={players}
        keyExtractor={(player) => String(player.id)}
        renderItem={({ item }) => (
          <PlayerOption
            player={item}
            order={visibleSelection.indexOf(item.id) + 1}
            onPress={() => toggle(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
      />
      <View style={styles.footer}>
        {second !== undefined && breaker && (
          <View style={styles.order}>
            <AppText style={styles.orderText}>
              {t('match.breaksFirst', { name: breaker.name })}
            </AppText>
            <Button
              label={t('match.swap')}
              icon="swap-horizontal"
              variant="secondary"
              onPress={() => setSelected([second, first])}
            />
          </View>
        )}
        <Button
          label={t('match.start')}
          icon="billiards"
          disabled={second === undefined}
          onPress={start}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { paddingHorizontal: 16, paddingBottom: 4 },
  list: { padding: 16, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  name: { flex: 1 },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { padding: 16, gap: 12 },
  order: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  orderText: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  centered: { textAlign: 'center' },
});
