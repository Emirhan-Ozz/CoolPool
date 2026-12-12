import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import type { PlayerInput } from '@/db/repositories/playerRepository';
import type { TranslationKey } from '@/i18n/translate';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

import { AVATAR_KEYS, MAX_NAME_LENGTH, PLAYER_COLORS } from './playerAppearance';

type PlayerFormProps = {
  initialValues?: PlayerInput;
  isNameTaken: (name: string) => Promise<boolean>;
  onSubmit: (values: PlayerInput) => Promise<void>;
  onDelete?: () => void;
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
}: PlayerFormProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [name, setName] = useState(initialValues.name);
  const [avatarKey, setAvatarKey] = useState(initialValues.avatarKey);
  const [color, setColor] = useState(initialValues.color);
  const [nameError, setNameError] = useState<TranslationKey | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const changeName = (value: string) => {
    setName(value);
    setNameError(null);
  };

  const submit = async () => {
    if (!name.trim()) return setNameError('playerForm.nameRequired');

    setIsSaving(true);
    if (await isNameTaken(name)) {
      setNameError('playerForm.nameTaken');
      setIsSaving(false);
      return;
    }
    await onSubmit({ name, avatarKey, color });
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.preview}>
        <Avatar avatarKey={avatarKey} color={color} size={96} />
      </View>

      <View style={styles.section}>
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
              <Avatar avatarKey={key} color={key === avatarKey ? color : theme.muted} size={60} />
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
                {option === color && <Icon name="check" color="#1a1a1a" size={28} />}
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Button label={t('common.save')} icon="check" onPress={submit} disabled={isSaving} />
      {onDelete && (
        <Button
          label={t('playerForm.delete')}
          icon="trash-can-outline"
          variant="danger"
          onPress={onDelete}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 24 },
  preview: { alignItems: 'center' },
  section: { gap: 8 },
  input: { minHeight: 52, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, fontSize: 16 },
  options: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  option: { width: '25%', alignItems: 'center' },
  color: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
