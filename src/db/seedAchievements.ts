import type { Database } from './database';

const achievements = [
  {
    key: 'first_win',
    titleTr: 'İlk Galibiyet',
    titleEn: 'First Win',
    descTr: 'İlk maçını kazan.',
    descEn: 'Win your first match.',
    iconKey: 'trophy',
  },
  {
    key: 'break_pot',
    titleTr: 'Güçlü Açılış',
    titleEn: 'Strong Break',
    descTr: 'Açılış vuruşunda top sok.',
    descEn: 'Pot a ball on the break.',
    iconKey: 'flash',
  },
  {
    key: 'clean_match',
    titleTr: 'Tertemiz',
    titleEn: 'Squeaky Clean',
    descTr: 'Bir maçı hiç faul yapmadan kazan.',
    descEn: 'Win a match without a single foul.',
    iconKey: 'shield-check',
  },
  {
    key: 'win_streak_3',
    titleTr: 'Seri Galip',
    titleEn: 'On a Roll',
    descTr: 'Üst üste 3 maç kazan.',
    descEn: 'Win 3 matches in a row.',
    iconKey: 'fire',
  },
  {
    key: 'table_run',
    titleTr: 'Masayı Temizle',
    titleEn: 'Table Run',
    descTr: 'Grubunun 7 topunu ve 8 numarayı tek seferde sok.',
    descEn: 'Pot all 7 of your balls and the 8 in a single turn.',
    iconKey: 'broom',
  },
  {
    key: 'ten_matches',
    titleTr: 'Müdavim',
    titleEn: 'Regular',
    descTr: '10 maç oyna.',
    descEn: 'Play 10 matches.',
    iconKey: 'calendar-star',
  },
  {
    key: 'bank_eight',
    titleTr: 'Banttan Bitiriş',
    titleEn: 'Bank Finish',
    descTr: '8 numarayı banda çarptırarak sok.',
    descEn: 'Pot the 8 off a cushion.',
    iconKey: 'arrow-decision',
  },
  {
    key: 'draw_pot',
    titleTr: 'Geri Çekme Ustası',
    titleEn: 'Draw Master',
    descTr: 'Geri çekme vuruşuyla top sok.',
    descEn: 'Pot a ball with a draw shot.',
    iconKey: 'undo-variant',
  },
] as const;

export type AchievementKey = (typeof achievements)[number]['key'];

export async function seedAchievements(db: Database) {
  for (const [sortOrder, item] of achievements.entries()) {
    await db.runAsync(
      `INSERT INTO achievements (key, title_tr, title_en, desc_tr, desc_en, icon_key, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET
         title_tr = excluded.title_tr,
         title_en = excluded.title_en,
         desc_tr = excluded.desc_tr,
         desc_en = excluded.desc_en,
         icon_key = excluded.icon_key,
         sort_order = excluded.sort_order`,
      [item.key, item.titleTr, item.titleEn, item.descTr, item.descEn, item.iconKey, sortOrder],
    );
  }
}
