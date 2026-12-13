import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { useSession } from '@/account/SessionProvider';
import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import { useFocusedQuery } from '@/db/useFocusedQuery';
import { useTranslation } from '@/i18n/useTranslation';
import { PlayerForm } from '@/players/PlayerForm';
import { useTheme } from '@/theme/useTheme';

type Mode = 'logIn' | 'register';

function ModeTabs({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.tabs, { borderColor: theme.border }]}>
      {(['logIn', 'register'] as const).map((option) => {
        const selected = option === mode;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.tab, selected && { backgroundColor: theme.accent }]}
          >
            <AppText variant="label" color={selected ? theme.onAccent : theme.text}>
              {t(option === 'logIn' ? 'account.logIn' : 'account.register')}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function LogInForm() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { logIn } = useSession();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputStyle = [
    styles.input,
    {
      color: theme.text,
      backgroundColor: theme.surface,
      borderColor: failed ? theme.warning : theme.border,
    },
  ];

  const submit = async () => {
    setBusy(true);
    const success = await logIn(name, password);
    setBusy(false);
    if (success) router.back();
    else setFailed(true);
  };

  return (
    <View style={styles.form}>
      <TextInput
        accessibilityLabel={t('account.name')}
        placeholder={t('account.name')}
        placeholderTextColor={theme.muted}
        value={name}
        onChangeText={(value) => {
          setName(value);
          setFailed(false);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        cursorColor={theme.accent}
        style={inputStyle}
      />
      <TextInput
        accessibilityLabel={t('account.password')}
        placeholder={t('account.password')}
        placeholderTextColor={theme.muted}
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setFailed(false);
        }}
        onSubmitEditing={submit}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        cursorColor={theme.accent}
        style={inputStyle}
      />
      {failed && (
        <AppText variant="caption" color={theme.warning} accessibilityLiveRegion="polite">
          {t('account.wrong')}
        </AppText>
      )}
      <Button
        label={t('account.logIn')}
        icon="login"
        onPress={submit}
        disabled={busy || !name.trim() || !password}
      />
    </View>
  );
}

function SignedIn({ accountId }: { accountId: number }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { logOut } = useSession();
  const { players } = useRepositories();
  const account = useFocusedQuery(
    useCallback(() => players.getById(accountId), [players, accountId]),
  );

  return (
    <View style={styles.signedIn}>
      <Card style={styles.profile}>
        {account && <Avatar avatarKey={account.avatarKey} color={account.color} size={72} />}
        <AppText variant="title">{account?.name}</AppText>
        <AppText variant="caption" color={theme.muted} style={styles.centered}>
          {t('account.note')}
        </AppText>
      </Card>
      <View style={styles.actions}>
        <Button
          label={t('account.playCpu')}
          icon="robot-happy"
          onPress={() => router.replace('/cpu')}
        />
        <Button label={t('account.logOut')} icon="logout" variant="secondary" onPress={logOut} />
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { accountId, register } = useSession();
  const { players } = useRepositories();
  const [mode, setMode] = useState<Mode>('logIn');

  if (accountId !== null) {
    return (
      <Screen title={t('account.title')}>
        <SignedIn accountId={accountId} />
      </Screen>
    );
  }

  return (
    <Screen title={t('account.title')}>
      <View style={styles.header}>
        <ModeTabs mode={mode} onChange={setMode} />
        <AppText variant="caption" color={theme.muted} style={styles.note}>
          {t('account.note')}
        </AppText>
      </View>
      {mode === 'logIn' ? (
        <ScrollView contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          <LogInForm />
        </ScrollView>
      ) : (
        <PlayerForm
          withPassword
          isNameTaken={players.isNameTaken}
          onSubmit={async (player, password) => {
            await register(player, password);
            router.back();
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16 },
  note: { flex: 1 },
  tabs: { flexDirection: 'row', borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  tab: { minHeight: 44, paddingHorizontal: 20, justifyContent: 'center' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  form: { width: '100%', maxWidth: 420, gap: 12 },
  input: { minHeight: 52, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, fontSize: 16 },
  signedIn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    padding: 16,
  },
  profile: { width: 320, alignItems: 'center', gap: 8 },
  centered: { textAlign: 'center' },
  actions: { width: 300, gap: 12 },
});
