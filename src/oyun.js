import { dunyaKur } from './dunya.js';
import { BOLGELER, CANLILAR, TOPLAM_CANLI, bolgeCanlilari } from './canlilar.js';

/* ==========================================================================
   BATISKAF · Derin Deniz Keşfi — oyun denetleyicisi
   İniş, basınç, karanlık, projektör, sonar, tarama, keşif defteri, mini sorular.
   ========================================================================== */

const KIRILMA_D = [0, 200, 1000, 4000, 6000, 11000];
const KIRILMA_Y = [0, -50, -100, -152, -204, -260];
// Gövde uyarı derinliği: inme engeli yoktur, okyanusun dibine (11.000 m) kadar
// her zaman inilebilir. Sınırın altında gövde yavaşça zorlanır ve uyarır;
// tamamlanan her bölge gövdeyi güçlendirip bu uyarıyı derinleştirir.
const SINIRLAR = [9000, 9500, 10000, 10500, 11000];
const YAKIN_DX = 10; // robot kolunun uzanabildiği yatay mesafe (sahne birimi)
const YAKIN_DY = 8;  // robot kolunun uzanabildiği dikey mesafe
const ANAHTAR = 'batiskaf-kayit-v2';

const kirp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;

function derinlikToY(d) {
  d = kirp(d, 0, 11000);
  for (let i = 0; i < KIRILMA_D.length - 1; i++) {
    if (d <= KIRILMA_D[i + 1] || i === KIRILMA_D.length - 2) {
      const k = (d - KIRILMA_D[i]) / (KIRILMA_D[i + 1] - KIRILMA_D[i]);
      return lerp(KIRILMA_Y[i], KIRILMA_Y[i + 1], k);
    }
  }
  return -260;
}

function yToDerinlik(y) {
  y = kirp(y, -260, 0);
  for (let i = 0; i < KIRILMA_Y.length - 1; i++) {
    if (y >= KIRILMA_Y[i + 1] || i === KIRILMA_Y.length - 2) {
      const k = (y - KIRILMA_Y[i]) / (KIRILMA_Y[i + 1] - KIRILMA_Y[i]);
      return lerp(KIRILMA_D[i], KIRILMA_D[i + 1], k);
    }
  }
  return 11000;
}

const bolgeNo = (d) => {
  for (let i = 0; i < BOLGELER.length; i++) if (d <= BOLGELER[i].derin[1]) return BOLGELER[i].no;
  return 5;
};

/* --------------------------------------------------------------------- durum */
const S = {
  basladi: false,
  duraklat: false,
  x: 0,
  y: 0,
  derinlik: 0,
  hiz: 0,
  yatis: 0,
  donus: 0,
  bakis: 0,
  bakisHedef: 0,
  egim: 0,
  egimHedef: 0,
  govde: 1,
  dayanim: 100,
  enerji: 100,
  projektor: true,
  sensor: false,
  sensorPing: 0,
  ornek: null,
  kol: null,
  hedef: null,
  menzilSon: null,
  kayitli: [],
  yildiz: {},
  bolgeTamam: [],
  sonBolge: 0,
  sonUyari: 0,
  sonKayitBolge: 0,
};

const kap = document.getElementById('sahne');
const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');
const taramaEl = document.getElementById('tarama');

const D = dunyaKur(kap);

/* ------------------------------------------------------------------ canlılar */
const YERLESIK = new Map();
CANLILAR.forEach((c) => {
  const kayit = D.canliEkle(c, derinlikToY(c.derinlik));
  YERLESIK.set(c.id, kayit);
});

/* -------------------------------------------------------------------- yardımcı */
function toast(mesaj, sure = 2600) {
  toastEl.textContent = mesaj;
  toastEl.classList.add('gorunur');
  window.clearTimeout(toast._z);
  toast._z = window.setTimeout(() => toastEl.classList.remove('gorunur'), sure);
}

function modal(html) {
  overlayEl.innerHTML = `<div class="modal">${html}</div>`;
  overlayEl.classList.add('gorunur');
  S.duraklat = true;
}

function modalKapat() {
  overlayEl.classList.remove('gorunur');
  overlayEl.innerHTML = '';
  S.duraklat = false;
}

const kayitliMi = (id) => S.kayitli.includes(id);
const yildizToplam = () => Object.values(S.yildiz).reduce((a, b) => a + b, 0);

function kaydet() {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify({
      kayitli: S.kayitli, yildiz: S.yildiz, govde: S.govde, bolgeTamam: S.bolgeTamam,
    }));
  } catch { /* depolama kapalıysa sorun değil */ }
}

function yukle() {
  try {
    const ham = localStorage.getItem(ANAHTAR);
    if (!ham) return;
    const k = JSON.parse(ham);
    if (Array.isArray(k.kayitli)) S.kayitli = k.kayitli;
    if (k.yildiz && typeof k.yildiz === 'object') S.yildiz = k.yildiz;
    if (Array.isArray(k.bolgeTamam)) S.bolgeTamam = k.bolgeTamam;
    S.govde = kirp(Number(k.govde) || 1, 1, 5);
  } catch { /* bozuk kayıt yok sayılır */ }
}

/* ------------------------------------------------------------------- girişler */
const tuslar = new Set();
const TUS_HARITA = {
  ArrowLeft: 'sol', KeyA: 'sol',
  ArrowRight: 'sag', KeyD: 'sag',
  ArrowUp: 'yukari', KeyW: 'yukari',
  ArrowDown: 'asagi', KeyS: 'asagi',
};

