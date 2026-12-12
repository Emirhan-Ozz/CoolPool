# CoolPool yol haritası

Son teslim: **22 Aralık 2026, 23.59**. Sunum: **23 Aralık 2026**.

## Kararlar

| Konu             | Karar                                                                    |
| ---------------- | ------------------------------------------------------------------------ |
| Oyun             | Sadece 8 top, 2 kişi aynı cihazda                                        |
| Fizik            | Oyun motoru ve hazır fizik kütüphanesi yok; saf TypeScript               |
| Çizim            | `@shopify/react-native-skia` + `react-native-reanimated`                 |
| Ekran yönü       | Oyun ekranı yatay, menüler dikey                                         |
| Varsayılan tema  | Neon (diğerleri Aqua, Ruby, Chill)                                       |
| Dil              | Türkçe + İngilizce, ilk açılışta cihaz dili                              |
| Veritabanı       | Sadece lokal `expo-sqlite`                                               |
| Test cihazı      | Önce Android emülatörü (`Medium_Phone`), sonra Galaxy S10 Plus           |
| Kod içi yorum    | Yok; açıklamalar ayrı bir anlatım dosyasında olacak                      |
| Başarımlar       | Şimdilik 8 tane (`src/db/seedAchievements.ts`), proje oturunca eklenecek |
| Commit mesajları | İngilizce, küçük harf, en fazla 5-6 kelime, küçük adımlar                |

## Bitenler

- Expo SDK 58 + TypeScript iskeleti, expo-router ile gezinme
- ESLint, Prettier, Jest
- SQLite şeması (7 tablo), `PRAGMA user_version` ile migration, başarım seed'i
- Repository katmanı: oyuncu, maç, istatistik, başarım, ayar
- Gerçek SQLite üzerinde repository testleri (liderlik, galibiyet serisi, transaction geri alma)
- 4 tema, TR/EN çeviri, ayarların veritabanında saklanması
- Ana menü, oyuncular (ekle, düzenle, sil), ayarlar ekranları

## Sıradakiler

1. Fizik motoru: vektör, top, masa, çarpışma, bant, cep, sabit zaman adımı, spin
2. Skia ile masa, top ve isteka çizimi; nişan çizgisi ve güç çubuğu
3. Top yolu tahmini, ses efektleri, titreşim
4. 8 top kural motoru, faul ve topu elde alma, maç akışı
5. Maç sonu özeti, maç geçmişi ve detayı, istatistikler, liderlik, başarımlar ekranları
6. Görseller: uygulama ikonu, açılış ekranı, avatarlar, tema arka planları, rozetler
7. Nasıl oynanır ekranı, görsel cilalama
8. README, KAYNAKLAR.md, kod anlatım dosyası
9. Galaxy S10 Plus üzerinde deneme
10. Sunum dosyası: `20252425222_EmirhanÖz_Sunum.pptx`

## Karşılaşılan problemler ve çözümler

Sunumdaki "problemler ve çözümler" bölümü için.

| Problem                                                        | Çözüm                                                                                                                                                     |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install` sırasında `react-dom` sürüm çakışması            | `--force` yerine `package.json` içinde `overrides` ile `react-dom` 19.3.0'a sabitlendi; temiz kurulum (`npm ci`) bozulmadı                                |
| Emülatörde Expo Go paketi %31'de takılıyor                     | Paket ağ adresi yerine `adb reverse tcp:8081 tcp:8081` ve `npx expo start --localhost` ile indirildi                                                      |
| Repository'leri test etmek için telefona ihtiyaç               | Testlerde Node'un yerleşik `node:sqlite` modülü, `expo-sqlite` ile aynı arayüzü sunan küçük bir adaptörle kullanıldı; aynı SQL gerçek SQLite'ta çalışıyor |
| Vurgu renginin üstünde beyaz yazı okunmuyor (kontrast 2.3–3.7) | Vurgu renkli düğmelerde yazı rengi temanın koyu arka planı yapıldı (kontrast 4.5 üstü)                                                                    |
| Silinen oyuncunun maçları geçmişten kaybolurdu                 | Oyuncular yumuşak siliniyor (`deleted_at`); isim benzersizliği sadece aktif oyuncular için (kısmi unique index)                                           |
| `withExclusiveTransactionAsync` yabancı anahtarları kapatıyor  | Maç kaydında `withTransactionAsync` kullanıldı, böylece `PRAGMA foreign_keys` geçerli kalıyor                                                             |

## Çalıştırma

```powershell
npm install
npx expo start --localhost
```

Emülatör açıkken ayrı bir terminalde:

```powershell
adb reverse tcp:8081 tcp:8081
```

Sonra Expo'nun terminalinde `a` tuşuna bas. Kontroller: `npm run typecheck`, `npm run lint`, `npm test`.
