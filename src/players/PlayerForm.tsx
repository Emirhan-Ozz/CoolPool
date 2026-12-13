import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { MIN_PASSWORD_LENGTH } from '@/account/password';
import type { PlayerInput } from '@/db/repositories/playerRepository';
import type { TranslationKey } from '@/i18n/translate';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

import { AVATAR_KEYS, MAX_NAME_LENGTH, PLAYER_COLORS } from './playerAppearance';

type PlayerFormProps = {
  initialValues?: PlayerInput;
  isNameTaken: (name: string) => Promise<boolean>;
  onSubmit: (values: PlayerInput, password: string) => Promise<void>;
  onDelete?: () => void;
  withPassword?: boolean;
};

const emptyPlayer: PlayerInput = {
  name: '',
  avatarKey: AVATAR_KEYS[0],
  color: PLAYER_COLORS[0],
};

export function PlayerForm({
  initialValues = emptyPlayer,
  isNameTaken,
  onSubmit,
  onDelete,
  withPassword = false,
}: PlayerFormProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [name, setName] = useState(initialValues.name);
  const [avatarKey, setAvatarKey] = useState(initialValues.avatarKey);
  const [color, setColor] = useState(initialValues.color);
  const [nameError, setNameError] = useState<TranslationKey | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const inputStyle = (hasError: boolean) => [
    styles.input,
    {
      color: theme.text,
      backgroundColor: theme.surface,
      borderColor: hasError ? theme.warning : theme.border,
    },
  ];

  const changeName = (value: string) => {
    setName(value);
    setNameError(null);
  };

  const submit = async () => {
    if (!name.trim()) return setNameError('playerForm.nameRequired');
    if (withPassword && password.length < MIN_PASSWORD_LENGTH) {
      return setPasswordError(t('account.passwordShort', { min: MIN_PASSWORD_LENGTH }));
    }
    if (withPassword && password !== passwordAgain) {
      return setPasswordError(t('account.passwordMismatch'));
    }

    setIsSaving(true);
    if (await isNameTaken(name)) {
      setNameError('playerForm.nameTaken');
      setIsSaving(false);
      return;
    }
    await onSubmit({ name, avatarKey, color }, password);
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.column}>
        <View style={styles.identity}>
          <Avatar avatarKey={avatarKey} color={color} size={72} />
          <View style={[styles.section, styles.name]}>
            <AppText variant="label">{t('playerForm.name')}</AppText>
            <TextInput
              accessibilityLabel={t('playerForm.name')}
              value={name}
              onChangeText={changeName}
              maxLength={MAX_NAME_LENGTH}
              autoCorrect={false}
              returnKeyType="done"
              cursorColor={theme.accent}
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  borderColor: nameError ? theme.warning : theme.border,
                },
              ]}
            />
            <AppText
              variant="caption"
              color={nameError ? theme.warning : theme.muted}
              accessibilityLiveRegion="polite"
            >
              {nameError ? t(nameError) : t('playerForm.nameHint', { max: MAX_NAME_LENGTH })}
            </AppText>
          </View>
        </View>

        {withPassword && (
          <View style={styles.section}>
            <TextInput
              accessibilityLabel={t('account.password')}
              placeholder={t('account.password')}
              placeholderTextColor={theme.muted}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setPasswordError(null);
              }}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              cursorColor={theme.accent}
              style={inputStyle(passwordError !== null)}
            />
            <TextInput
              accessibilityLabel={t('account.passwordAgain')}
              placeholder={t('account.passwordAgain')}
              placeholderTextColor={theme.muted}
              value={passwordAgain}
              onChangeText={(value) => {
                setPasswordAgain(value);
                setPasswordError(null);
              }}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              cursorColor={theme.accent}
              style={inputStyle(passwordError !== null)}
            />
            {passwordError && (
              <AppText variant="caption" color={theme.warning} accessibilityLiveRegion="polite">
                {passwordError}
              </AppText>
            )}
          </View>
        )}

        <Button
          label={withPassword ? t('account.register') : t('common.save')}
          icon="check"
          onPress={submit}
          disabled={isSaving}
        />
        {onDelete && (
          <Button
            label={t('playerForm.delete')}
            icon="trash-can-outline"
            variant="danger"
            onPress={onDelete}
          />
        )}
      </View>

      <View style={[styles.column, styles.appearance]}>
        <View style={styles.section}>
          <AppText variant="label">{t('playerForm.avatar')}</AppText>
          <View style={styles.options}>
            {AVATAR_KEYS.map((key, index) => (
              <Pressable
                key={key}
                accessibilityRole="radio"
                accessibilityLabel={t('playerForm.avatarOption', { number: index + 1 })}
                accessibilityState={{ selected: key === avatarKey }}
                onPress={() => setAvatarKey(key)}
                style={styles.option}
              >
                <Avatar avatarKey={key} color={key === avatarKey ? color : theme.muted} size={52} />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label">{t('playerForm.color')}</AppText>
          <View style={styles.options}>
            {PLAYER_COLORS.map((option, index) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityLabel={t('playerForm.colorOption', { number: index + 1 })}
                accessibilityState={{ selected: option === color }}
                onPress={() => setColor(option)}
                style={styles.option}
              >
                <View style={[styles.color, { backgroundColor: option }]}>
                  {option === color && <Icon name="check" color="#1a1a1a" size={24} />}
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexDirection: 'row', padding: 16, gap: 32 },
  column: { flex: 1, gap: 16 },
  appearance: { flex: 1.2, gap: 20 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  name: { flex: 1 },
  section: { gap: 8 },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 15 },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  option: { width: '12%', alignItems: 'center' },
  color: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
