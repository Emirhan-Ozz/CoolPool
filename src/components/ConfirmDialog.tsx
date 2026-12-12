import { Modal, StyleSheet, View } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={['portrait', 'landscape']}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <Card style={styles.dialog}>
          <AppText variant="heading" accessibilityRole="header">
            {title}
          </AppText>
          <AppText>{description}</AppText>
          <Button label={confirmLabel} variant="danger" onPress={onConfirm} />
          <Button label={t('common.cancel')} variant="secondary" onPress={onCancel} />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  dialog: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: 12, padding: 20 },
});