window.addEventListener('keydown', (e) => {
  if (!S.basladi) return;
  if (TUS_HARITA[e.code]) { tuslar.add(TUS_HARITA[e.code]); e.preventDefault(); return; }
  if (e.code === 'KeyF') { e.preventDefault(); projektorDegistir(); return; }
  if (e.code === 'KeyQ') { e.preventDefault(); sensorDegistir(); return; }
  if (e.code === 'KeyR') { e.preventDefault(); kolIndir(); return; }
  if (e.code === 'Escape' && S.ornek) ornekIptal();
});
window.addEventListener('keyup', (e) => {
  if (TUS_HARITA[e.code]) tuslar.delete(TUS_HARITA[e.code]);
});
window.addEventListener('blur', () => {
  tuslar.clear();
  bakisTuslari.clear();
  surukleme = null;
  kap.classList.remove('cevir');
});

document.querySelectorAll('[data-tus]').forEach((btn) => {
  const yon = btn.dataset.tus;
  const bas = (ev) => { ev.preventDefault(); tuslar.add(yon); };
  const birak = () => tuslar.delete(yon);
  btn.addEventListener('pointerdown', bas);
  btn.addEventListener('pointerup', birak);
  btn.addEventListener('pointerleave', birak);
  btn.addEventListener('pointercancel', birak);
});

/* ------------------------------------------------------- etrafına bakma (360°) */
const BAKIS_HIZ = 1.9; // rad/sn — dön düğmeleri basılı tutulunca
const bakisTuslari = new Set();
let surukleme = null;

kap.addEventListener('pointerdown', (e) => {
  if (!S.basladi || S.duraklat) return;
  surukleme = { id: e.pointerId, x: e.clientX, y: e.clientY };
  kap.classList.add('cevir');
  try { kap.setPointerCapture(e.pointerId); } catch { /* test olaylarında gerekmez */ }
});

kap.addEventListener('pointermove', (e) => {
  if (!surukleme || surukleme.id !== e.pointerId) return;
  S.bakisHedef += (e.clientX - surukleme.x) * 0.007;
  S.egimHedef = kirp(S.egimHedef + (e.clientY - surukleme.y) * 0.004, -0.18, 0.45);
  surukleme.x = e.clientX;
  surukleme.y = e.clientY;
});

function surukleBirak(e) {
  if (!surukleme || surukleme.id !== e.pointerId) return;
  surukleme = null;
  kap.classList.remove('cevir');
}
kap.addEventListener('pointerup', surukleBirak);
kap.addEventListener('pointercancel', surukleBirak);

document.querySelectorAll('[data-bakis]').forEach((btn) => {
  const yon = Number(btn.dataset.bakis);
  const bas = (ev) => { ev.preventDefault(); bakisTuslari.add(yon); };
  const birak = () => bakisTuslari.delete(yon);
  btn.addEventListener('pointerdown', bas);
  btn.addEventListener('pointerup', birak);
  btn.addEventListener('pointerleave', birak);
  btn.addEventListener('pointercancel', birak);
});

overlayEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === 'kapat') { modalKapat(); devamKontrol(); }
  if (act === 'basla') { modalKapat(); S.basladi = true; toast('Başladık! ▲ ile yüksel, ▼ ile derine in. Etrafına bakmak için denizi sürükle.', 4600); }
  if (act === 'defter') defterAc();
  if (act === 'yardim') yardimAc();
  if (act === 'rapor') raporIndir();
  if (act === 'sifirla') sifirla();
});

document.querySelector('[data-act="defter"]').addEventListener('click', defterAc);
document.querySelector('[data-act="yardim"]').addEventListener('click', yardimAc);
document.getElementById('proj-btn').addEventListener('click', projektorDegistir);
document.getElementById('sensor-btn').addEventListener('click', sensorDegistir);
document.getElementById('kol-btn').addEventListener('click', kolIndir);

/* -------------------------------------------------------------------- eylemler */
function projektorDegistir() {
  if (!S.basladi) return;
  if (S.enerji <= 2 && !S.projektor) {
    toast('Enerji bitti. Biraz bekle, projektör kendi dolar.');
    return;
  }
  S.projektor = !S.projektor;
  document.getElementById('proj-btn').classList.toggle('acik', S.projektor);
  toast(S.projektor ? 'Işık açık — derinlikler aydınlandı.' : 'Işık kapalı — enerji doluyor.', 1600);
}

function sensorDegistir() {
  if (!S.basladi) return;
  if (!S.sensor && S.enerji < 4) {
    toast('Sensör için enerji yok. Işığı kapatıp biraz bekle.');
    return;
  }
  S.sensor = !S.sensor;
  document.getElementById('sensor-btn').classList.toggle('acik', S.sensor);
  if (S.sensor) {
    S.sensorPing = performance.now() + 2400;
    D.sonarDalga(S.x, S.y);
    toast('Sensör açık: yakındaki canlıları etiketler. Radar ve hedef okuyla takip et.', 3200);
  } else {
    toast('Sensör kapalı — enerji doluyor.', 1500);
  }
  hudGuncelle(true);
}

