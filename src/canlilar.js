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
      s: 'Batiskaf neden küre (yuvarlak) biçiminde yapılır?',
      secenekler: ['Basınç her yönden eşit dağılsın diye', 'Daha hızlı yüzsün diye', 'Işık daha iyi geçsin diye'],
      dogru: 0,
      geri: 'Küresel yüzey basıncı her yönden eşit dağıtır; bu yüzden en dayanıklı biçimdir.',
    },
  },
  {
    id: 'denizaslani', ad: 'Deniz aslanı', ing: 'Sea lion', tur: 'fok', bolge: 1,
    derinlik: 134, x: 6, renk: 0x6d5b47, boyut: 1,
    bilgi: 'Deniz aslanları sığ sularda avlanır. Yüzgeçleriyle hızla yüzer, karada ise yürüyebilir.',
    soru: {
      s: 'Derinlere indikçe su basıncı ne olur?',
      secenekler: ['Artar', 'Azalır', 'Hiç değişmez'],
      dogru: 0,
      geri: 'Her 10 metrede basınç yaklaşık 1 atmosfer artar. Bu yüzden gövde kalın çelikten yapılır.',
    },
  },
  {
    id: 'yesilkaplumbaga', ad: 'Yeşil deniz kaplumbağası', ing: 'Green sea turtle', tur: 'kaplumbaga', bolge: 1,
    derinlik: 170, x: -2, renk: 0x5f7f5c, boyut: 1,
    bilgi: 'Yeşil deniz kaplumbağası yumurtalarını kumsala bırakır. Kabuğu onu korur; 170 metreye kadar dalabilir.',
    soru: {
      s: '200 metreden sonra güneş ışığı ne olur?',
      secenekler: ['Kaybolur', 'Daha da güçlenir', 'Renk değiştirir'],
      dogru: 0,
      geri: 'Güneş ışığı 200 metreden sonra suya işlemez. O yüzden derinler zifiri karanlıktır.',
    },
  },
  {
    id: 'yunus', ad: 'Şişe burunlu yunus', ing: 'Bottlenose dolphin', tur: 'memeli', bolge: 2,
    derinlik: 287, x: 5, renk: 0x8fa9bd, boyut: 1,
    bilgi: 'Şişe burunlu yunuslar 287 metreye kadar dalar. Ses dalgalarıyla çevrelerini görürler; buna ekolokasyon denir.',
    soru: {
      s: 'Batiskafın zifiri karanlıkta görmesini ne sağlar?',
      secenekler: ['Projektör (güçlü ışık)', 'Pervane', 'Safra demirleri'],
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
      secenekler: ['Çevreden gelen bilgileri algılar', 'Yemek pişirir', 'Suyu ısıtır'],
      dogru: 0,
      geri: 'Sensörler sıcaklık, basınç, hız gibi değerleri algılayıp elektrik sinyaline çevirir.',
    },
  },
  {
    id: 'fener', ad: 'Fener balığı', ing: 'Anglerfish', tur: 'fener', bolge: 2,
    derinlik: 830, x: 3, renk: 0x2d3b4a, boyut: 1,
    bilgi: 'Fener balıkları karanlıkta avlarını çekmek için biyolüminesans (kendi ışığını üreten) bir olta kullanır.',
    soru: {
      s: 'Fener balığı karanlıkta avını nasıl kendine çeker?',
      secenekler: ['Başındaki ışıklı oltayla', 'Yüksek sesle', 'Kuyruğunu sallayarak'],
      dogru: 0,
      geri: 'Başının üstündeki ışıklı olta biyolüminesanstır: canlı kendi ışığını üretir.',
    },
  },
  {
    id: 'goblin', ad: 'Goblin köpekbalığı', ing: 'Goblin shark', tur: 'kopekbaligi', bolge: 3,
    derinlik: 1289, x: 8, renk: 0x9a8f96, boyut: 1.4,
    bilgi: 'Goblin köpekbalıkları 125 milyon yıldır var olan bir soyun yaşayan tek türüdür; bu yüzden “yaşayan fosil” denir.',
    soru: {
      s: 'Goblin köpekbalığına neden “yaşayan fosil” denir?',
      secenekler: ['125 milyon yıllık bir soyun son temsilcisi olduğu için', 'Taş gibi sert olduğu için', 'Hiç hareket etmediği için'],
      dogru: 0,
      geri: 'Goblin köpekbalığı çok eski bir soyun günümüzde yaşayan tek türüdür.',
    },
  },
  {
    id: 'isopod', ad: 'Dev izopod', ing: 'Giant isopod', tur: 'kabuklu', bolge: 3,
    derinlik: 2099, x: -6, renk: 0xc19a6b, boyut: 1.1,
    bilgi: 'Derin denizde yiyecek bulmak zordur. Esaret altındaki bir dev izopod beş yıl boyunca hiçbir şey yememiştir.',
    soru: {
      s: 'Derin denizde yiyecek zor bulunduğu için canlılar ne yapar?',
      secenekler: ['Uzun süre aç kalabilir', 'Sürekli yer', 'Yemek yemez'],
      dogru: 0,
      geri: 'Derin deniz canlıları uzun açlıklara dayanacak şekilde uyum sağlamıştır.',
    },
  },
  {
    id: 'vampir', ad: 'Vampir kalamar', ing: 'Vampire squid', tur: 'kalamar', bolge: 3,
    derinlik: 2903, x: 2, renk: 0x7a2740, boyut: 0.9,
    bilgi: 'Vampir kalamarlar, daha sığ sulardan aşağı çöken organik maddelerden oluşan deniz karıyla beslenir.',
    soru: {
      s: 'Deniz karı nedir?',
      secenekler: ['Yukarıdan aşağı çöken organik parçacıklar', 'Denizin dibindeki kar', 'Bir balık türü'],
      dogru: 0,
      geri: 'Deniz karı, üst katmanlardan aşağı süzülen küçük organik parçacıklardır; derinlerin besinidir.',
    },
  },
  {
    id: 'denizdomuzu', ad: 'Deniz domuzu', ing: 'Sea pig', tur: 'hiyar', bolge: 4,
    derinlik: 4499, x: -5, renk: 0xf0b8c8, boyut: 1,
    bilgi: 'Deniz domuzu aslında bir deniz hıyarıdır. Şişman, pembe gövdesiyle deniz tabanındaki çamurda besin arar.',
    soru: {
      s: 'Batiskaf nasıl aşağı iner?',
      secenekler: ['Safra (ağırlık) alarak', 'Yelken açarak', 'Kanat çırparak'],
      dogru: 0,
      geri: 'Ağırlık artınca batma hızı artar. Safra boşaltılınca araç yükselir.',
    },
  },
  {
    id: 'megamouth', ad: 'Büyük ağızlı köpekbalığı', ing: 'Megamouth shark', tur: 'kopekbaligi', bolge: 4,
    derinlik: 4598, x: 7, renk: 0x737a82, boyut: 1.45, buyukAgiz: true,
    bilgi: 'Büyük ağızlı köpekbalığı en büyük köpekbalığı türlerinden biridir; bazılarının boyu 7 metreye ulaşır.',
    soru: {
      s: 'Batiskafın kalın çelik küresi neye dayanacak şekilde yapılır?',
      secenekler: ['Su basıncına', 'Rüzgâra', 'Aşırı sıcağa'],
      dogru: 0,
      geri: 'Kabin çeliği 10–20 cm kalınlığındadır; derin denizdeki büyük basınca dayanır.',
    },
  },
  {
    id: 'ucayak', ad: 'Üçayak balığı', ing: 'Tripod fish', tur: 'tripod', bolge: 4,
    derinlik: 4799, x: -9, renk: 0xd8d2c4, boyut: 0.9,
    bilgi: 'Üçayak balığı, üç uzun yüzgeciyle deniz tabanında üç ayak gibi durur ve avının gelmesini bekler.',
    soru: {
      s: 'Batiskafı denizaltından ayıran en önemli özellik nedir?',
      secenekler: ['Çok daha derine ve yüksek basınca dayanması', 'Yolcu taşıması', 'Daha hızlı gitmesi'],
      dogru: 0,
      geri: 'Batiskaf bir keşif aracıdır; denizaltından çok daha derine inebilir.',
    },
  },
  {
    id: 'tarakli', ad: 'Taraklı', ing: 'Comb jelly', tur: 'tarakli', bolge: 5,
    derinlik: 7217, x: 9, renk: 0x8ff0ff, boyut: 1,
    bilgi: 'Taraklılar 500 milyon yıldır var. Denizanasına benzeseler de onlarla yakın akraba değiller.',
    soru: {
      s: 'Taraklılar denizanası mıdır?',
      secenekler: ['Hayır, denizanasıyla yakın akraba değiller', 'Evet, aynı canlıdır', 'Evet, ama daha büyüktür'],
      dogru: 0,
      geri: 'Taraklılar denizanasına benzer ama ayrı bir canlı grubudur; 500 milyon yıldır yaşıyorlar.',
    },
  },
  {
    id: 'salyangoz', ad: 'Hadal salyangoz balığı', ing: 'Hadal snailfish', tur: 'balik', bolge: 5,
    derinlik: 8177, x: -3, renk: 0xf2e6e9, boyut: 0.9,
    bilgi: 'Hadal salyangoz balığı 8 km’den derinde yaşar. Kemikleri esnektir ve büyük basınca dayanır.',
    soru: {
      s: 'Dünyanın en derin okyanus çukuru yaklaşık kaç metre derindir?',
      secenekler: ['11.000 m', '1.000 m', '100 m'],
      dogru: 0,
      geri: 'Mariana Çukuru’nun en derin noktası Challenger Deep yaklaşık 11 km’dir.',
    },
  },
  {
    id: 'amfipod', ad: 'Hadal amfipod', ing: 'Hadal amphipod', tur: 'kabuklu', bolge: 5,
    derinlik: 10322, x: 6, renk: 0xe9cfa5, boyut: 1.1,
    bilgi: 'Hadal amfipodlar okyanusun en derin çukurlarında yaşar. Jacques ve Don, 10 km derinde bile pencereden canlılar görmüştü.',
    soru: {
      s: 'Challenger Deep’e ilk kez kimler indi?',
      secenekler: ['Jacques Piccard ve Don Walsh', 'Neil Armstrong ve Buzz Aldrin', 'Auguste Piccard ve Don Walsh'],
      dogru: 0,
      geri: '1960’ta Jacques Piccard ve Don Walsh, Trieste adlı batiskafın içinde Challenger Deep’e indi.',
    },
  },
];

export const TOPLAM_CANLI = CANLILAR.length;

export const bolgeCanlilari = (no) => CANLILAR.filter((c) => c.bolge === no);
