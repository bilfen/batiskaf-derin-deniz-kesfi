/* ==========================================================================
   BATISKAF · Derin Deniz Keşfi — ders verisi
   2. sınıf Coding · Dijital Batiskaf Tasarımı

   Bölgeler ve canlılar neal.fun/deep-sea sayfasındaki yerleşime göre alındı:
   sitedeki her canlının konumu ölçülüp derinliğe çevrildi (0 m → 11.000 m).
   Açıklamalar da sitenin Türkçe metinlerinden uyarlandı.
   ========================================================================== */

export const BOLGELER = [
  {
    no: 1, ad: 'Güneş Işığı', derin: [0, 200], renk: '#4fd8ff', su: '#28b0d4',
    gorev: 'Güneş ışığının ulaştığı üst katman. Buradaki canlıları tara ve keşif defterine yaz.',
  },
  {
    no: 2, ad: 'Alacakaranlık', derin: [200, 1000], renk: '#3fa8d8', su: '#13678c',
    gorev: 'Işık azalmaya başladı. 200 metreden sonra güneş ışığı ulaşmaz; projektörünü kullan.',
  },
  {
    no: 3, ad: 'Gece Yarısı', derin: [1000, 4000], renk: '#6f8dff', su: '#0c2a52',
    gorev: 'Burada güneş ışığı yok. Canlılar kendi ışıklarını üretir; sonarla yön bul.',
  },
  {
    no: 4, ad: 'Abisal', derin: [4000, 6000], renk: '#a97bff', su: '#1a1238',
    gorev: 'Sıcaklık neredeyse donma noktasında, basınç çok yüksek. Gövde dayanımını izle.',
  },
  {
    no: 5, ad: 'Hadal Derinliği', derin: [6000, 11000], renk: '#ffd166', su: '#120c2c',
    gorev: 'Okyanusun en derin çukurları. Aya giden insan sayısı buraya gidenlerden daha fazla.',
  },
];