/* ------------------------------------------------------------ hedef ve menzil */
function hedefBul() {
  let en = null;
  let enIyi = Infinity;
  for (const c of CANLILAR) {
    if (kayitliMi(c.id)) continue;
    const k = YERLESIK.get(c.id);
    if (!k) continue;
    const dx = Math.abs(k.taban.x - S.x);
    const dy = Math.abs(k.taban.y - S.y);
    if (dx > (S.sensor ? 26 : 14) || dy > (S.sensor ? 20 : 11)) continue;
    const puan = dx * 0.9 + dy * 1.1;
    if (puan < enIyi) { enIyi = puan; en = c; }
  }
  return en;
}

function menzildeMi(c) {
  const k = YERLESIK.get(c.id);
  if (!k) return false;
  return Math.abs(k.taban.x - S.x) <= YAKIN_DX && Math.abs(k.taban.y - S.y) <= YAKIN_DY;
}

const mesafeMetre = (c) => Math.round(Math.abs(c.derinlik - S.derinlik));

function yonMetni(c) {
  const k = YERLESIK.get(c.id);
  if (!k) return '';
  const dy = k.taban.y - S.y;
  const dx = k.taban.x - S.x;
  const dikey = Math.abs(dy) < 2 ? '' : (dy > 0 ? '▲ yukarı' : '▼ aşağı');
  const yatay = Math.abs(dx) < 2.2 ? '' : (dx > 0 ? '▶ sağ' : '◀ sol');
  return [dikey, yatay].filter(Boolean).join(' · ') || 'tam karşında';
}

function kolIndir() {
  if (!S.basladi || S.ornek) return;
  const canli = hedefBul();

  if (!canli) {
    S.kol = { t: 0, sure: 1 };
    toast('Robot kolu boşluğa uzandı. Q ile sensörü aç, canlıyı bul ve yanına yaklaş.', 3000);
    return;
  }
  if (!menzildeMi(canli)) {
    S.kol = { t: 0, sure: 0.9 };
    toast(`${canli.ad} ${mesafeMetre(canli)} m ${yonMetni(canli)} — önce yaklaş.`, 2600);
    return;
  }
  if (!S.projektor) {
    S.kol = { t: 0, sure: 0.8 };
    toast('Karanlıkta örnek alamazsın: önce ışığı aç (F).', 2800);
    return;
  }
  if (S.enerji < 4) {
    toast('Robot kolu için enerji yok. Işığı kapat, enerji dolsun.');
    return;
  }

  S.enerji -= 4;
  S.ornek = { canli, t: 0, sure: 1.4 };
  taramaEl.classList.add('goster');
  taramaEl.style.setProperty('--p', '0');
  toast(`Robot kolu uzanıyor: ${canli.ad}`, 1400);
}

function ornekIptal() {
  S.ornek = null;
  taramaEl.classList.remove('goster');
  taramaEl.style.setProperty('--p', '0');
}

/* -------------------------------------------------------------------- sorular */
function soruSor(canli, deneme = 1) {
  const s = canli.soru;
  const harfler = ['A', 'B', 'C', 'D'];
  modal(`
    <div class="soru">
      <div class="soru-ust">
        <span class="rozet">MİNİ SORU · ${canli.ad.toUpperCase()}</span>
        <span class="deneme">${deneme}. deneme</span>
      </div>
      <h2>${s.s}</h2>
      <div class="secenekler">
        ${s.secenekler.map((sec, i) => `<button class="secenek" data-i="${i}"><b>${harfler[i]}</b><span>${sec}</span></button>`).join('')}
      </div>
      <p class="geri" id="geri"></p>
    </div>
  `);

  overlayEl.querySelectorAll('.secenek').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.i);
      if (i === s.dogru) {
        btn.classList.add('dogru');
        overlayEl.querySelectorAll('.secenek').forEach((b) => { b.disabled = true; });
        const yildiz = Math.max(1, 3 - (deneme - 1));
        canliKaydet(canli, yildiz);
        window.setTimeout(() => {
          modal(`
            <div class="kayit-basarili">
              <div class="ok-isaret">✓</div>
              <h2>${canli.ad} keşif defterine yazıldı!</h2>
              <p class="bilgi">${canli.bilgi}</p>
              <div class="yildiz-satir">${'★'.repeat(yildiz)}${'☆'.repeat(3 - yildiz)}</div>
              <button class="btn" data-act="kapat">Keşfe devam et</button>
            </div>
          `);
        }, 650);
      } else {
        btn.classList.add('yanlis');
        btn.disabled = true;
        const geri = overlayEl.querySelector('#geri');
        geri.textContent = `İpucu: ${s.geri}`;
        geri.classList.add('gorunur');
        window.setTimeout(() => soruSor(canli, deneme + 1), 1400);
      }
    });
  });
}

function canliKaydet(canli, yildiz) {
  if (!kayitliMi(canli.id)) S.kayitli.push(canli.id);
  S.yildiz[canli.id] = Math.max(S.yildiz[canli.id] || 0, yildiz);
  S.enerji = kirp(S.enerji + 6, 0, 100);
  S.sonKayitBolge = canli.bolge;
  kaydet();
  hudGuncelle();
  gorevGuncelle();
}

// Bir bilgi ekranı kapandığında sıradaki adımı açar (bölge tamam / final rapor).
function devamKontrol() {
  if (S.kayitli.length >= TOPLAM_CANLI) { raporGoster(); return; }
  if (S.sonKayitBolge) bolgeKontrol(S.sonKayitBolge);
}

