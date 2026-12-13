# CoolPool yol haritası

Son teslim: **22 Aralık 2026, 23.59**. Sunum: **23 Aralık 2026**.

## Kararlar

| Konu                 | Karar                                                                                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Oyun                 | Sadece 8 top. Önce yalnızca 2 kişi aynı cihazda planlandı; sonra kullanıcıların kayıt olup 1–10 seviyeli bilgisayara karşı oynaması ve seviye seviye liderlik tablosu istendi. İki kişilik mod da kaldı. |
| Fizik                | Oyun motoru ve hazır fizik kütüphanesi yok; saf TypeScript                                                                                                                                               |
| Çizim                | `@shopify/react-native-skia` + `react-native-reanimated`                                                                                                                                                 |
| İkon                 | Blender ile 3B: parlak zeminde 8 topu ve neon raf, zeminde yansımaları (önce koddan düz çizim vardı; iki 3B seçenekten bu seçildi)                                                                       |
| Ekran yönü           | Tüm uygulama yatay (önce sadece oyun ekranı yataydı; giriş ekranı da yatay istenince telefon her menüde dönmesin diye hepsi yatay yapıldı)                                                               |
| Varsayılan tema      | Neon (diğerleri Aqua, Ruby, Chill)                                                                                                                                                                       |
| Dil                  | Türkçe + İngilizce, ilk açılışta cihaz dili                                                                                                                                                              |
| Veritabanı           | Sadece lokal `expo-sqlite`                                                                                                                                                                               |
| Test cihazı          | Önce Android emülatörü (`Medium_Phone`), sonra Galaxy S10 Plus                                                                                                                                           |
| Kod içi yorum        | Yok; açıklamalar ayrı bir anlatım dosyasında olacak                                                                                                                                                      |
| Başarımlar           | Şimdilik 8 tane (`src/db/seedAchievements.ts`), proje oturunca eklenecek                                                                                                                                 |
| Hesaplar             | Bulut yok; hesaplar telefonda, kullanıcı adı ve şifreyle. Şifre tuzlu PBKDF2-SHA256 hash olarak saklanıyor (2000 tekrar)                                                                                 |
| Bilgisayar rakibi    | Seviye 1–10, oyuncu seviyeyi serbestçe seçiyor; fizik simülasyonu yerine geometriyle atış seçiyor                                                                                                        |
| Bilgisayar liderliği | Her seviyenin ayrı tablosu; en hızlı galibiyet, eşitlikte bilgisayarın masada bıraktığı top                                                                                                              |
| Commit mesajları     | İngilizce, küçük harf, en fazla 5-6 kelime, küçük adımlar                                                                                                                                                |
| 8 top kuralları      | WPA kuralları temel alındı; cep söyleme yok, grup ilk sokulan topa göre belirlenir, kırışta giren 8 yerine konur, kırış çizgi gerisinden yapılır, faulde rakibe masanın her yerinde top elde             |

## Bitenler

