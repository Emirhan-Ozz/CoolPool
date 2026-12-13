import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import type { TranslationKey } from '@/i18n/translate';
import { useTranslation } from '@/i18n/useTranslation';
import { EIGHT_BALL } from '@/physics/ball';
import { GROUP_BALLS, MiniBall } from '@/render/MiniBall';
import { useTheme } from '@/theme/useTheme';

type Tip = { icon: IconName; text: TranslationKey };
type Section = { title: TranslationKey; intro?: TranslationKey; tips: Tip[] };

const SECTIONS: Section[] = [
  {
    title: 'howTo.controls.title',
    tips: [
      { icon: 'gesture-tap', text: 'howTo.controls.aim' },
      { icon: 'gesture-swipe-down', text: 'howTo.controls.power' },
      { icon: 'crosshairs', text: 'howTo.controls.spin' },
      { icon: 'hand-back-right', text: 'howTo.controls.ballInHand' },
      { icon: 'pause', text: 'howTo.controls.pause' },
      { icon: 'robot-happy', text: 'howTo.controls.cpu' },
    ],
  },
  {
    title: 'howTo.break.title',
    tips: [
      { icon: 'billiards-rack', text: 'howTo.break.break' },
      { icon: 'circle-half-full', text: 'howTo.break.open' },
      { icon: 'repeat', text: 'howTo.break.continue' },
    ],
  },
  {
    title: 'howTo.fouls.title',
    intro: 'howTo.fouls.intro',
    tips: [
      { icon: 'circle-off-outline', text: 'howTo.fouls.scratch' },
      { icon: 'target', text: 'howTo.fouls.noContact' },
      { icon: 'swap-horizontal', text: 'howTo.fouls.wrongBall' },
      { icon: 'border-outside', text: 'howTo.fouls.noRail' },
    ],
  },
  {
    title: 'howTo.end.title',
    tips: [
      { icon: 'trophy', text: 'howTo.end.win' },
      { icon: 'timer-sand', text: 'howTo.end.early' },
      { icon: 'alert', text: 'howTo.end.foul' },
    ],
  },
];

function TipRow({ icon, text }: Tip) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.tip}>
      <View style={[styles.tipIcon, { backgroundColor: theme.surfaceRaised }]}>
        <Icon name={icon} size={20} color={theme.accent} />
      </View>
      <AppText style={styles.tipText}>{t(text)}</AppText>
    </View>
  );
}

function BallRow({ label, balls }: { label: string; balls: number[] }) {
  return (
    <View style={styles.ballRow}>
      <AppText variant="label" style={styles.ballLabel}>
        {label}
      </AppText>
      <View style={styles.balls}>
        {balls.map((number) => (
          <MiniBall key={number} number={number} size={22} />
        ))}
      </View>
    </View>
  );
}

export default function HowToPlayScreen() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Screen title={t('howTo.title')}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.section}>
          <AppText variant="heading" accessibilityRole="header">
            {t('howTo.goal.title')}
          </AppText>
          <AppText>{t('howTo.goal.text')}</AppText>
          <BallRow label={t('howTo.goal.solids')} balls={GROUP_BALLS.solid} />
          <BallRow label={t('howTo.goal.stripes')} balls={GROUP_BALLS.stripe} />
          <BallRow label={t('howTo.goal.eight')} balls={[EIGHT_BALL]} />
        </Card>

        {SECTIONS.map((section) => (
          <Card key={section.title} style={styles.section}>
            <AppText variant="heading" accessibilityRole="header">
              {t(section.title)}
            </AppText>
            {section.intro && <AppText color={theme.muted}>{t(section.intro)}</AppText>}
            {section.tips.map((tip) => (
              <TipRow key={tip.text} {...tip} />
            ))}
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16, gap: 16 },
  section: { gap: 12 },
  tip: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: { flex: 1 },
  ballRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ballLabel: { width: 72 },
  balls: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