/* -------------------------------------------------------------------- bölgeler */
function bolgeKontrol(no) {
  if (S.bolgeTamam.includes(no)) return;
  const liste = bolgeCanlilari(no);
  if (!liste.every((c) => kayitliMi(c.id))) return;

  S.bolgeTamam.push(no);
  const yeniSinir = SINIRLAR[Math.min(no, 4)];
  S.govde = Math.max(S.govde, Math.min(5, no + 1));
  kaydet();

  modal(`
    <div class="bolge-tamam">
      <span class="rozet">BÖLGE ${no} TAMAMLANDI</span>
      <h2>${BOLGELER[no - 1].ad}</h2>
      <p>${liste.length} canlının hepsini taradın ve kaydettin.</p>
      <div class="govde-kutu">
        <span>GÖVDE DAHA DAYANIKLI</span>
        <b>${yeniSinir.toLocaleString('tr-TR')} m</b>
        <i>Bu derinliğe kadar gövde zorlanmaz. Her zaman daha derine inebilirsin; yalnızca basınç uyarısı artar.</i>
      </div>
      <button class="btn" data-act="kapat">Keşfe devam et</button>
    </div>
  `);
  toast(`Gövden güçlendi! ${yeniSinir.toLocaleString('tr-TR')} m'ye kadar gövde zorlanmaz.`, 3600);
}

/* ---------------------------------------------------------------------- defter */
function defterAc() {
  const kartlar = CANLILAR.map((c) => {
    const acik = kayitliMi(c.id);
    return `
      <div class="defter-kart ${acik ? 'acik' : ''}">
        <div class="defter-ust">
          <b>${acik ? c.ad : '???'}</b>
          <span>${c.derinlik} m</span>
        </div>
        <i>${acik ? c.ing : 'Henüz keşfedilmedi'}</i>
        <p>${acik ? c.bilgi : 'Bu canlıyı bul, projektörle aydınlat ve E ile tara.'}</p>
        <div class="defter-alt">
          <span class="yildizlar">${acik ? '★'.repeat(S.yildiz[c.id] || 1) : '· · ·'}</span>
          <span class="bolge-etiket">BÖLGE ${c.bolge}</span>
        </div>
      </div>
    `;
  }).join('');

  modal(`
    <div class="defter">
      <div class="defter-baslik">
        <div>
          <span class="rozet">KEŞİF DEFTERİ</span>
          <h2>${S.kayitli.length} / ${TOPLAM_CANLI} canlı kaydedildi</h2>
        </div>
        <div class="defter-yildiz">★ ${yildizToplam()} / ${TOPLAM_CANLI * 3}</div>
      </div>
      <div class="defter-izgara">${kartlar}</div>
      <div class="defter-alt-satir">
        <p>Her canlıyı taradığında mini soru gelir. İlk denemede doğru cevap 3 yıldız kazandırır.</p>
        <button class="btn" data-act="kapat">Kapat</button>
      </div>
    </div>
  `);
}

