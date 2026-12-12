import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/useTheme';

export default function MenuScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const titleGlow = { textShadowColor: theme.accent, textShadowRadius: theme.titleGlowRadius };

  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Icon name="billiards-rack" size={72} color={theme.accent} />
          <AppText style={styles.title} accessibilityRole="header">
            Cool
            <AppText style={[styles.title, titleGlow]} color={theme.accent}>
              Pool
            </AppText>
          </AppText>
          <AppText color={theme.muted}>{t('menu.tagline')}</AppText>
        </View>

        <View style={styles.actions}>
          <Button
            label={t('menu.newMatch')}
            icon="billiards"
            onPress={() => router.push('/match/new')}
          />
          <View style={styles.row}>
            <View style={styles.cell}>
              <Button
                label={t('menu.history')}
                icon="history"
                variant="secondary"
                onPress={() => router.push('/history')}
              />
            </View>
            <View style={styles.cell}>
              <Button
                label={t('menu.leaderboard')}
                icon="podium"
                variant="secondary"
                onPress={() => router.push('/leaderboard')}
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.cell}>
              <Button
                label={t('menu.players')}
                icon="account-group"
                variant="secondary"
                onPress={() => router.push('/players')}
              />
            </View>
            <View style={styles.cell}>
              <Button
                label={t('menu.howToPlay')}
                icon="help-circle-outline"
                variant="secondary"
                onPress={() => router.push('/how-to-play')}
              />
            </View>
          </View>
          <Button
            label={t('menu.settings')}
            icon="cog"
            variant="secondary"
            onPress={() => router.push('/settings')}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 24, gap: 32 },
  brand: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 52, lineHeight: 64, fontWeight: '900', paddingHorizontal: 16 },
  actions: { flex: 1.2, maxWidth: 520, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  cell: { flex: 1 },
});
