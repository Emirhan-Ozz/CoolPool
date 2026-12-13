import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSession } from '@/account/SessionProvider';
import { MAX_LEVEL, MIN_LEVEL } from '@/ai/cpuPlayer';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import type { TranslationKey } from '@/i18n/translate';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

const LEVELS = Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, index) => MIN_LEVEL + index);
const DEFAULT_LEVEL = 3;

function levelHint(level: number): TranslationKey {
  if (level <= 3) return 'cpu.levelHint.easy';
  if (level <= 6) return 'cpu.levelHint.medium';
  if (level <= 8) return 'cpu.levelHint.hard';
  return 'cpu.levelHint.master';
}

function LevelPicker({ level, onChange }: { level: number; onChange: (level: number) => void }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.levels}>
      {LEVELS.map((option) => {
        const selected = option === level;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={t('cpu.levelOption', { level: option })}
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={({ pressed }) => [
              styles.level,
              {
                backgroundColor: selected ? theme.accent : theme.surface,
                borderColor: selected ? theme.accent : theme.border,
              },
              pressed && styles.pressed,
            ]}
          >
            <AppText variant="heading" color={selected ? theme.onAccent : theme.text}>
              {option}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function CpuScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { accountId } = useSession();
  const { players } = useRepositories();
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const account = useFocusedQuery(
    useCallback(
      () => (accountId === null ? Promise.resolve(null) : players.getById(accountId)),
      [players, accountId],
    ),
  );

  if (accountId === null) {
    return (
      <Screen title={t('cpu.title')}>
        <EmptyState
          icon="account-lock"
          title={t('cpu.needAccount.title')}
          description={t('cpu.needAccount.description')}
        >
          <Button
            label={t('cpu.needAccount.action')}
            icon="login"
            onPress={() => router.push('/account')}
          />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <Screen title={t('cpu.title')}>
      <View style={styles.content}>
        <Card style={styles.player}>
          {account && <Avatar avatarKey={account.avatarKey} color={account.color} size={64} />}
          <AppText variant="label" style={styles.centered}>
            {account ? t('cpu.playingAs', { name: account.name }) : ''}
          </AppText>
          <Button
            label={t('cpu.changeAccount')}
            icon="account-switch"
            variant="secondary"
            onPress={() => router.push('/account')}
          />
        </Card>

        <View style={styles.setup}>
          <AppText variant="label">{t('cpu.level')}</AppText>
          <LevelPicker level={level} onChange={setLevel} />
          <AppText color={theme.muted} accessibilityLiveRegion="polite">
            {t(levelHint(level))}
          </AppText>
          <Button
            label={t('cpu.start')}
            icon="billiards"
            disabled={!account}
            onPress={() => router.push(`/game?player1=${accountId}&level=${level}`)}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 24, padding: 16 },
  player: { width: 240, alignItems: 'center', gap: 12 },
  centered: { textAlign: 'center' },
  setup: { flex: 1, gap: 14 },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  level: {
    width: '18%',
    minHeight: 42,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
