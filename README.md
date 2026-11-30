# Batiskaf · Derin Deniz Keşfi

2. sınıf **Coding · Dijital Batiskaf Tasarımı** haftası için 3B keşif oyunu.
Öğrenci bir batiskafı kullanır, derinlere indikçe artan basınçla ve karanlıkla
baş eder, projektör ve sonarla deniz canlılarını bulur, tarayıp keşif defterine
kaydeder ve her canlıda dersin mini sorusuyla bilgisini pekiştirir.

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

- **Basınç:** Derinlik arttıkça atmosfer basıncı yükselir. Gövde sınırı aşılırsa
  gövde dayanımı düşer; güvenli derinliğe dönünce onarılır.
- **Karanlık:** 200 metreden sonra güneş ışığı kalmaz. Projektör (F) ve canlıların
  biyolüminesans ışığı tek kaynaktır.
- **Sensör:** Sonar (Boşluk) dalgası yakındaki canlıları radarda işaretler.
- **Tarama:** Yakındaki canlıyı E ile tara; tarama bitince mini soru gelir.
- **İlerleme:** Bir bölgedeki tüm canlılar kaydedilince gövde güçlenir ve daha
  derine inme sınırı açılır.
- **Keşif defteri:** 15 canlının adı, derinliği ve kısa bilgisi; 24 bölüm sonunda
  indirilebilir `.txt` keşif raporu.
- İlerleme tarayıcıda (`localStorage`) saklanır.

## Kullanım

- `W` `S` · yüksel / derine in &nbsp;·&nbsp; `A` `D` · sağa / sola
- `F` · projektör &nbsp;·&nbsp; `Boşluk` · sonar &nbsp;·&nbsp; `E` · tara
- Ekrandaki ok ve aksiyon düğmeleri de çalışır.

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
