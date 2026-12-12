import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useTranslation } from '@/i18n/useTranslation';
import { SettingSwitch } from '@/settings/SettingSwitch';
import { useTheme } from '@/theme/useTheme';

type PauseMenuProps = {
  visible: boolean;
  hasProgress: boolean;
  onResume: () => void;
  onRestart: () => void;
  onHowToPlay: () => void;
  onExit: () => void;
};

export function PauseMenu({
  visible,
  hasProgress,
  onResume,
  onRestart,
  onHowToPlay,
  onExit,
}: PauseMenuProps) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={['landscape']}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onResume}
    >
      <View style={styles.backdrop}>
        <Card style={[styles.menu, { boxShadow: `0 0 24px ${theme.glow}` }]}>
          <View style={styles.column}>
            <AppText variant="title" accessibilityRole="header">
              {t('pause.title')}
            </AppText>
            <Button label={t('pause.resume')} icon="play" onPress={onResume} />
            <Button
              label={t('pause.restart')}
              icon="restart"
              variant="secondary"
              onPress={onRestart}
            />
            <Button label={t('game.menu')} icon="home" variant="danger" onPress={onExit} />
            {hasProgress && (
              <AppText variant="caption" color={theme.warning}>
                {t('pause.notSaved')}
              </AppText>
            )}
          </View>
          <View style={[styles.column, styles.settings]}>
            <AppText variant="heading">{t('pause.settings')}</AppText>
            <SettingSwitch setting="sound" label={t('settings.sound')} />
            <SettingSwitch setting="haptics" label={t('settings.haptics')} />
            <SettingSwitch setting="aimAssist" label={t('settings.aimAssist')} />
            <Button
              label={t('menu.howToPlay')}
              icon="help-circle-outline"
              variant="secondary"
              onPress={onHowToPlay}
            />
          </View>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  menu: { width: 640, maxWidth: '100%', flexDirection: 'row', gap: 24, padding: 20 },
  column: { flex: 1, gap: 10, justifyContent: 'center' },
  settings: { gap: 0 },
});
