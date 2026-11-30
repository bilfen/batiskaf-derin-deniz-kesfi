# Batiskaf · Derin Deniz Keşfi

2. sınıf **Coding · Dijital Batiskaf Tasarımı** haftası için 3B keşif oyunu.
Öğrenci bir batiskafı kullanır, okyanusun en derin noktasına (11.000 m) kadar
iner; derinlere indikçe artan karanlıkla ve basınçla baş eder. Radar ve hedef oku
canlıyı gösterir; tek tuşla (BOŞLUK) ışık yanar, sensör tarar, robot kolu örnek
alır ve ders planının mini sorusu gelir.

## Neler var?

Bölgeler, canlılar, derinlikler ve kısa bilgiler **neal.fun/deep-sea** sayfasındaki
yerleşimden alındı: sitedeki her canlının konumu ölçülüp derinliğe çevrildi
(0 m → 11.000 m) ve sitenin Türkçe açıklamaları kullanıldı.

| Bölge | Derinlik | Canlılar (sitedeki derinlikleriyle) |
|---|---|---|
| I · Güneş Işığı | 0–200 m | Manati (2 m), deniz aslanı (134 m), yeşil deniz kaplumbağası (170 m) |
| II · Alacakaranlık | 200–1000 m | Şişe burunlu yunus (287 m), Japon örümcek yengeci (638 m), fener balığı (830 m) |
| III · Gece Yarısı | 1000–4000 m | Goblin köpekbalığı (1.289 m), dev izopod (2.099 m), vampir kalamar (2.903 m) |
| IV · Abisal | 4000–6000 m | Deniz domuzu (4.499 m), büyük ağızlı köpekbalığı (4.598 m), üçayak balığı (4.799 m) |
| V · Hadal | 6000–11000 m | Taraklı (7.217 m), hadal salyangoz balığı (8.177 m), hadal amfipod (10.322 m) |

## Oyun mekaniği

- **Derinlik:** İniş engeli yoktur; 0–11.000 m arasında her zaman serbestçe
  inilip çıkılabilir. Alacakaranlık (200–1.000 m) ve sonrası oyunun ana sahnesidir.
- **Basınç:** Her 10 metrede basınç yaklaşık 1 atmosfer artar. Gövde sınırının
  (9.000 m) altında gövde dayanımı yavaşça düşer ve uyarı gelir; gövde kendini
  onarır, oyuncu hiçbir zaman yüzeye geri atılmaz.
- **Tek tuş (BOŞLUK):** Işık ve sensör hep açık; radarda ve hedef panelinde
  yakındaki canlı, mesafesi ve yönü görünür. BOŞLUK’a basınca ışık yanar, sensör
  tarar ve menzildeki canlıdan robot koluyla örnek alınır; mini soru gelir.
- **Karanlık:** 200 metreden sonra güneş ışığı kalmaz; projektör o yüzden hep açık.
- **Sorular:** 2. sınıf “Dijital Batiskaf Tasarımı” ders planından: batiskafın
  görevi, küre kabin, çelik gövde, basınç, sensör, projektör, safra ve
  Challenger Deep keşfi.
- **İlerleme:** Bir bölgedeki tüm canlılar kaydedilince gövde güçlenir ve basınç
  uyarı derinliği bir adım derinleşir.
- **Keşif defteri:** 15 canlının adı, derinliği ve kısa bilgisi; 24 bölüm sonunda
  indirilebilir `.txt` keşif raporu.
- İlerleme tarayıcıda (`localStorage`) saklanır.

## Kullanım

- `W` `S` · yüksel / derine in &nbsp;·&nbsp; `A` `D` · sağa / sola
- `BOŞLUK` · incele: ışık + sensör + robot kolu (tek tuş)
- Ekrandaki ok ve “İncele · örnek al” düğmesi de çalışır.

## Geliştirme

```bash
bun install
bun run dev     # http://127.0.0.1:5175
bun run build   # dist/
```

Harici CDN ya da görsel dosya yoktur; tüm 3B sahne, modeller ve dokular kodla
üretilir (okulda çevrimdışı çalışır).

## Yayın

Oyun canlıda:

- GitHub Pages: <https://bilfen.github.io/batiskaf-derin-deniz-kesfi/>
- Freebuff Sites: <https://batiskaf-derin-deniz-kesfi-d8yj9x.freebuff.site>

GitHub deposu: <https://github.com/bilfen/batiskaf-derin-deniz-kesfi>
(`main` = kaynak kod, `gh-pages` = derlenmiş `dist/` çıktısı).

Güncelleme için:

```bash
bun run build
git push origin main
# dist/ içeriğini gh-pages dalına gönder (GitHub Pages oradan yayınlar)
```

Freebuff Sites tarafında ise `sites.deploy.json` manifesti `dist/` klasörünü
`sites.worker.js` üzerinden sunar; yeniden dağıtım aynı manifestle yapılır.