export const CANLILAR = [
  {
    id: 'manati', ad: 'Manati', ing: 'Manatee', tur: 'manati', bolge: 1,
    derinlik: 2, x: -7, renk: 0x6f7a85, boyut: 1,
    bilgi: 'Manatiler ılık ve sığ sularda yaşar, su bitkileriyle beslenir. Güneş ışığının bol olduğu bu katmanda yaşayan iri bir otçuldur.',
    soru: {
      s: 'Batiskaf nedir?',
      secenekler: ['Derin denizleri inceleyen keşif aracı', 'Bir balık türü', 'Bir deniz oyuncağı'],
      dogru: 0,
      geri: 'Batiskaf, insanların gidemediği derin suları incelemek için kullanılan keşif aracıdır.',
    },
  },
  {
    id: 'denizaslani', ad: 'Deniz aslanı', ing: 'Sea lion', tur: 'fok', bolge: 1,
    derinlik: 134, x: 6, renk: 0x6d5b47, boyut: 1,
    bilgi: 'Deniz aslanları sığ sularda avlanır. Yüzgeçleriyle hızla yüzer, karada ise yürüyebilir.',
    soru: {
      s: 'Derinlere indikçe su basıncı ne olur?',
      secenekler: ['Azalır', 'Artar', 'Hiç değişmez'],
      dogru: 1,
      geri: 'Her 10 metrede basınç yaklaşık 1 atmosfer artar. Bu yüzden gövde kalın çelikten yapılır.',
    },
  },
  {
    id: 'yesilkaplumbaga', ad: 'Yeşil deniz kaplumbağası', ing: 'Green sea turtle', tur: 'kaplumbaga', bolge: 1,
    derinlik: 170, x: -2, renk: 0x5f7f5c, boyut: 1,
    bilgi: 'Yeşil deniz kaplumbağası yumurtalarını kumsala bırakır. Kabuğu onu korur; 170 metreye kadar dalabilir.',
    soru: {
      s: '200 metreden sonra güneş ışığı ne olur?',
      secenekler: ['Daha güçlenir', 'Renk değiştirir', 'Kaybolur'],
      dogru: 2,
      geri: 'Güneş ışığı 200 metreden sonra suya işlemez. O yüzden derinler zifiri karanlıktır.',
    },
  },
  {
    id: 'yunus', ad: 'Şişe burunlu yunus', ing: 'Bottlenose dolphin', tur: 'memeli', bolge: 2,
    derinlik: 287, x: 5, renk: 0x8fa9bd, boyut: 1,
    bilgi: 'Şişe burunlu yunuslar 287 metreye kadar dalar. Ses dalgalarıyla çevrelerini görürler; buna ekolokasyon denir.',
    soru: {
      s: 'Batiskaf karanlıkta neyle görür?',
      secenekler: ['Projektör ışığıyla', 'Ay ışığıyla', 'Safra demirleriyle'],
      dogru: 0,
      geri: 'Projektörler aracın dışındadır ve karanlık derinlikleri aydınlatır.',
    },
  },
  {
    id: 'japonyengeci', ad: 'Japon örümcek yengeci', ing: 'Japanese spider crab', tur: 'yengec', bolge: 2,
    derinlik: 638, x: -9, renk: 0xc0703c, boyut: 1.2,
    bilgi: 'Japon örümcek yengeci, bacak açıklığı 3,8 metreye kadar ulaşabilen bilinen en büyük yengeçtir.',
    soru: {
      s: 'Sensör ne işe yarar?',
      secenekler: ['Yemek pişirir', 'Çevreden gelen bilgileri algılar', 'Suyu ısıtır'],
      dogru: 1,
      geri: 'Sensörler sıcaklık, basınç, hız gibi değerleri algılayıp elektrik sinyaline çevirir.',
    },
  },
  {
    id: 'fener', ad: 'Fener balığı', ing: 'Anglerfish', tur: 'fener', bolge: 2,
    derinlik: 830, x: 3, renk: 0x2d3b4a, boyut: 1,
    bilgi: 'Fener balıkları karanlıkta avlarını çekmek için biyolüminesans (kendi ışığını üreten) bir olta kullanır.',
    soru: {
      s: 'Batiskafın kabini neden yuvarlak (küre) yapılır?',
      secenekler: ['Daha hızlı gitsin diye', 'Işık daha iyi geçsin diye', 'Basınç her yönden eşit dağılsın diye'],
      dogru: 2,
      geri: 'Küre biçimi basıncı her yönden eşit dağıtır; bu yüzden en dayanıklı biçimdir.',
    },
  },
  {
    id: 'goblin', ad: 'Goblin köpekbalığı', ing: 'Goblin shark', tur: 'kopekbaligi', bolge: 3,
    derinlik: 1289, x: 8, renk: 0x9a8f96, boyut: 1.4,
    bilgi: 'Goblin köpekbalıkları 125 milyon yıldır var olan bir soyun yaşayan tek türüdür; bu yüzden “yaşayan fosil” denir.',
    soru: {
      s: 'Batiskaf nasıl aşağı iner?',
      secenekler: ['Safra (ağırlık) alarak', 'Yelken açarak', 'Kanat çırparak'],
      dogru: 0,
      geri: 'Ağırlık artınca batma hızı artar. Safra (ağırlık) boşaltılınca araç yükselir.',
    },
  },
  {
    id: 'isopod', ad: 'Dev izopod', ing: 'Giant isopod', tur: 'kabuklu', bolge: 3,
    derinlik: 2099, x: -6, renk: 0xc19a6b, boyut: 1.1,
    bilgi: 'Derin denizde yiyecek bulmak zordur. Esaret altındaki bir dev izopod beş yıl boyunca hiçbir şey yememiştir.',
    soru: {
      s: 'Batiskafın kabini neden kalın çelikten yapılır?',
      secenekler: ['Su basıncına dayansın diye', 'Daha hafif olsun diye', 'İçi serin olsun diye'],
      dogru: 0,
      geri: 'Kabin 10–20 cm kalın çelikten yapılır; derin denizdeki büyük basınca dayanır.',
    },
  },
  {
    id: 'vampir', ad: 'Vampir kalamar', ing: 'Vampire squid', tur: 'kalamar', bolge: 3,
    derinlik: 2903, x: 2, renk: 0x7a2740, boyut: 0.9,
    bilgi: 'Vampir kalamarlar, daha sığ sulardan aşağı çöken organik maddelerden oluşan deniz karıyla beslenir.',
    soru: {
      s: 'Batiskafı denizaltından ayıran en önemli özellik nedir?',
      secenekler: ['Yolcu taşıması', 'Daha hızlı gitmesi', 'Çok daha derine inip basınca dayanması'],
      dogru: 2,
      geri: 'Batiskaf bir keşif aracıdır: denizaltından çok daha derine inip yüksek basınca dayanır.',
    },
  },
  {
    id: 'denizdomuzu', ad: 'Deniz domuzu', ing: 'Sea pig', tur: 'hiyar', bolge: 4,
    derinlik: 4499, x: -5, renk: 0xf0b8c8, boyut: 1,
    bilgi: 'Deniz domuzu aslında bir deniz hıyarıdır. Şişman, pembe gövdesiyle deniz tabanındaki çamurda besin arar.',
    soru: {
      s: 'Batiskafın dışında hangi araçlar bulunur?',
      secenekler: ['Projektörler, kameralar ve sensörler', 'Yatak ve mutfak', 'Uçak kanatları'],
      dogru: 0,
      geri: 'Projektör, kamera ve sensörler aracın dışındadır; karanlıkta görmeyi ve bilgi toplamayı sağlar.',
    },
  },
  {
    id: 'megamouth', ad: 'Büyük ağızlı köpekbalığı', ing: 'Megamouth shark', tur: 'kopekbaligi', bolge: 4,
    derinlik: 4598, x: 7, renk: 0x737a82, boyut: 1.45, buyukAgiz: true,
    bilgi: 'Büyük ağızlı köpekbalığı en büyük köpekbalığı türlerinden biridir; bazılarının boyu 7 metreye ulaşır.',
    soru: {
      s: 'Teknoloji, insanların gidemediği yerlere nasıl yardım eder?',
      secenekler: ['Hiç yardım etmez', 'Oraya araç gönderip bilgi ve görüntü toplar', 'Oraları haritadan siler'],
      dogru: 1,
      geri: 'İnsanların gidemediği yerlere araçlar gönderilir; toplanan bilgi ve görüntülerle oraları tanırız.',
    },
  },
  {
    id: 'ucayak', ad: 'Üçayak balığı', ing: 'Tripod fish', tur: 'tripod', bolge: 4,
    derinlik: 4799, x: -9, renk: 0xd8d2c4, boyut: 0.9,
    bilgi: 'Üçayak balığı, üç uzun yüzgeciyle deniz tabanında üç ayak gibi durur ve avının gelmesini bekler.',
    soru: {
      s: 'Batiskafın sabit bir hızı var mıdır?',
      secenekler: ['Evet, hep aynı hızda gider', 'Hayır; ağırlaştıkça daha hızlı batar', 'Sadece geceleri hızlanır'],
      dogru: 1,
      geri: 'Batiskafın belirli bir hızı yoktur: ağırlığı artınca daha hızlı batar, safra bırakınca yavaşlar.',
    },
  },
  {
    id: 'tarakli', ad: 'Taraklı', ing: 'Comb jelly', tur: 'tarakli', bolge: 5,
    derinlik: 7217, x: 9, renk: 0x8ff0ff, boyut: 1,
    bilgi: 'Taraklılar 500 milyon yıldır var. Denizanasına benzeseler de onlarla yakın akraba değiller.',
    soru: {
      s: 'Okyanusun en derin çukuru yaklaşık kaç metredir?',
      secenekler: ['100 m', '1.000 m', '11.000 m'],
      dogru: 2,
      geri: 'Mariana Çukuru’ndaki Challenger Deep yaklaşık 11.000 m derinliğindedir.',
    },
  },
  {
    id: 'salyangoz', ad: 'Hadal salyangoz balığı', ing: 'Hadal snailfish', tur: 'balik', bolge: 5,
    derinlik: 8177, x: -3, renk: 0xf2e6e9, boyut: 0.9,
    bilgi: 'Hadal salyangoz balığı 8 km’den derinde yaşar. Kemikleri esnektir ve büyük basınca dayanır.',
    soru: {
      s: 'Challenger Deep’e ilk kez kimler indi?',
      secenekler: ['Neil Armstrong ve Buzz Aldrin', 'Jacques Piccard ve Don Walsh', 'Auguste Piccard ve Don Walsh'],
      dogru: 1,
      geri: '1960’ta Jacques Piccard ve Don Walsh, Trieste adlı batiskaf ile Challenger Deep’e indi.',
    },
  },
  {
    id: 'amfipod', ad: 'Hadal amfipod', ing: 'Hadal amphipod', tur: 'kabuklu', bolge: 5,
    derinlik: 10322, x: 6, renk: 0xe9cfa5, boyut: 1.1,
    bilgi: 'Hadal amfipodlar okyanusun en derin çukurlarında yaşar. Jacques ve Don, 10 km derinde bile pencereden canlılar görmüştü.',
    soru: {
      s: 'Batiskaf neden kamera ve ışık taşır?',
      secenekler: ['Karanlıkta görmek ve görüntü almak için', 'Balıkları korkutmak için', 'Aracı ısıtmak için'],
      dogru: 0,
      geri: 'Kamera ve projektörler derinlerin görüntüsünü kaydeder; böylece bilim insanları inceler.',
    },
  },
];

export const TOPLAM_CANLI = CANLILAR.length;

export const bolgeCanlilari = (no) => CANLILAR.filter((c) => c.bolge === no);