/* ------------------------------------------------------------------------ rapor */
function raporMetni() {
  const satirlar = [];
  satirlar.push('BATISKAF · DERİN DENİZ KEŞFİ');
  satirlar.push('Keşif Raporu — 2. sınıf Coding · Dijital Batiskaf Tasarımı');
  satirlar.push(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`);
  satirlar.push('');
  satirlar.push(`Keşfedilen canlı: ${S.kayitli.length} / ${TOPLAM_CANLI}`);
  satirlar.push(`Toplam yıldız: ${yildizToplam()} / ${TOPLAM_CANLI * 3}`);
  satirlar.push(`Gövde seviyesi: ${S.govde} / 5 · Derinlik sınırı: ${SINIRLAR[S.govde - 1]} m`);
  satirlar.push('');
  BOLGELER.forEach((b) => {
    const liste = bolgeCanlilari(b.no);
    const bulunan = liste.filter((c) => kayitliMi(c.id));
    satirlar.push(`BÖLGE ${b.no} · ${b.ad} (${b.derin[0]}–${b.derin[1]} m) — ${bulunan.length}/${liste.length}`);
    liste.forEach((c) => {
      const y = S.yildiz[c.id] || 0;
      satirlar.push(`  ${kayitliMi(c.id) ? '[x]' : '[ ]'} ${c.ad} (${c.derinlik} m) ${y ? '★'.repeat(y) : ''}`);
      if (kayitliMi(c.id)) satirlar.push(`      ${c.bilgi}`);
    });
    satirlar.push('');
  });
  satirlar.push('Öğrenci notu:');
  satirlar.push('Batiskaf, yüksek basınca dayanan çelik küresi ve projektörleriyle');
  satirlar.push('insanların ulaşamadığı derin denizleri keşfetmemizi sağlar.');
  satirlar.push('1960 yılında Jacques Piccard ve Don Walsh, Trieste adlı batiskaf ile');
  satirlar.push('Challenger Deep’e (yaklaşık 11.000 m) inen ilk insanlar oldu.');
  return satirlar.join('\n');
}

function raporIndir() {
  const blob = new Blob([raporMetni()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'batiskaf-kesif-raporu.txt';
  a.click();
  URL.revokeObjectURL(url);
  toast('Keşif raporu indirildi: batiskaf-kesif-raporu.txt');
}

function raporGoster() {
  const bolgeSatir = BOLGELER.map((b) => {
    const liste = bolgeCanlilari(b.no);
    const bulunan = liste.filter((c) => kayitliMi(c.id)).length;
    return `<li><span>BÖLGE ${b.no} · ${b.ad}</span><b>${bulunan}/${liste.length}</b></li>`;
  }).join('');

  modal(`
    <div class="rapor">
      <span class="rozet">KEŞİF TAMAMLANDI</span>
      <h2>11.000 metreye indin!</h2>
      <p class="rapor-alt">Okyanusun en derin noktasına ulaştın ve ${TOPLAM_CANLI} canlıyı keşif defterine kaydettin.</p>
      <div class="rapor-sayilar">
        <div><b>${S.kayitli.length}</b><span>canlı</span></div>
        <div><b>${yildizToplam()}</b><span>yıldız</span></div>
        <div><b>${S.govde}</b><span>gövde seviyesi</span></div>
      </div>
      <ul class="rapor-bolgeler">${bolgeSatir}</ul>
      <div class="rapor-butonlar">
        <button class="btn" data-act="rapor">Raporu indir (.txt)</button>
        <button class="btn sade" data-act="kapat">Keşfe dön</button>
        <button class="btn sade" data-act="sifirla">Baştan başla</button>
      </div>
    </div>
  `);
}

function sifirla() {
  S.kayitli = [];
  S.yildiz = {};
  S.bolgeTamam = [];
  S.govde = 1;
  S.dayanim = 100;
  S.enerji = 100;
  S.y = 0;
  S.x = 0;
  S.derinlik = 0;
  S.bakis = 0;
  S.bakisHedef = 0;
  S.egim = 0;
  S.egimHedef = 0;
  S.sensor = false;
  S.ornek = null;
  S.kol = null;
  S.hedef = null;
  S.menzilSon = null;
  document.getElementById('sensor-btn').classList.remove('acik');
  taramaEl.classList.remove('goster');
  document.getElementById('proj-btn').classList.add('acik');
  S.projektor = true;
  kaydet();
  hudGuncelle();
  gorevGuncelle();
  modalKapat();
  toast('Baştan başlıyoruz! Yüzeydeyiz.');
}

/* ------------------------------------------------------------------------ yardım */
function yardimAc() {
  modal(`
    <div class="yardim">
      <span class="rozet">NASIL OYNANIR?</span>
      <h2>Üç aletle derinleri keşfet</h2>
      <ul class="yardim-liste">
        <li><b>▲ ▼</b> · yüksel, derine in</li>
        <li><b>◀ ▶</b> · sağa, sola git</li>
        <li><b>Fareyle sürükle</b> · etrafına bak (ya da ↺ ↻ düğmeleri)</li>
        <li><b>Q</b> · sensörü aç / kapat: yakındaki canlıları etiketler</li>
        <li><b>F</b> · ışığı aç / kapat</li>
        <li><b>R</b> · robot kolunu indir: menzildeki canlıdan örnek al</li>
      </ul>
      <div class="yardim-not">
        <b>Görev:</b> Sensörle canlıyı bul, yanına yaklaş, ışığını aç ve robot
        koluyla örnek al. Soruyu doğru yanıtlayınca canlı keşif defterine yazılır.<br />
        <b>Karanlık:</b> 200 metreden sonra güneş ışığı kalmaz; görnek için
        ışığını aç.<br />
        <b>Basınç:</b> Her gövde seviyesinin güvenli bir derinliği var. Sınırı
        geçersen gövde zorlanır ve otomatik olarak güvenli derinliğe çıkarsın.
        Bölgedeki canlıları kaydettikçe gövden güçlenir, sınır derinleşir.
      </div>
      <button class="btn" data-act="kapat">Anladım</button>
    </div>
  `);
}

function girisEkrani() {
  modal(`
    <div class="giris">
      <span class="rozet">2. SINIF CODING · DİJİTAL BATİSKAF TASARIMI</span>
      <h1>BATISKAF</h1>
      <p class="alt-baslik">Derin Deniz Keşfi</p>
      <p class="giris-metin">
        Batiskafınla denizin derinliklerine ineceksin. Sensörünle canlıyı bul (Q),
        ışığınla aydınlat (F), robot koluyla örnek al (R). Menzildeki canlı için
        hedef oku ve radar sana yol gösterir. Bölgedeki her canlıyı kaydettikçe
        gövden güçlenir, daha derine inersin.
      </p>
      <div class="giris-kutular">
        <div><b>5</b><span>bölge</span></div>
        <div><b>${TOPLAM_CANLI}</b><span>deniz canlısı</span></div>
        <div><b>11 km</b><span>en derin nokta</span></div>
      </div>
      <button class="btn buyuk" data-act="basla">KEŞFE BAŞLA</button>
      <p class="giris-not">W A S D · hareket &nbsp;|&nbsp; Sürükle · etrafına bak &nbsp;|&nbsp; Q · sensör &nbsp;|&nbsp; F · ışık &nbsp;|&nbsp; R · robot kolu</p>
    </div>
  `);
}

/* ----------------------------------------------------------------------- HUD */
const el = {
  derinlikYazi: document.getElementById('derinlik-yazi'),
  derinlikBar: document.getElementById('derinlik-bar'),
  basincYazi: document.getElementById('basinc-yazi'),
  basincBar: document.getElementById('basinc-bar'),
  govdeYazi: document.getElementById('govde-yazi'),
  govdeBar: document.getElementById('govde-bar'),
  enerjiYazi: document.getElementById('enerji-yazi'),
  enerjiBar: document.getElementById('enerji-bar'),
  limit: document.getElementById('limit-yazi'),
  bolgeRozet: document.getElementById('bolge-rozet'),
  bolgeAd: document.getElementById('bolge-ad'),
  bolgeDerin: document.getElementById('bolge-derin'),
  yildiz: document.getElementById('yildiz-sayi'),
  gorevAd: document.getElementById('gorev-ad'),
  gorevSayac: document.getElementById('gorev-sayac'),
  gorevListe: document.getElementById('gorev-liste'),
  sonarDurum: document.getElementById('sonar-durum'),
  hedefKutu: document.getElementById('hedef-kutu'),
  hedefAd: document.getElementById('hedef-ad'),
  hedefMesafe: document.getElementById('hedef-mesafe'),
  ipucu: document.getElementById('gorev-ipucu'),
};

function ipucuMetni() {
  if (!S.basladi) return 'Keşfe başlamak için "KEŞFE BAŞLA"ya bas.';
  if (S.ornek) return 'Robot kolu örnek alıyor… birazdan mini soru gelecek.';
  const c = S.hedef;
  if (!c) {
    if (!S.sensor) return 'Q — sensörü aç, canlıları bul.🔎';
    return 'Yakında canlı yok: bölgede aşağı-yukarı süz ya da sağa-sola git.';
  }
  if (menzildeMi(c)) {
    return S.projektor
      ? `Menzilde: ${c.ad}. R — robot kolunu indir.`
      : `Menzilde: ${c.ad}. Işığı aç (F), sonra R.`;
  }
  return `Hedef: ${c.ad} · ${mesafeMetre(c)} m ${yonMetni(c)}`;
}

let sonHud = 0;
function hudGuncelle(zorla = false) {
  const simdi = performance.now();
  if (!zorla && simdi - sonHud < 90) return;
  sonHud = simdi;

  const d = S.derinlik;
  const basinc = 1 + d / 10;
  const bolge = BOLGELER[bolgeNo(d) - 1];
  const sinir = SINIRLAR[S.govde - 1];

  el.derinlikYazi.textContent = `${Math.round(d).toLocaleString('tr-TR')} m`;
  el.derinlikBar.style.width = `${kirp(d / 11000, 0, 1) * 100}%`;
  el.basincYazi.textContent = `${Math.round(basinc).toLocaleString('tr-TR')} atm`;
  el.basincBar.style.width = `${kirp(basinc / 1101, 0, 1) * 100}%`;
  el.govdeYazi.textContent = `${Math.round(S.dayanim)}%`;
  el.govdeBar.style.width = `${S.dayanim}%`;
  el.govdeBar.classList.toggle('alarm', S.dayanim < 45);
  el.enerjiYazi.textContent = `${Math.round(S.enerji)}%`;
  el.enerjiBar.style.width = `${S.enerji}%`;
  el.limit.textContent = `🚧 GÖVDE SINIRI · ${sinir.toLocaleString('tr-TR')} m`;
  el.limit.classList.toggle('alarm', d > sinir - 100);

  el.bolgeRozet.textContent = `BÖLGE ${bolge.no}`;
  el.bolgeAd.textContent = bolge.ad;
  el.bolgeDerin.textContent = `${bolge.derin[0].toLocaleString('tr-TR')} – ${bolge.derin[1].toLocaleString('tr-TR')} m`;
  document.documentElement.style.setProperty('--bolge-renk', bolge.renk);
  el.yildiz.textContent = String(yildizToplam());

  const hedef = S.hedef;
  const menzil = !!hedef && menzildeMi(hedef);
  el.hedefKutu.classList.toggle('menzil', menzil);
  el.hedefKutu.classList.toggle('yok', !hedef);
  el.hedefAd.textContent = hedef ? hedef.ad : (S.sensor ? 'canlı yok' : 'sensör kapalı');
  el.hedefMesafe.textContent = hedef
    ? (menzil ? 'MENZİLDE · R ile örnek al' : `${mesafeMetre(hedef)} m · ${yonMetni(hedef)}`)
    : (S.sensor ? 'bölgede aşağı-yukarı süz' : 'Q · sensörü aç');
  el.ipucu.textContent = ipucuMetni();
}

function gorevGuncelle() {
  const no = bolgeNo(S.derinlik);
  const liste = bolgeCanlilari(no);
  const b = BOLGELER[no - 1];
  const bulunan = liste.filter((c) => kayitliMi(c.id)).length;

  el.gorevAd.textContent = `GÖREV · ${b.ad.toUpperCase()}`;
  el.gorevSayac.textContent = `${bulunan} / ${liste.length}`;
  el.gorevSayac.classList.toggle('tamam', bulunan === liste.length);
  el.gorevListe.innerHTML = liste.map((c) => `
    <li class="${kayitliMi(c.id) ? 'tamam' : ''}">
      <i></i><span>${kayitliMi(c.id) ? c.ad : 'Bilinmeyen canlı'}</span>
      <b>${c.derinlik} m</b>
    </li>
  `).join('');
}

/* ---------------------------------------------------------------------- radar */
const radar = document.getElementById('radar');
const rctx = radar.getContext('2d');

function radarCiz() {
  const w = radar.width;
  const h = radar.height;
  const b = BOLGELER[bolgeNo(S.derinlik) - 1];
  const [ust, alt] = b.derin;

  rctx.clearRect(0, 0, w, h);
  rctx.fillStyle = 'rgba(4,16,24,0.55)';
  rctx.fillRect(0, 0, w, h);

  rctx.strokeStyle = 'rgba(110,240,255,0.18)';
  rctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (h / 4) * i;
    rctx.beginPath();
    rctx.moveTo(0, y);
    rctx.lineTo(w, y);
    rctx.stroke();
  }
  rctx.beginPath();
  rctx.moveTo(w / 2, 0);
  rctx.lineTo(w / 2, h);
  rctx.stroke();

  const derinY = (d) => kirp((d - ust) / Math.max(1, alt - ust), 0, 1) * (h - 26) + 13;
  const yatay = (x) => kirp((x + 24) / 48, 0, 1) * (w - 24) + 12;

  const sensorAcik = S.sensor;
  const hedefId = S.hedef ? S.hedef.id : null;
  const gx = yatay(S.x);
  const gy = derinY(S.derinlik);

  bolgeCanlilari(b.no).forEach((c) => {
    const k = YERLESIK.get(c.id);
    if (!k) return;
    const acik = kayitliMi(c.id);
    if (!acik && !sensorAcik) return;
    const x = yatay(k.taban.x);
    const y = derinY(c.derinlik);
    const hedefMi = c.id === hedefId;
    if (acik) {
      rctx.fillStyle = '#6ef0ff';
      rctx.beginPath();
      rctx.arc(x, y, 3.6, 0, Math.PI * 2);
      rctx.fill();
      rctx.strokeStyle = 'rgba(110,240,255,0.35)';
      rctx.beginPath();
      rctx.arc(x, y, 7, 0, Math.PI * 2);
      rctx.stroke();
    } else {
      const p = 0.5 + Math.sin(performance.now() / 260) * 0.5;
      rctx.strokeStyle = hedefMi
        ? `rgba(255,209,102,${0.55 + p * 0.45})`
        : `rgba(255,255,255,${0.35 + p * 0.5})`;
      rctx.lineWidth = hedefMi ? 2 : 1.4;
      rctx.beginPath();
      rctx.arc(x, y, hedefMi ? 7 : 5, 0, Math.PI * 2);
      rctx.stroke();
      if (hedefMi) {
        rctx.setLineDash([2, 3]);
        rctx.strokeStyle = 'rgba(255,209,102,0.5)';
        rctx.beginPath();
        rctx.moveTo(x, y);
        rctx.lineTo(gx, gy);
        rctx.stroke();
        rctx.setLineDash([]);
      }
    }
  });

  // batiskaf
  rctx.fillStyle = '#ffd166';
  rctx.beginPath();
  rctx.moveTo(gx, gy - 6);
  rctx.lineTo(gx + 5, gy + 5);
  rctx.lineTo(gx - 5, gy + 5);
  rctx.closePath();
  rctx.fill();

  rctx.fillStyle = 'rgba(180,225,240,0.75)';
  rctx.font = '9px system-ui, sans-serif';
  rctx.fillText(`${Math.round(ust)} m`, 4, 10);
  rctx.fillText(`${Math.round(alt)} m`, 4, h - 4);

  el.sonarDurum.textContent = sensorAcik ? 'SENSÖR AÇIK' : 'SENSÖR KAPALI';
  el.sonarDurum.classList.toggle('aktif', sensorAcik);
}

/* ---------------------------------------------------------------------- döngü */
function hareket(dt) {
  // etrafına bak: sürükleme anında, dön düğmeleri basılı tutuldukça döner
  let bakisYon = 0;
  bakisTuslari.forEach((y) => { bakisYon += y; });
  if (bakisYon) S.bakisHedef += bakisYon * BAKIS_HIZ * dt;
  const bk = 1 - Math.exp(-dt * 8);
  S.bakis = lerp(S.bakis, S.bakisHedef, bk);
  S.egim = lerp(S.egim, S.egimHedef, bk);

  let vx = 0;
  let vy = 0;
  if (tuslar.has('sol')) vx -= 1;
  if (tuslar.has('sag')) vx += 1;
  if (tuslar.has('yukari')) vy += 1;
  if (tuslar.has('asagi')) vy -= 1;

  const hizYatay = 11;
  const hizDikey = 6.2;

  S.x = kirp(S.x + vx * hizYatay * dt, -24, 24);
  S.y = kirp(S.y + vy * hizDikey * dt, -260, 0);
  S.hiz = Math.hypot(vx, vy);

  S.yatis = lerp(S.yatis, -vy * 0.06, 1 - Math.exp(-dt * 6));
  S.donus = lerp(S.donus, -vx * 0.08, 1 - Math.exp(-dt * 6));

  S.derinlik = yToDerinlik(S.y);

  // basınç: inme engeli yok; uyarı derinliğinin altında gövde zorlanır
  const sinir = SINIRLAR[S.govde - 1];

  if (S.derinlik > sinir) {
    S.dayanim -= dt * (1.6 + ((S.derinlik - sinir) / 2000) * 4);
    const simdi = performance.now();
    if (simdi - S.sonUyari > 5000) {
      S.sonUyari = simdi;
      toast(`Basınç çok yüksek! Gövde zorlanıyor — ${sinir.toLocaleString('tr-TR')} m üstünde gövde rahat. ▲ ile biraz yukarı çıkabilirsin.`, 3200);
    }
    if (S.dayanim <= 0) {
      S.dayanim = 100;
      toast('Gövde kendini onardı! Çok derinlerde basınç yüksek: ışığını kıs, dikkatli in.', 3600);
    }
  } else {
    S.dayanim = Math.min(100, S.dayanim + dt * 14);
  }

  // enerji: ışık + sensör tüketir, ikisi de kapalıyken dolar
  const tuketim = (S.projektor ? 2.6 : 0) + (S.sensor ? 1.5 : 0);
  S.enerji = kirp(S.enerji - tuketim * dt + (tuketim === 0 ? 2.6 * dt : 0), 0, 100);
  if (S.projektor && S.enerji <= 0) {
    S.projektor = false;
    document.getElementById('proj-btn').classList.remove('acik');
    toast('Işık enerjisi bitti. Enerji dolunca F ile tekrar aç.', 3000);
  }
  if (S.sensor && S.enerji <= 0) {
    S.sensor = false;
    document.getElementById('sensor-btn').classList.remove('acik');
    toast('Sensör enerjisi bitti. Enerji dolunca Q ile tekrar aç.', 3000);
  }

  // sensör açıkken düzenli ping: dalga + radar işaretleri
  if (S.sensor) {
    const simdi = performance.now();
    if (simdi > S.sensorPing) { S.sensorPing = simdi + 2600; D.sonarDalga(S.x, S.y); }
  }

  // yeni bölge bildirimi
  const yeniBolge = bolgeNo(S.derinlik);
  if (yeniBolge !== S.sonBolge) {
    S.sonBolge = yeniBolge;
    gorevGuncelle();
    if (S.basladi && !S.duraklat) toast(`BÖLGE ${yeniBolge} · ${BOLGELER[yeniBolge - 1].ad} — burada ${bolgeCanlilari(yeniBolge).length} canlı var.`, 4200);
  }

  // hedef canlı: sensörle bulunur, menzile girince bildirilir
  S.hedef = hedefBul();
  if (S.hedef && menzildeMi(S.hedef)) {
    if (S.menzilSon !== S.hedef.id) {
      S.menzilSon = S.hedef.id;
      toast(`Menzilde: ${S.hedef.ad}. ${S.projektor ? 'R — robot kolunu indir.' : 'Önce ışığı aç (F).'}`, 3400);
    }
  } else if (S.menzilSon) {
    S.menzilSon = null;
  }

  // robot kolu boşa uzandığında kısa bir uzanıp geri çekilir
  if (S.kol) {
    S.kol.t += dt;
    if (S.kol.t >= S.kol.sure) S.kol = null;
  }

  // robot kolu örnek alıyor
  if (S.ornek) {
    const k = YERLESIK.get(S.ornek.canli.id);
    const dx = Math.abs(k.taban.x - S.x);
    const dy = Math.abs(k.taban.y - S.y);
    if (dx > 15 || dy > 11 || !S.projektor) {
      ornekIptal();
      toast('Canlı menzilden çıktı. Yaklaş ve yeniden R’ye bas.');
    } else {
      S.ornek.t += dt;
      const p = kirp(S.ornek.t / S.ornek.sure, 0, 1);
      taramaEl.style.setProperty('--p', String(p));
      if (p >= 1) {
        const canli = S.ornek.canli;
        ornekIptal();
        soruSor(canli, 1);
      }
    }
  }
}

let sonZaman = performance.now();
let sonGorev = 0;

function dongu() {
  requestAnimationFrame(dongu);
  const simdi = performance.now();
  const dt = Math.min(0.05, (simdi - sonZaman) / 1000);
  sonZaman = simdi;

  if (S.basladi && !S.duraklat) hareket(dt);
  if (simdi - sonGorev > 400) { sonGorev = simdi; gorevGuncelle(); }

  const bolge = BOLGELER[bolgeNo(S.derinlik) - 1];

  CANLILAR.forEach((c) => {
    const k = YERLESIK.get(c.id);
    if (!k) return;
    const dx = Math.abs(k.taban.x - S.x);
    const dy = Math.abs(k.taban.y - S.y);
    // Sensör açıkken etiketler uzaktan görünür; ışık açıkken yakından.
    const menzil = S.sensor ? 46 : 24;
    const yakin = dx < menzil && dy < menzil * 0.8;
    k.gorunur = yakin && (kayitliMi(c.id) || S.sensor || S.projektor);
  });

  let kolP = 0;
  if (S.ornek) kolP = kirp(S.ornek.t / 0.55, 0, 1);
  else if (S.kol) kolP = Math.sin(kirp(S.kol.t / S.kol.sure, 0, 1) * Math.PI);

  D.guncelle(dt, {
    x: S.x,
    y: S.y,
    derinlik: S.derinlik,
    su: bolge.su,
    renk: bolge.renk,
    projektor: S.projektor,
    ornek: !!S.ornek,
    ornekId: S.ornek ? S.ornek.canli.id : null,
    kol: kolP,
    hiz: S.hiz,
    yatis: S.yatis,
    donus: S.donus,
    bakis: S.bakis,
    egim: S.egim,
  });

  hudGuncelle();
  radarCiz();
}

/* ----------------------------------------------------------------------- başlat */
yukle();
if (S.kayitli.length > 0) {
  toast(`Kayıt yüklendi · ${S.kayitli.length} canlı keşif defterinde`, 3000);
}
hudGuncelle(true);
gorevGuncelle();
document.getElementById('proj-btn').classList.add('acik');
document.getElementById('sensor-btn').classList.remove('acik');
girisEkrani();
dongu();
