import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useSession } from '@/account/SessionProvider';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Screen } from '@/components/Screen';
import { useRepositories } from '@/db/DatabaseProvider';
import { useTranslation } from '@/i18n/useTranslation';
import { LanguagePicker } from '@/settings/LanguagePicker';
import { SettingSwitch } from '@/settings/SettingSwitch';
import { ThemePicker } from '@/settings/ThemePicker';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { deletePlayersAndMatches } = useRepositories();
  const { logOut } = useSession();
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  const resetData = async () => {
    setIsConfirmingReset(false);
    await deletePlayersAndMatches();
    await logOut();
  };

  return (
    <Screen title={t('settings.title')}>
      <ScrollView contentContainerStyle={styles.content}>
        <Section title={t('settings.theme')}>
          <ThemePicker />
        </Section>

        <Section title={t('settings.language')}>
          <LanguagePicker />
        </Section>

        <Section title={t('settings.game')}>
          <Card style={styles.switches}>
            <SettingSwitch setting="sound" label={t('settings.sound')} />
            <SettingSwitch setting="haptics" label={t('settings.haptics')} />
            <SettingSwitch
              setting="aimAssist"
              label={t('settings.aimAssist')}
              hint={t('settings.aimAssistHint')}
            />
          </Card>
        </Section>

        <Section title={t('settings.data')}>
          <Button
            label={t('settings.reset')}
            icon="trash-can-outline"
            variant="danger"
            onPress={() => setIsConfirmingReset(true)}
          />
        </Section>
      </ScrollView>

      <ConfirmDialog
        visible={isConfirmingReset}
        title={t('settings.resetTitle')}
        description={t('settings.resetDescription')}
        confirmLabel={t('common.delete')}
        onConfirm={resetData}
        onCancel={() => setIsConfirmingReset(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 28 },
  section: { gap: 12 },
  switches: { paddingVertical: 8 },
});