- Expo SDK 58 + TypeScript iskeleti, expo-router ile gezinme
- ESLint, Prettier, Jest
- SQLite şeması (8 tablo), `PRAGMA user_version` ile migration, başarım seed'i
- Repository katmanı: oyuncu, maç, istatistik, başarım, ayar
- Gerçek SQLite üzerinde repository testleri (liderlik, galibiyet serisi, transaction geri alma)
- 4 tema, TR/EN çeviri, ayarların veritabanında saklanması
- Ana menü, oyuncular (ekle, düzenle, sil), ayarlar ekranları
- Fizik motoru (`src/physics`): kayma ve yuvarlanma sürtünmesi, üst/alt/yan falso, top-top ve bant çarpışması, cepler, sabit zaman adımı ve alt adımlar
- 8 top rafı (8 ortada, arka köşelerde farklı gruplar) ve hayalet top ile vuruş tahmini
- Fizik testleri: durma, takip ve geri çekme, 90 derece ayrılma, enerji artmaması, bant dönüşü, cepler, tekrarlanabilirlik
- Yatay oyun ekranı: Skia masa, toplar, isteka, nişan çizgisi, güç çubuğu, falso seçici
- 8 top kural motoru (`src/rules`): açık masa, grup atama, 4 faul türü, top elde, 8 ile kazanma ve kaybetme, oyuncu istatistikleri
- Maç akışı: oyuncu seçimi ve kırış sırası, sıra ve grup gösteren oyuncu panelleri, beyaz topu sürükleyerek yerleştirme, maç sonunda veritabanına kayıt, rövanş, maçtan çıkış onayı
- Başarımlar (`src/achievements`): 8 başarımın kuralları; vuruş anındaki falso ve fizik olaylarından geri çekme, banttan 8 ve masa temizleme tespiti; maç kaydından sonra seri ve maç sayısı veritabanından okunarak açılıyor
- Maç sonu özeti: kazanan, iki oyuncunun maç istatistikleri, o maçta açılan başarımlar
- Maç geçmişi ve maç detayı (oyuncular, sonuç, süre, istatistik tablosu, açılan başarımlar, vuruş zaman çizelgesi)
- Liderlik tablosu ve oyuncu profili (SQL toplama sorgularıyla 10 istatistik, galibiyet serileri, başarım rozetleri, son maçlar)
- Ses ve titreşim: 6 ses efekti `scripts/generate-sounds.mjs` ile kod içinde sentezleniyor (dış ses dosyası yok); top, bant ve cep sesleri simülasyonun her karesindeki fizik olaylarından çalıyor, şiddet sese yansıyor; vuruş, cep, faul ve galibiyette titreşim; ayarlardan ikisi de kapatılabiliyor
- Duraklat menüsü: devam et, maçı yeniden başlat, ana menü ve hızlı ayarlar (ses, titreşim, nişan yardımı); telefonun geri tuşu da menüyü açıyor, vuruş sürerken toplar duruyor
- Nasıl oynanır ekranı: amaç, top grupları, kontroller, açılış, fauller ve maçın sonu; ana menüden ve duraklat menüsünden açılıyor
- Görseller: uygulama ikonu, Android uyarlanabilir ve tek renkli ikonu, açılış ekranı ve favicon Blender'da 3B olarak render ediliyor; ana ekranda her tema için ayrı bir 3B arka plan (parlak zemin, neon şerit, bilardo topları) ve logo (neon raf içinde 8 topu) var; sahneler `scripts/render-art.py` betiğiyle koddan kuruluyor (`npm run images`); avatarlar ve rozetler ikon setiyle kalıyor
- Belgeler: README (ekran görüntüleri, kurulum, mimari, veritabanı şeması), KAYNAKLAR.md (kütüphaneler, lisanslar, uyarlanan formüller), `docs/kod-anlatimi.md` (modül modül kod anlatımı ve olası sorular)
- Görsel cilalama: dört tema emülatörde gözden geçirildi; Neon temada toplara ışıma, tüm temalarda topun cebe düşerken küçülüp kaybolması eklendi
- Hesaplar: kayıt, giriş, çıkış; oturum uygulama kapanınca da sürüyor; ana ekranın sağ üstünde hesap düğmesi
- Bilgisayar rakibi (`src/ai`): seviye 1–10, hayalet top atışları, sürtünmeden güç hesabı, top elde yerleştirme, güvenli oyun; oyun ekranında bilgisayar düşünüp nişan alıyor, sonra vuruyor
- Bilgisayara karşı maçların `cpu_matches` tablosuna kaydı ve liderlik ekranında seviye seviye tablo
- Yatay düzen: tüm uygulama yatay; giriş ekranında CoolPool logosu ortada, altında "Yeni maç" ve tek sıra hâlinde beş kısayol kutusu, oyuncu formu iki sütun, profil istatistikleri satırda beş kutu, kurallar metni okunur genişlikte

## Sıradakiler

1. Sunum dosyası: `20252425222_EmirhanÖz_Sunum.pptx`
2. Galaxy S10 Plus üzerinde deneme (en sona bırakıldı); ikon ve açılış ekranı da burada kontrol edilecek

## Karşılaşılan problemler ve çözümler

Sunumdaki "problemler ve çözümler" bölümü için.

