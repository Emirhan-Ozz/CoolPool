# Kaynaklar

CueStrike'ta kullanılan tüm üçüncü taraf kütüphaneler, dış bilgi kaynakları ve uyarlanan formüller.

## Kütüphaneler

Sürümler `package.json` ve `package-lock.json` dosyalarındaki sürümlerdir. Hepsi açık kaynak.

### Uygulamada kullanılanlar

| Kütüphane                                                                                      | Sürüm   | Lisans | Ne için kullanıldı                                                                                       |
| ---------------------------------------------------------------------------------------------- | ------- | ------ | -------------------------------------------------------------------------------------------------------- |
| [expo](https://github.com/expo/expo)                                                           | 58.1.2  | MIT    | Uygulama çatısı, geliştirme sunucusu, Expo Go ile çalıştırma                                             |
| [react](https://github.com/facebook/react)                                                     | 19.3.0  | MIT    | Arayüz bileşenleri                                                                                       |
| [react-native](https://github.com/facebook/react-native)                                       | 0.88.2  | MIT    | Android ve iOS için yerel arayüz                                                                         |
| [expo-router](https://docs.expo.dev/router/introduction/)                                      | 58.0.35 | MIT    | Dosya tabanlı ekran geçişleri, geri tuşunu yakalama (`usePreventRemove`), ana ekrana dönme (`dismissTo`) |
| [@shopify/react-native-skia](https://github.com/Shopify/react-native-skia)                     | 2.14.0  | MIT    | Masa, toplar, isteka ve nişan çizgisinin çizimi; topların dönüşünü çizen shader                          |
| [react-native-reanimated](https://github.com/software-mansion/react-native-reanimated)         | 4.7.1   | MIT    | Top konumlarının ve nişan yönünün React'i yeniden çizdirmeden Skia'ya aktarılması                        |
| [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/)                               | 58.0.18 | MIT    | Lokal SQLite veritabanı                                                                                  |
| [expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/)                                 | 58.0.12 | MIT    | Ses efektlerinin çalınması                                                                               |
| [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)                             | 58.0.8  | MIT    | Titreşim                                                                                                 |
| [expo-screen-orientation](https://docs.expo.dev/versions/latest/sdk/screen-orientation/)       | 58.0.4  | MIT    | Uygulamayı yatay yöne kilitleme                                                                          |
| [expo-localization](https://docs.expo.dev/versions/latest/sdk/localization/)                   | 58.0.5  | MIT    | İlk açılışta telefonun dilini okuma                                                                      |
| [expo-linear-gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/)             | 58.0.4  | MIT    | Ekran arka planlarındaki gradyan                                                                         |
| [expo-splash-screen](https://docs.expo.dev/versions/latest/sdk/splash-screen/)                 | 58.0.15 | MIT    | Açılış ekranı                                                                                            |
| [expo-status-bar](https://docs.expo.dev/versions/latest/sdk/status-bar/)                       | 58.0.6  | MIT    | Durum çubuğu rengi, oyunda gizleme                                                                       |
| [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context) | 5.11.1  | MIT    | Çentik ve sistem çubuklarından korunan alanlar                                                           |
| [@expo/vector-icons](https://github.com/expo/vector-icons)                                     | 15.1.1  | MIT    | İkon bileşeni (Material Community Icons yazı tipi)                                                       |
| [expo-crypto](https://docs.expo.dev/versions/latest/sdk/crypto/)                               | 58.0.9  | MIT    | Şifre tuzu için güvenli rastgele baytlar (`getRandomBytes`)                                              |
| [@noble/hashes](https://github.com/paulmillr/noble-hashes)                                     | 2.5.0   | MIT    | Şifrelerin PBKDF2-SHA256 ile hash'lenmesi                                                                |

### Diğer kütüphanelerin ihtiyaç duyduğu bağımlılıklar

Bunları kod doğrudan çağırmıyor. Expo proje şablonuyla geldiler ya da expo-router ve Reanimated bunlara ihtiyaç duyuyor.

| Kütüphane                                                                                        | Sürüm   | Lisans | Neden var                                     |
| ------------------------------------------------------------------------------------------------ | ------- | ------ | --------------------------------------------- |
| [react-native-screens](https://github.com/software-mansion/react-native-screens)                 | 4.31.0  | MIT    | expo-router'ın ekran yığını                   |
| [react-native-gesture-handler](https://github.com/software-mansion/react-native-gesture-handler) | 3.3.0   | MIT    | expo-router'ın geri kaydırma hareketleri      |
| [react-native-worklets](https://github.com/software-mansion/react-native-reanimated)             | 0.13.0  | MIT    | Reanimated 4'ün çalışma zamanı                |
| [expo-constants](https://docs.expo.dev/versions/latest/sdk/constants/)                           | 58.0.16 | MIT    | expo-router                                   |
| [expo-linking](https://docs.expo.dev/versions/latest/sdk/linking/)                               | 58.0.17 | MIT    | expo-router'ın bağlantı yönetimi              |
| [expo-font](https://docs.expo.dev/versions/latest/sdk/font/)                                     | 58.0.12 | MIT    | @expo/vector-icons yazı tiplerinin yüklenmesi |
| [expo-image](https://docs.expo.dev/versions/latest/sdk/image/)                                   | 58.0.19 | MIT    | Expo şablonu                                  |

### Geliştirme araçları

| Kütüphane                                                                                | Sürüm   | Lisans     | Ne için kullanıldı                                         |
| ---------------------------------------------------------------------------------------- | ------- | ---------- | ---------------------------------------------------------- |
| [typescript](https://github.com/microsoft/TypeScript)                                    | 6.0.3   | Apache-2.0 | Tip kontrolü                                               |
| [jest](https://github.com/jestjs/jest)                                                   | 30.5.2  | MIT        | Birim testleri                                             |
| [jest-expo](https://github.com/expo/expo/tree/main/packages/jest-expo)                   | 58.0.16 | MIT        | Jest'in Expo ayarları                                      |
| [eslint](https://github.com/eslint/eslint)                                               | 9.39.5  | MIT        | Kod denetimi                                               |
| [eslint-config-expo](https://github.com/expo/expo/tree/main/packages/eslint-config-expo) | 58.0.4  | MIT        | Expo'nun ESLint kuralları (React Compiler kuralları dahil) |
| [prettier](https://github.com/prettier/prettier)                                         | 3.10.2  | MIT        | Kod biçimlendirme                                          |
| [eslint-config-prettier](https://github.com/prettier/eslint-config-prettier)             | 10.2.0  | MIT        | ESLint ile Prettier'ın çakışmaması                         |
| [@types/react](https://github.com/DefinitelyTyped/DefinitelyTyped)                       | 19.3.3  | MIT        | React tip tanımları                                        |
| [@types/jest](https://github.com/DefinitelyTyped/DefinitelyTyped)                        | 30.0.0  | MIT        | Jest tip tanımları                                         |

Veritabanı testleri, Node.js'in yerleşik [`node:sqlite`](https://nodejs.org/api/sqlite.html) modülüyle gerçek SQLite üzerinde çalışıyor. Ek bir paket kullanılmadı.

## İkonlar ve yazı tipleri

- **İkonlar:** [Material Design Icons](https://pictogrammers.com/library/mdi/), Pictogrammers topluluğu. Lisansı [Apache-2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE). @expo/vector-icons içindeki `MaterialCommunityIcons` yazı tipiyle kullanıldı.
- **Yazı tipi:** Ayrı bir yazı tipi kullanılmadı. Arayüzde ve toplardaki numaralarda telefonun sistem yazı tipi (Android'de Roboto) var.

## Görseller ve sesler

Projede dışarıdan alınmış görsel ya da ses dosyası yok.

| Varlık                                                                                                                       | Nasıl üretildi                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Masa, toplar, isteka, nişan çizgisi                                                                                          | Uygulama içinde Skia ile koddan çiziliyor (`src/render/`)                                                                                                                                 |
| Uygulama ikonu, Android uyarlanabilir ve tek renkli ikon, açılış görseli, favicon, ana ekranın 4 temalı arka planı ve logosu | `scripts/render-art.py` betiği sahneyi (8 topu, neon raf, parlak zemin, ışıklar) [Blender](https://www.blender.org/) içinde koddan kuruyor ve Cycles ile render ediyor (`npm run images`) |
| 6 ses efekti (vuruş, top, bant, cep, faul, galibiyet)                                                                        | `scripts/generate-sounds.mjs` betiği sinüs dalgaları ve gürültüyle sentezleyip WAV olarak yazıyor (`npm run sounds`)                                                                      |
| Avatarlar, başarım rozetleri                                                                                                 | Material Design Icons ikonları, oyuncunun seçtiği renkle                                                                                                                                  |

## Tasarım

- **Temalar:** Neon, Aqua, Ruby ve Chill temalarının renkleri, yazarın kendi önceki projesi [WordNerd](https://github.com/Emirhan-Ozz/WordNerd) içindeki `assets/css/style.css` dosyasından alındı. Masa renkleri bu paletlerden türetildi. Classic tema bilinen yeşil çuhalı, ahşap bantlı bilardo masası örnek alınarak bu projede seçildi.
- **Nişan ve vuruş kontrolleri:** Piyasadaki mobil bilardo oyunlarının kontrolleri incelendi; masada sürükleyerek istekayı döndürme, ayrı bir güç çubuğunu çekip bırakma ve ince ayar tekerleği fikri Miniclip'in [8 Ball Pool kontrol rehberinden](https://support.miniclip.com/hc/en-us/articles/35451942766865-Basic-Controls-Improving-your-skills-8-Ball-Pool) esinlendi. Kod, görsel ya da metin alınmadı; yalnızca kontrol fikri.

## Oyun kuralları

- **8 top kuralları:** World Pool-Billiard Association, _World Standardized Rules: 8-Ball_. [wpapool.com](https://wpapool.com). Uygulamada şu sadeleştirmeler var: cep söylenmiyor; grup, kurallı olarak sokulan ilk topa göre belirleniyor; açılışta giren 8 yerine konuyor.
- **Genel bilgi:** [Eight-ball](https://en.wikipedia.org/wiki/Eight-ball), Wikipedia.

## Fizik

- **Top ve masa ölçüleri:**
  - Top çapı 57,15 mm (2¼ inç): [Billiard ball](https://en.wikipedia.org/wiki/Billiard_ball), Wikipedia; WPA ekipman standartları.
  - 9 ft masanın oyun alanı 2,54 × 1,27 m (100 × 50 inç): [Billiard table](https://en.wikipedia.org/wiki/Billiard_table), Wikipedia.
- **Sürtünme ve esneklik katsayıları:** Dr. Dave Alciatore, Colorado State University, [Pool and Billiards Physics Resources](https://billiards.colostate.edu/).
  - Top ile çuha arasındaki kayma sürtünmesi 0,2: [TP B.5](https://billiards.colostate.edu/technical_proofs/new/TP_B-5.pdf).
  - Yuvarlanma direnci yaklaşık 0,01: [TP B.2](https://billiards.colostate.edu/technical_proofs/new/TP_B-2.pdf). Uygulamada 0,015 seçildi.
  - Toplar arası esneklik katsayısı 0,90–0,96: [Nisan 2005 makalesi](https://billiards.colostate.edu/bd_articles/2005/april05.pdf). Uygulamada 0,95 seçildi.
  - Bant katsayıları (esneklik 0,75, sürtünme 0,2) oyun hissine göre deneme yoluyla ayarlandı.
- **Kayma ve yuvarlanma hareketi:** Kaymadan yuvarlanmaya geçiş (2/7 oranı) ve falsonun açısal hıza dönüşmesi (5/2R katsayısı) dolu bir kürenin eylemsizlik momentinden (2/5·m·R²) türetildi. Bu, katı cisim dinamiğinin standart sonucu ve yukarıdaki Alciatore kaynaklarında da kullanılıyor.
- **Çarpışmalar:** İtme (impulse) tabanlı çarpışma çözümü ve [esneklik katsayısı](https://en.wikipedia.org/wiki/Coefficient_of_restitution). Wikipedia.
- **Bilgisayar rakibinin güç hesabı:** Beyaz topun hedefe, hedef topun cebe varması için gereken hız, yukarıdaki kayma ve yuvarlanma modelinden hesaplanıyor: top önce kayarak yavaşlıyor, kayma mesafesi (12/49)·v²/(μ·g) sonunda hızının 5/7'siyle yuvarlanmaya geçiyor, sonra yuvarlanma sürtünmesiyle yavaşlıyor. Toplar arası çarpışmada hedef topa geçen hız, kesme açısının kosinüsüyle orantılı alınıyor.
- **Sabit zaman adımı:** Glenn Fiedler, [Fix Your Timestep!](https://gafferongames.com/post/fix_your_timestep/), Gaffer On Games. Fiziğin ekran yenileme hızından bağımsız olarak 1/120 saniyelik adımlarla ilerlemesi ve biriken sürenin her karede tüketilmesi bu makaledeki yaklaşımı izliyor.

## Uyarlanan formüller ve algoritmalar

| Nerede                                      | Ne                                                                                            | Kaynak                                                                                                                                                                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/render-art.py`                     | sRGB renk değerini doğrusal renge çevirme (`to_linear`)                                       | [sRGB](https://en.wikipedia.org/wiki/SRGB) transfer fonksiyonu                                                                                                                                                            |
| `scripts/render-art.py`                     | Kenarların arka plan rengine yumuşak geçişi                                                   | [Smoothstep](https://en.wikipedia.org/wiki/Smoothstep)                                                                                                                                                                    |
| `scripts/generate-sounds.mjs`               | Tohumlu rastgele sayı üreteci (1664525, 1013904223 sabitleri)                                 | [Doğrusal eşlik üreteci](https://en.wikipedia.org/wiki/Linear_congruential_generator), Numerical Recipes sabitleri                                                                                                        |
| `scripts/generate-sounds.mjs`               | WAV dosya yapısı                                                                              | [WAV](https://en.wikipedia.org/wiki/WAV) (RIFF, 16 bit PCM)                                                                                                                                                               |
| `src/game/rack.ts`                          | Rafın karıştırılması                                                                          | [Fisher–Yates karıştırması](https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle)                                                                                                                                   |
| `src/physics/prediction.ts`                 | Nişan çizgisinin ilk değeceği topu bulma                                                      | Işın ile daire kesişimi (ikinci derece denklemin çözümü)                                                                                                                                                                  |
| `src/physics/prediction.ts`                 | Bandı, banda olan uzaklık kadar atlayarak arama                                               | Sphere tracing: John C. Hart, "Sphere Tracing: A Geometric Method for the Antialiased Ray Tracing of Implicit Surfaces", The Visual Computer, 1996                                                                        |
| `src/ai/cpuPlayer.ts`                       | Bilgisayarın nişan alması                                                                     | Hayalet top (ghost ball) yöntemi: beyaz, hedef topun cebe bakan arka yüzünden bir top çapı uzaktaki noktaya gönderiliyor. Dr. Dave Alciatore, [ghost-ball aiming](https://billiards.colostate.edu/faq/aiming/ghost-ball/) |
| `src/ai/cpuPlayer.ts`                       | Nişan ve güç hatasının normal dağılımla üretilmesi                                            | [Box–Muller dönüşümü](https://en.wikipedia.org/wiki/Box%E2%80%93Muller_transform)                                                                                                                                         |
| `src/ai/cpuPlayer.ts`                       | Yoldaki topları bulma                                                                         | Bir noktanın doğru parçasına uzaklığı (izdüşüm ile)                                                                                                                                                                       |
| `src/ai/cpuPlayer.test.ts`                  | Testlerde tohumlu rastgele sayı üreteci                                                       | Mulberry32 (Tommy Ettinger), [public domain](https://gist.github.com/tommyettinger/46a874533244883189143505d203312c)                                                                                                      |
| `src/account/password.ts`                   | Şifre hash'leme: rastgele 16 baytlık tuz, PBKDF2-HMAC-SHA256, 2000 tekrar, 32 baytlık anahtar | [RFC 8018](https://www.rfc-editor.org/rfc/rfc8018) (PKCS #5 v2.1), [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)                                 |
| `src/account/password.ts`                   | Hash'lerin sabit sürede karşılaştırılması                                                     | Zamanlama saldırılarına karşı tüm baytları XOR ile karşılaştırma ([timing attack](https://en.wikipedia.org/wiki/Timing_attack))                                                                                           |
| `src/db/repositories/cpuMatchRepository.ts` | Her oyuncunun bir seviyedeki en iyi galibiyetini seçme                                        | `ROW_NUMBER() OVER (PARTITION BY player_id ORDER BY ...)`, [SQLite pencere fonksiyonları](https://www.sqlite.org/windowfunctions.html)                                                                                    |
| `src/db/repositories/statsRepository.ts`    | Galibiyet serilerinin tek SQL sorgusunda hesaplanması                                         | "Gaps and islands" tekniği: `ROW_NUMBER() OVER` farkıyla ardışık galibiyetleri gruplama. [SQLite pencere fonksiyonları](https://www.sqlite.org/windowfunctions.html)                                                      |
| `src/render/ballOrientation.ts`             | Topun yönelimini açısal hızla döndürme                                                        | [Rodrigues dönme formülü](https://en.wikipedia.org/wiki/Rodrigues%27_rotation_formula)                                                                                                                                    |
| `src/render/ballOrientation.ts`             | Eksenlerin yeniden birim ve dik hâle getirilmesi                                              | [Gram–Schmidt yöntemi](https://en.wikipedia.org/wiki/Gram%E2%80%93Schmidt_process)                                                                                                                                        |
| `src/render/BallSprite.tsx`                 | Kürenin her pikselde topun kendi koordinatına çevrilmesi (shader)                             | [React Native Skia shader belgeleri](https://shopify.github.io/react-native-skia/docs/shaders/overview)                                                                                                                   |
| `src/render/BallSprite.tsx`                 | Numaranın küre yüzeyine yansıtılması: 2×2 matrisin döndür–ölçekle–döndür biçimine ayrılması   | 2×2 [tekil değer ayrışımının](https://en.wikipedia.org/wiki/Singular_value_decomposition) kapalı formülü; Jim Blinn, "Consider the Lowly 2×2 Matrix", IEEE Computer Graphics and Applications, 1996                       |

## Belgeler

- [Expo belgeleri](https://docs.expo.dev)
- [React Native belgeleri](https://reactnative.dev/docs/getting-started)
- [React Native Skia belgeleri](https://shopify.github.io/react-native-skia/)
- [Reanimated belgeleri](https://docs.swmansion.com/react-native-reanimated/)
- [SQLite belgeleri](https://www.sqlite.org/docs.html)

## Araçlar

- [Node.js](https://nodejs.org), npm
- [Android Studio](https://developer.android.com/studio) emülatörü ve `adb`
- [Expo Go](https://expo.dev/go)
- [Blender](https://www.blender.org/) 5.3 (GPL-3.0): uygulama ikonu, açılış görseli ve ana ekran görsellerinin 3B render'ı. Uygulamanın içinde Blender kodu yok; yalnızca ürettiği PNG dosyaları var. Blender'ın lisansı ürettiği görselleri kapsamıyor.
- [Git](https://git-scm.com) ve [GitHub](https://github.com)
