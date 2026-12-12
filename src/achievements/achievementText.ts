import type { AchievementInfo } from '@/db/repositories/achievementRepository';
import type { Language } from '@/i18n/translate';

export const achievementText = (achievement: AchievementInfo, language: Language) =>
  language === 'tr'
    ? { title: achievement.titleTr, description: achievement.descTr }
    : { title: achievement.titleEn, description: achievement.descEn };
