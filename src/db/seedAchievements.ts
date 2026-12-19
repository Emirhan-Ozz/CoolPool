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
  {
    key: 'first_match',
    titleTr: 'İlk Maç',
    titleEn: 'First Match',
    descTr: 'İlk iki kişilik maçını oyna.',
    descEn: 'Play your first two-player match.',
    iconKey: 'billiards',
  },
  {
    key: 'first_pot',
    titleTr: 'İlk Top',
    titleEn: 'First Pot',
    descTr: 'Bir maçta kendi topunu sok.',
    descEn: 'Pot one of your balls in a match.',
    iconKey: 'target',
  },
  {
    key: 'double_pot',
    titleTr: 'İkisi Birden',
    titleEn: 'Two at Once',
    descTr: 'Tek vuruşta faul yapmadan iki top sok.',
    descEn: 'Pot two balls in one shot without a foul.',
    iconKey: 'numeric-2-circle',
  },
  {
    key: 'run_three',
    titleTr: 'Üçleme',
    titleEn: 'Hat Trick',
    descTr: 'Aynı sırada üst üste 3 top sok.',
    descEn: 'Pot 3 balls in a row in one turn.',
    iconKey: 'numeric-3-circle',
  },
  {
    key: 'five_pots',
    titleTr: 'Beşi Bir Yerde',
    titleEn: 'High Five',
    descTr: 'Bir maçta 5 top sok.',
    descEn: 'Pot 5 balls in a match.',
    iconKey: 'medal',
  },
  {
    key: 'follow_pot',
    titleTr: 'Takip Ustası',
    titleEn: 'Follow Master',
    descTr: 'Üst falsoyla (takip vuruşu) top sok.',
    descEn: 'Pot a ball with a follow shot.',
    iconKey: 'redo-variant',
  },
  {
    key: 'side_pot',
    titleTr: 'Yan Falso',
    titleEn: 'Side Spin',
    descTr: 'Yan falsoyla top sok.',
    descEn: 'Pot a ball with side spin.',
    iconKey: 'rotate-right',
  },
  {
    key: 'quick_win',
    titleTr: 'Hızlı Bitiriş',
    titleEn: 'Quick Finish',
    descTr: 'Bir maçı 10 dakikadan kısa sürede kazan.',
    descEn: 'Win a match in under 10 minutes.',
    iconKey: 'timer-outline',
  },
  {
    key: 'three_matches',
    titleTr: 'Isınma Turu',
    titleEn: 'Warming Up',
    descTr: '3 maç oyna.',
    descEn: 'Play 3 matches.',
    iconKey: 'calendar-check',
  },
  {
    key: 'break_and_run',
    titleTr: 'Açılıştan Bitiriş',
    titleEn: 'Break and Run',
    descTr: 'Açılışı yap ve rakibine hiç sıra vermeden maçı kazan.',
    descEn: 'Break and win the match without your opponent ever getting a turn.',
    iconKey: 'crown',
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
