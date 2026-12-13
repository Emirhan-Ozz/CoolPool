import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { useFeedback } from '@/feedback/useFeedback';
import { useTranslation } from '@/i18n/useTranslation';
import { useSettings } from '@/settings/SettingsProvider';
import { menuArt } from '@/theme/menuArt';
import { useTheme } from '@/theme/useTheme';

type MenuTileProps = { label: string; icon: IconName; href: Href };

function MenuTile({ label, icon, href }: MenuTileProps) {
  const theme = useTheme();
  const { vibrate } = useFeedback();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        vibrate('tap');
        router.push(href);
      }}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: theme.surfaceRaised, borderColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} size={26} color={theme.text} />
      <AppText variant="label" numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </AppText>
    </Pressable>
  );
}

export default function MenuScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const art = menuArt[useSettings().settings.theme];
  const titleGlow = { textShadowColor: theme.accent, textShadowRadius: theme.titleGlowRadius };

  return (
    <Screen background={art.background}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Image source={art.logo} style={styles.logo} contentFit="contain" accessible={false} />
          <AppText style={styles.title} accessibilityRole="header">
            Cool
            <AppText style={[styles.title, titleGlow]} color={theme.accent}>
              Pool
            </AppText>
          </AppText>
          <AppText color={theme.muted}>{t('menu.tagline')}</AppText>
        </View>

        <View style={styles.actions}>
          <View style={styles.primary}>
            <Button
              label={t('menu.newMatch')}
              icon="billiards"
              onPress={() => router.push('/match/new')}
            />
          </View>
          <View style={styles.tiles}>
            <MenuTile label={t('menu.history')} icon="history" href="/history" />
            <MenuTile label={t('menu.leaderboard')} icon="podium" href="/leaderboard" />
            <MenuTile label={t('menu.players')} icon="account-group" href="/players" />
            <MenuTile label={t('menu.howToPlay')} icon="help-circle-outline" href="/how-to-play" />
            <MenuTile label={t('menu.settings')} icon="cog" href="/settings" />
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    gap: 20,
  },
  brand: { alignItems: 'center' },
  logo: { width: 120, height: 120, marginVertical: -18 },
  title: { fontSize: 52, lineHeight: 64, fontWeight: '900', paddingHorizontal: 16 },
  actions: { width: '100%', maxWidth: 760, alignItems: 'center', gap: 16 },
  primary: { width: '100%', maxWidth: 360 },
  tiles: { flexDirection: 'row', alignSelf: 'stretch', gap: 12 },
  tile: {
    flex: 1,
    minHeight: 76,
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pressed: { opacity: 0.75 },
});
