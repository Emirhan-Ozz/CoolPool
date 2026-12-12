import { Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { useTranslation } from '@/i18n/useTranslation';
import type { WinReason } from '@/rules/eightBall';
import { useTheme } from '@/theme/useTheme';

type MatchOverDialogProps = {
  visible: boolean;
  winnerName: string;
  loserName: string;
  reason: WinReason | null;
  saveFailed: boolean;
  onRematch: () => void;
  onExit: () => void;
};

export function MatchOverDialog({
  visible,
  winnerName,
  loserName,
  reason,
  saveFailed,
  onRematch,
  onExit,
}: MatchOverDialogProps) {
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
      onRequestClose={onExit}
    >
      <View style={styles.backdrop}>
        <Card style={[styles.dialog, { boxShadow: `0 0 24px ${theme.glow}` }]}>
          <Icon name="trophy" size={48} color={theme.accent} />
          <AppText variant="title" accessibilityRole="header" style={styles.centered}>
            {t('game.winner', { name: winnerName })}
          </AppText>
          {reason && (
            <AppText color={theme.muted} style={styles.centered}>
              {t(`game.reason.${reason}` as const, { name: loserName })}
            </AppText>
          )}
          {saveFailed && (
            <AppText color={theme.warning} style={styles.centered}>
              {t('game.saveFailed')}
            </AppText>
          )}
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button label={t('game.menu')} icon="home" variant="secondary" onPress={onExit} />
            </View>
            <View style={styles.action}>
              <Button label={t('game.rematch')} icon="restart" onPress={onRematch} />
            </View>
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
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  dialog: { width: 420, maxWidth: '100%', alignItems: 'center', gap: 10, padding: 20 },
  centered: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, alignSelf: 'stretch', marginTop: 6 },
  action: { flex: 1 },
});