| Problem                                                                                                            | Çözüm                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install` sırasında `react-dom` sürüm çakışması                                                                | `--force` yerine `package.json` içinde `overrides` ile `react-dom` 19.3.0'a sabitlendi; temiz kurulum (`npm ci`) bozulmadı                                |
| Emülatörde Expo Go paketi %31'de takılıyor                                                                         | Paket ağ adresi yerine `adb reverse tcp:8081 tcp:8081` ve `npx expo start --localhost` ile indirildi                                                      |
| Repository'leri test etmek için telefona ihtiyaç                                                                   | Testlerde Node'un yerleşik `node:sqlite` modülü, `expo-sqlite` ile aynı arayüzü sunan küçük bir adaptörle kullanıldı; aynı SQL gerçek SQLite'ta çalışıyor |
| Vurgu renginin üstünde beyaz yazı okunmuyor (kontrast 2.3–3.7)                                                     | Vurgu renkli düğmelerde yazı rengi temanın koyu arka planı yapıldı (kontrast 4.5 üstü)                                                                    |
| Silinen oyuncunun maçları geçmişten kaybolurdu                                                                     | Oyuncular yumuşak siliniyor (`deleted_at`); isim benzersizliği sadece aktif oyuncular için (kısmi unique index)                                           |
| `withExclusiveTransactionAsync` yabancı anahtarları kapatıyor                                                      | Maç kaydında `withTransactionAsync` kullanıldı, böylece `PRAGMA foreign_keys` geçerli kalıyor                                                             |
| Hızlı topun bir karede diğer topun içinden geçmesi (tünelleme)                                                     | Her karede en hızlı topa göre alt adım sayısı hesaplanıyor; bir alt adımda top yarıçapının %40'ından fazla yol almıyor                                    |
| Kare süresi cihaza göre değişince fizik sonucu değişebilir                                                         | Fizik sabit 1/120 sn adımla ilerliyor, ekran yenilemesi biriken süreyi tüketiyor; aynı vuruş her cihazda aynı sonucu veriyor                              |
| React Compiler lint kuralı: render sırasında ref okuma ve shared value yazma                                       | İlk raf `useState` ile bir kez kuruluyor, Reanimated değerleri `.set()` ile güncelleniyor, vuruş bitişi geri çağırma olarak veriliyor                     |
| Masa ekrandan taşıyordu (`onLayout` iç boşlukları da sayıyor)                                                      | Ölçüm sadece masanın bulunduğu iç kutudan alınıyor, ipucu yazısı ayrı satıra taşındı                                                                      |
| Yatay modda alt güvenli alan 0 geliyor, yazı Android hareket çubuğuyla çakışıyor                                   | Oyun ekranının altına sabit boşluk eklendi                                                                                                                |
| Maçtan çık onayına basınca aynı onay penceresi tekrar açılıyordu                                                   | `usePreventRemove` engeli önce kapatılıyor, ardından engellenen geri gitme `repeat()` ile tekrarlanıyor                                                   |
| Beyaz top cebin ağzına yerleştirilebiliyordu                                                                       | Yerleştirmede her cebe en az cep yarıçapı + top yarıçapı mesafe şartı eklendi                                                                             |
| React Compiler lint kuralı: effect içinde doğrudan setState                                                        | Oyuncular yüklenirken durum sadece veritabanı sorgusunun sonucunda güncelleniyor                                                                          |
| İngilizce metinlerde "1 wins", "1 fouls" gibi tekil/çoğul hataları                                                 | Metin kalıpları sayıdan bağımsız yazıldı ("Won 1 of 1", "Avg fouls 1")                                                                                    |
| Yüzde işareti İngilizcede sayının önünde çıkıyordu                                                                 | Yüzde biçimi çeviri dosyasına taşındı (TR "%100", EN "100%")                                                                                              |
| Vuruş çizelgesinde faul halkası oyuncunun rengini kaybediyordu                                                     | Halkanın kenarı her zaman oyuncu rengi, faul yalnızca ikonla gösteriliyor                                                                                 |
| Kırışta aynı karede onlarca top çarpışması üst üste ses çalıyordu                                                  | Her karede her ses türünden yalnızca en şiddetlisi çalınıyor; top sesi için 4 oynatıcılık havuz var                                                       |
| Ses dosyalarının lisansı ve kaynağı belirsiz olacaktı                                                              | Sesler, tohumlu rastgele sayı üreteciyle her seferinde aynı çıkan bir betikle üretildi                                                                    |
| Vuruş sürerken menü açılınca toplar arkada hareket etmeye devam ediyordu                                           | Simülasyon döngüsü duraklatılınca zaman birikmiyor, toplar menü kapanana kadar yerinde kalıyor                                                            |
| Görseller için hazır bir çizim aracı ya da lisansı net bir kaynak yoktu                                            | İkon ve açılış görseli, şekillerin matematiksel tanımından piksel piksel çizen ve PNG olarak yazan bir betikle üretildi                                   |
| Expo Go uygulamanın kendi ikonunu ve açılış ekranını göstermiyor                                                   | Bunlar telefona kurulan derlemede kontrol edilecek                                                                                                        |
| Profildeki "En uzun galibiyet serisi" etiketi Türkçede sığmayıp kesiliyordu                                        | İstatistik kutularında etiketin iki satıra inmesine izin verildi                                                                                          |
| Güç çubuğu Türkçede "0%" yazıyordu, uygulamanın geri kalanı "%0"                                                   | Güç yüzdesi de çeviri dosyasındaki yüzde biçimini kullanıyor                                                                                              |
| Yatayda giriş ekranının düğmeleri sığmıyordu, oyuncu formu ve istatistikler ekran boyunca seyrek diziliyordu       | Ekranlar iki sütuna bölündü, kutular satır başına daha çok dizildi, uzun metin ortada sınırlı genişlikte gösteriliyor                                     |
| Rövanşa hemen basılınca önceki maçın başarımları yeni maçın penceresinde çıkabiliyordu                             | Her maça sıra numarası verildi; geç gelen eski kayıt sonuçları yok sayılıyor                                                                              |
| Kırışta beyaz cebe girince rakip beyazı masanın her yerine koyabiliyordu; WPA'da yalnızca kırış çizgisinin gerisi  | Kırış faulünde top elde kırış çizgisinin gerisiyle sınırlandı; test eklendi                                                                               |
| Veritabanı okunamazsa ekranlar boş ya da sonsuza dek yükleniyor kalıyordu                                          | Kökte hata ekranı (`ErrorBoundary`) ve "Tekrar dene" düğmesi eklendi; sorgu hataları oraya iletiliyor                                                     |
| Bilgisayarın her atışı fizikle simüle etmesi telefonu dondururdu (bir kırış simülasyonu bilgisayarda bile ~150 ms) | Atışlar geometriyle (hayalet top, yoldaki toplar, cep ağzı) ve sürtünme formülüyle hesaplanıyor; karar anında veriliyor                                   |
| Bilgisayarın zorluk seviyeleri arasında fark ölçülemiyordu                                                         | Rastgelelik dışarıdan verildi; testte sabit tohumla 60 masada seviye 1 ve 10 karşılaştırıldı (sokma %10'a %70, faul %33'e %2)                             |
| Duraklat menüsü açıkken bilgisayar vurmaya devam edebilirdi                                                        | Bilgisayarın zamanlayıcıları duraklatma, ekran odağı ve top hareketine bağlandı; biri değişince temizleniyor                                              |
| Şifre hash'i Expo Go'da 20 000 tekrarla 10 saniye sürüyordu                                                        | Tekrar 2000'e indirildi (emülatörde 0,9 sn); hesaplar telefondan çıkmadığı için bu uzlaşma belgelendi                                                     |
| Bilgisayarı kullanıcı olmadan maç tablosuna yazmak `players` yabancı anahtarlarını bozardı                         | Bilgisayara karşı maçlar ayrı `cpu_matches` tablosunda; iki kişilik istatistikler ve başarımlar etkilenmiyor                                              |
| "Bilgisayar 10" adı oyuncu panelinde "Bilgisayar ..." diye kesiliyordu                                             | Panelde ad sığmazsa yazı en fazla %75'ine kadar küçülüyor                                                                                                 |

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
