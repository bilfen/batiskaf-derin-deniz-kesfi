import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

/* ==========================================================================
   BATISKAF · 3B sahne
   Prosedürel okyanus: ışık huzmeleri, deniz karı, kaya kümeleri, deniz tabanı,
   çelik küreli batiskaf ve derin deniz canlıları. Harici dosya yok.
   ========================================================================== */

const lerp = (a, b, k) => a + (b - a) * k;
const kirp = (v, a, b) => Math.min(b, Math.max(a, v));

const std = (renk, puruz = 0.5, metalik = 0.05) =>
  new THREE.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metalik });

let tohum = 20261123;
const rnd = () => {
  tohum = (tohum * 1664525 + 1013904223) % 4294967296;
  return tohum / 4294967296;
};

/* Ortak model parçaları — göz, yüzgeç ve yüzme salınımı tek yerde. */
function gozCift(g, { x, y, z, r = 0.08, beyaz = false }) {
  const mal = beyaz ? std(0xf2f6ff, 0.15, 0.1) : std(0x101418, 0.2);
  for (const s of [-1, 1]) {
    const goz = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mal);
    goz.position.set(x, y, s * z);
    g.add(goz);
  }
}

function paletCift(g, deri, { r, boyut, x, y, z, aci = 0 }) {
  const paletler = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), deri);
    p.scale.set(...boyut);
    p.position.set(x, y, s * z);
    p.rotation.x = s * aci;
    g.add(p);
    paletler.push(p);
  }
  return paletler;
}

function yuzdur(g, t, b, { genislik = 1.1, yukseklik = 0.4, derinlik = 0, hiz = 0.4, hizY = 0.9 }) {
  g.position.set(
    b.x + Math.sin(t * hiz) * genislik,
    b.y + Math.sin(t * hizY) * yukseklik,
    b.z + Math.sin(t * hiz * 0.7) * derinlik,
  );
}

/* ------------------------------------------------------------------ dokular */
function huzmeDokusu() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(190,235,255,0.85)');
  g.addColorStop(0.45, 'rgba(150,215,255,0.28)');
  g.addColorStop(1, 'rgba(120,200,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function ortamDokusu() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#f2ffff');
  g.addColorStop(0.3, '#7fd8ee');
  g.addColorStop(0.62, '#1e7ba0');
  g.addColorStop(1, '#07223a');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(230,250,255,${0.1 + rnd() * 0.25})`;
    x.fillRect(rnd() * 512, 8 + rnd() * 70, 2 + rnd() * 6, 30 + rnd() * 90);
  }
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function kumDokusu() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#0b1216';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const r = 1 + rnd() * 3;
    x.fillStyle = `rgba(${60 + rnd() * 50},${70 + rnd() * 40},${72 + rnd() * 35},${0.12 + rnd() * 0.3})`;
    x.beginPath();
    x.arc(rnd() * 512, rnd() * 512, r, 0, Math.PI * 2);
    x.fill();
  }
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = `rgba(30,42,48,${0.2 + rnd() * 0.3})`;
    x.lineWidth = 1 + rnd() * 2;
    x.beginPath();
    x.moveTo(rnd() * 512, rnd() * 512);
    x.lineTo(rnd() * 512, rnd() * 512);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 9);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* -------------------------------------------------------------- canlı modeller */
function yunus(renk, olcek) {
  const g = new THREE.Group();
  const deri = std(renk, 0.34, 0.08);
  const karin = std(0xe7eef4, 0.42, 0.02);

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 22), deri);
  govde.scale.set(2.15, 0.92, 0.92);
  g.add(govde);

  const alt = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), karin);
  alt.scale.set(1.9, 0.6, 0.7);
  alt.position.y = -0.32;
  g.add(alt);

  const burun = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.9, 20), deri);
  burun.rotation.z = -Math.PI / 2;
  burun.position.set(2.3, 0.04, 0);
  g.add(burun);

  const sirt = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 3), deri);
  sirt.scale.set(0.35, 1, 1);
  sirt.rotation.y = Math.PI / 2;
  sirt.position.set(-0.15, 0.72, 0);
  g.add(sirt);

  const kuyruk = new THREE.Group();
  kuyruk.position.set(-2.05, 0, 0);
  const yuzgec = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.15, 3), deri);
  yuzgec.rotation.z = Math.PI / 2;
  yuzgec.scale.set(1, 1, 0.16);
  yuzgec.position.x = -0.45;
  kuyruk.add(yuzgec);
  g.add(kuyruk);

  for (const s of [-1, 1]) {
    const yan = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 3), deri);
    yan.scale.set(1, 1, 0.16);
    yan.position.set(0.55, -0.35, s * 0.72);
    yan.rotation.x = s * 0.75;
    g.add(yan);

  }
  gozCift(g, { x: 1.6, y: 0.22, z: 0.7, r: 0.1 });

  g.scale.setScalar(olcek);
  g.userData.anim = (t, b) => {
    kuyruk.rotation.y = Math.sin(t * 3) * 0.45;
    g.rotation.y = Math.sin(t * 0.45) * 0.25;
    g.rotation.z = Math.sin(t * 1.2) * 0.05;
    g.position.set(b.x + Math.sin(t * 0.7) * 1.4, b.y + Math.sin(t * 1.05) * 0.55, b.z);
  };
  return g;
}

function kaplumbaga(renk, olcek) {
  const g = new THREE.Group();
  const kabuk = std(renk, 0.62, 0.08);
  const deri = std(0x9cae86, 0.6, 0.02);

  const sirt = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), kabuk);
  sirt.scale.set(1.35, 0.52, 1.15);
  g.add(sirt);

  const alt = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), std(0xd9d2b3, 0.7));
  alt.scale.set(1.3, 0.3, 1.1);
  alt.position.y = -0.28;
  g.add(alt);

  const desen = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 32), std(0x4c6246, 0.6));
  desen.rotation.x = Math.PI / 2;
  desen.position.y = 0.16;
  desen.scale.set(1.1, 1.1, 1);
  g.add(desen);

  const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), deri);
  kafa.scale.set(1.1, 0.9, 0.9);
  kafa.position.set(1.45, 0.02, 0);
  g.add(kafa);

  gozCift(g, { x: 1.72, y: 0.14, z: 0.24, r: 0.075 });

  const yuzgecler = [];
  for (const s of [-1, 1]) {
    for (const on of [-1, 1]) {
      const y = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), deri);
      y.scale.set(1.5, 0.16, 0.7);
      y.position.set(on * 0.95, -0.2, s * 0.85);
      g.add(y);
      yuzgecler.push({ m: y, s, on });
    }
  }
  const kuyruk = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), deri);
  kuyruk.scale.set(1, 0.18, 0.9);
  kuyruk.position.set(-1.45, -0.1, 0);
  g.add(kuyruk);

  g.scale.setScalar(olcek * 1.15);
  g.userData.anim = (t, b) => {
    yuzgecler.forEach(({ m, s, on }, i) => {
      m.rotation.z = Math.sin(t * 1.6 + i) * 0.35 * s * on;
    });
    g.rotation.y = Math.sin(t * 0.4) * 0.3;
    g.position.set(b.x + Math.sin(t * 0.5) * 1.2, b.y + Math.sin(t * 0.9) * 0.45, b.z);
  };
  return g;
}

function balik(renk, olcek, parlak) {
  const g = new THREE.Group();
  const deri = new THREE.MeshStandardMaterial({
    color: renk, roughness: 0.42, metalness: 0.12,
    emissive: parlak ? renk : 0x000000, emissiveIntensity: parlak ? 0.28 : 0,
  });

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), deri);
  govde.scale.set(1.45, 0.62, 0.44);
  g.add(govde);

  const kuyruk = new THREE.Group();
  kuyruk.position.set(-1.35, 0, 0);
  const yuzgec = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.72, 3), deri);
  yuzgec.rotation.z = Math.PI / 2;
  yuzgec.scale.set(1, 1, 0.14);
  yuzgec.position.x = -0.26;
  kuyruk.add(yuzgec);
  g.add(kuyruk);

  const sirt = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 3), deri);
  sirt.scale.set(0.5, 1, 0.14);
  sirt.rotation.y = Math.PI / 2;
  sirt.position.set(-0.1, 0.45, 0);
  g.add(sirt);

  for (const s of [-1, 1]) {
    const yan = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 3), deri);
    yan.scale.set(1, 1, 0.14);
    yan.position.set(0.3, -0.22, s * 0.42);
    yan.rotation.x = s * 0.9;
    g.add(yan);

    const goz = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), std(0xf2f6ff, 0.15, 0.1));
    goz.position.set(0.86, 0.14, s * 0.27);
    g.add(goz);

    const bebek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), std(0x0a0d12, 0.2));
    bebek.position.set(0.93, 0.14, s * 0.3);
    g.add(bebek);
  }

  g.scale.setScalar(olcek);
  g.userData.anim = (t, b) => {
    kuyruk.rotation.y = Math.sin(t * 5.5) * 0.5;
    g.rotation.z = Math.sin(t * 2.2) * 0.06;
    g.position.set(b.x + Math.sin(t * 0.8) * 1.8, b.y + Math.sin(t * 1.3) * 0.28, b.z + Math.sin(t * 0.4) * 0.4);
  };
  return g;
}

function kalamar(renk, olcek) {
  const g = new THREE.Group();
  const deri = new THREE.MeshStandardMaterial({
    color: renk, roughness: 0.45, metalness: 0.1, emissive: renk, emissiveIntensity: 0.14,
  });

  const govde = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.6, 24), deri);
  govde.rotation.z = -Math.PI / 2;
  govde.position.x = 0.35;
  g.add(govde);

  const bas = new THREE.Mesh(new THREE.SphereGeometry(0.58, 22, 16), deri);
  bas.scale.set(1, 0.95, 0.95);
  bas.position.x = -0.95;
  g.add(bas);

  for (const s of [-1, 1]) {
    const yuzgec = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.9, 3), deri);
    yuzgec.scale.set(1, 1, 0.1);
    yuzgec.rotation.z = Math.PI / 2;
    yuzgec.position.set(1.35, 0, s * 0.35);
    yuzgec.rotation.x = s * 0.5;
    g.add(yuzgec);

    const goz = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), std(0xf7fbff, 0.1, 0.1));
    goz.position.set(-1.05, 0.16, s * 0.42);
    g.add(goz);
    const bebek = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), std(0x0a0d12, 0.2));
    bebek.position.set(-1.1, 0.16, s * 0.48);
    g.add(bebek);
  }

  const kollar = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const dal = new THREE.Group();
    dal.position.set(-1.2, Math.cos(a) * 0.32, Math.sin(a) * 0.32);
    const kol = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.03, 1.5, 7), deri);
    kol.rotation.z = Math.PI / 2;
    kol.position.x = -0.75;
    dal.add(kol);
    g.add(dal);
    kollar.push({ dal, a });
  }

  g.scale.setScalar(olcek * 1.1);
  g.userData.anim = (t, b) => {
    kollar.forEach(({ dal, a }, i) => {
      dal.rotation.x = Math.sin(t * 1.8 + i) * 0.22;
      dal.rotation.y = Math.cos(t * 1.5 + a) * 0.18;
    });
    g.rotation.y = Math.sin(t * 0.35) * 0.3;
    g.position.set(b.x + Math.sin(t * 0.6) * 1.1, b.y + Math.sin(t * 0.9) * 0.5, b.z);
  };
  return g;
}

function fenerBaligi(renk, olcek) {
  const g = new THREE.Group();
  const deri = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.62, metalness: 0.05 });
  const dis = std(0xd8e4e8, 0.3, 0.1);

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), deri);
  govde.scale.set(1.3, 0.95, 0.9);
  g.add(govde);

  const agiz = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(0x1a0d12, 0.7));
  agiz.rotation.z = -Math.PI / 2;
  agiz.position.set(1.05, -0.1, 0);
  g.add(agiz);

  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 4), dis);
    d.position.set(1.2 + (i % 3) * 0.09, 0.02 + Math.floor(i / 3) * 0.2, -0.1 + (i % 2) * 0.2);
    d.rotation.z = -0.4;
    g.add(d);
  }

  const kuyruk = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.9, 3), deri);
  kuyruk.rotation.z = Math.PI / 2;
  kuyruk.scale.set(1, 1, 0.14);
  kuyruk.position.x = -1.5;
  g.add(kuyruk);

  const olta = new THREE.Group();
  olta.position.set(0.65, 0.75, 0);
  const cubuk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), deri);
  cubuk.rotation.z = -0.5;
  cubuk.position.set(0.35, 0.3, 0);
  olta.add(cubuk);
  const isikTop = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({
    color: 0xd9fbff, emissive: 0x8ff2ff, emissiveIntensity: 3.4, roughness: 0.2,
  }));
  isikTop.position.set(0.72, 0.55, 0);
  olta.add(isikTop);
  g.add(olta);

  const isik = new THREE.PointLight(0x8ff2ff, 6, 14, 2);
  isik.position.copy(isikTop.position);
  olta.add(isik);

  gozCift(g, { x: 0.6, y: 0.3, z: 0.55, r: 0.14 });

  g.scale.setScalar(olcek * 1.2);
  g.userData.anim = (t, b) => {
    olta.rotation.z = Math.sin(t * 1.3) * 0.16;
    isikTop.material.emissiveIntensity = 2.6 + Math.sin(t * 3.4) * 1.1;
    g.rotation.y = Math.sin(t * 0.4) * 0.35;
    g.position.set(b.x + Math.sin(t * 0.55) * 1.0, b.y + Math.sin(t * 0.95) * 0.45, b.z);
  };
  return g;
}

function kabuklu(renk, olcek) {
  const g = new THREE.Group();
  const kabuk = std(renk, 0.55, 0.08);
  const eklem = std(0x6b5334, 0.6, 0.05);

  for (let i = 0; i < 6; i++) {
    const parca = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 18, 12), kabuk);
    parca.scale.set(1.35, 0.62, 1);
    parca.position.x = 0.95 - i * 0.42;
    parca.position.y = Math.sin(i * 0.5) * 0.05;
    g.add(parca);

    for (const s of [-1, 1]) {
      const bacak = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.5, 6), eklem);
      bacak.position.set(0.9 - i * 0.42, -0.26, s * 0.34);
      bacak.rotation.x = s * 0.9;
      g.add(bacak);
    }
  }

  const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), kabuk);
  kafa.scale.set(1, 0.7, 0.9);
  kafa.position.x = 1.25;
  g.add(kafa);

  for (const s of [-1, 1]) {
    const anten = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.008, 1.1, 5), eklem);
    anten.position.set(1.55, 0.12, s * 0.15);
    anten.rotation.z = -1.0;
    anten.rotation.x = s * 0.35;
    g.add(anten);
  }

  g.scale.setScalar(olcek);
  g.userData.anim = (t, b) => {
    g.rotation.z = Math.sin(t * 2.6) * 0.05;
    g.position.set(b.x + Math.sin(t * 0.4) * 1.2, b.y - Math.abs(Math.sin(t * 1.4)) * 0.35, b.z);
  };
  return g;
}

function tripod(renk, olcek) {
  const g = balik(renk, 1, false);
  const govde = g.children[0];
  govde.scale.set(1.1, 0.5, 0.4);

  for (const s of [-1, 0, 1]) {
    const bacak = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 2.1, 6), std(0xe3ddcd, 0.5));
    bacak.position.set(s * 0.5, -1.1, s * 0.3);
    bacak.rotation.z = s * 0.18;
    g.add(bacak);
  }
  const anten = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.006, 1.2, 5), std(0xe3ddcd, 0.5));
  anten.position.set(0.9, 0.7, 0);
  anten.rotation.z = -0.7;
  g.add(anten);

  const eskiAnim = g.userData.anim;
  g.userData.anim = (t, b) => {
    eskiAnim(t, b);
    g.position.y = b.y + Math.sin(t * 0.5) * 0.1;
    g.rotation.z = 0;
  };
  g.scale.setScalar(olcek * 1.1);
  return g;
}

function hiyar(renk, olcek) {
  const g = new THREE.Group();
  const deri = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.65, metalness: 0.02, emissive: renk, emissiveIntensity: 0.08 });

  const govde = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.5, 12, 20), deri);
  govde.rotation.z = Math.PI / 2;
  g.add(govde);

  for (let i = 0; i < 12; i++) {
    const kabarti = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), deri);
    const a = rnd() * Math.PI * 2;
    kabarti.position.set((rnd() - 0.5) * 1.8, Math.cos(a) * 0.42, Math.sin(a) * 0.42);
    g.add(kabarti);
  }

  const ayaklar = [];
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, 0.5, 6), deri);
      ayak.position.set(-0.7 + i * 0.28, -0.5, s * 0.22);
      ayak.rotation.x = s * 0.4;
      g.add(ayak);
      ayaklar.push({ ayak, s, i });
    }
  }

  g.scale.setScalar(olcek);
  g.userData.anim = (t, b) => {
    ayaklar.forEach(({ ayak, i }, k) => {
      ayak.rotation.z = Math.sin(t * 2 + i + k) * 0.2;
    });
    yuzdur(g, t, b, { genislik: 0.7, yukseklik: 0.12, hiz: 0.25, hizY: 0.6 });
    g.rotation.y = Math.sin(t * 0.2) * 0.4;
  };
  return g;
}

function manati(renk, olcek) {
  const g = new THREE.Group();
  const deri = std(renk, 0.66, 0.02);

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), deri);
  govde.scale.set(2.2, 0.9, 1);
  g.add(govde);

  const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.64, 22, 16), deri);
  kafa.scale.set(1.1, 1, 1);
  kafa.position.set(1.95, -0.06, 0);
  g.add(kafa);

  const burun = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 12), deri);
  burun.scale.set(1.25, 0.8, 0.92);
  burun.position.set(2.5, -0.24, 0);
  g.add(burun);

  const kuyruk = new THREE.Group();
  kuyruk.position.set(-2.15, 0, 0);
  const palet = new THREE.Mesh(new THREE.SphereGeometry(0.78, 20, 12), deri);
  palet.scale.set(1.25, 0.16, 1.1);
  palet.position.x = -0.55;
  kuyruk.add(palet);
  g.add(kuyruk);

  paletCift(g, deri, { r: 0.5, boyut: [1.1, 0.18, 0.7], x: 0.95, y: -0.5, z: 0.85, aci: 0.35 });
  gozCift(g, { x: 2.22, y: 0.16, z: 0.3, r: 0.075 });

  g.scale.setScalar(olcek * 1.25);
  g.userData.anim = (t, b) => {
    kuyruk.rotation.y = Math.sin(t * 1.1) * 0.28;
    g.rotation.z = Math.sin(t * 0.6) * 0.05;
    yuzdur(g, t, b, { genislik: 1.1, yukseklik: 0.4, hiz: 0.3, hizY: 0.8 });
  };
  return g;
}

function fok(renk, olcek) {
  const g = new THREE.Group();
  const deri = std(renk, 0.58, 0.03);

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), deri);
  govde.scale.set(1.95, 0.78, 0.85);
  g.add(govde);

  const kafa = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 16), deri);
  kafa.position.set(1.72, 0.16, 0);
  g.add(kafa);

  const burun = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 16), deri);
  burun.rotation.z = -Math.PI / 2;
  burun.position.set(2.16, 0.08, 0);
  g.add(burun);

  const kuyruk = new THREE.Group();
  kuyruk.position.set(-1.95, 0, 0);
  for (const s of [-1, 1]) {
    const y = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), deri);
    y.scale.set(1.3, 0.14, 0.32);
    y.position.set(-0.35, 0, s * 0.2);
    y.rotation.y = s * 0.35;
    kuyruk.add(y);
  }
  g.add(kuyruk);

  const yuzgecler = paletCift(g, deri, { r: 0.46, boyut: [1.2, 0.16, 0.5], x: 0.95, y: -0.36, z: 0.72, aci: 0.5 });
  paletCift(g, deri, { r: 0.36, boyut: [1.1, 0.15, 0.42], x: -1.35, y: -0.22, z: 0.55, aci: 0.4 });
  gozCift(g, { x: 2.02, y: 0.28, z: 0.24, r: 0.085 });

  g.scale.setScalar(olcek * 1.15);
  g.userData.anim = (t, b) => {
    yuzgecler.forEach((y, i) => { y.rotation.z = Math.sin(t * 1.8 + i * Math.PI) * 0.3; });
    kuyruk.rotation.y = Math.sin(t * 1.5) * 0.25;
    g.rotation.z = Math.sin(t * 0.7) * 0.07;
    yuzdur(g, t, b, { genislik: 1.2, yukseklik: 0.5, hiz: 0.4, hizY: 1.1 });
  };
  return g;
}

function yengec(renk, olcek) {
  const g = new THREE.Group();
  const kabuk = std(renk, 0.5, 0.1);
  const eklem = std(0x8a4a26, 0.55, 0.08);

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), kabuk);
  govde.scale.set(1.35, 0.42, 1);
  g.add(govde);

  const bacaklar = [];
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const dal = new THREE.Group();
      dal.position.set(0.45 - i * 0.34, -0.04, s * 0.55);
      const ust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.5, 6), eklem);
      ust.rotation.z = s * 0.35;
      ust.rotation.x = s * (0.9 - i * 0.12);
      ust.position.set(0.5, -0.15, s * 0.4);
      dal.add(ust);
      const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 1.3, 6), eklem);
      alt.rotation.z = s * 0.1;
      alt.rotation.x = s * 0.25;
      alt.position.set(1.55, -0.85, s * 1.0);
      dal.add(alt);
      g.add(dal);
      bacaklar.push({ dal, s, i });
    }
  }

  for (const s of [-1, 1]) {
    const kol = new THREE.Group();
    kol.position.set(1.1, 0.02, s * 0.42);
    const parca = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.9, 8), eklem);
    parca.rotation.z = -0.7;
    parca.position.set(0.3, 0.1, s * 0.1);
    kol.add(parca);
    const mengene = new THREE.Group();
    mengene.position.set(0.72, 0.34, s * 0.16);
    for (const y of [-1, 1]) {
      const cene = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 10), kabuk);
      cene.position.set(0.18, y * 0.16, 0);
      cene.rotation.z = -Math.PI / 2 + y * 0.28;
      mengene.add(cene);
    }
    kol.add(mengene);
    g.add(kol);
  }

  gozCift(g, { x: 1.2, y: 0.32, z: 0.22, r: 0.09 });

  g.scale.setScalar(olcek * 1.15);
  g.userData.anim = (t, b) => {
    bacaklar.forEach(({ dal, s, i }, k) => { dal.rotation.x = s * Math.sin(t * 1.6 + i + k) * 0.14; });
    g.rotation.y = Math.sin(t * 0.3) * 0.2;
    yuzdur(g, t, b, { genislik: 1.2, yukseklik: 0.35, hiz: 0.35, hizY: 0.7 });
  };
  return g;
}

function kopekbaligi(renk, olcek, tanim) {
  const g = new THREE.Group();
  const deri = std(renk, 0.62, 0.05);
  const karin = std(0xdfe4e8, 0.6, 0.02);
  const buyuk = !!tanim?.buyukAgiz;
  // Derinlikte ışık azaldığı için büyük ağızlı siluette kaybolmasın: hafif öz ışıma.
  if (buyuk) { deri.emissive = new THREE.Color(renk); deri.emissiveIntensity = 0.12; }

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20), deri);
  govde.scale.set(2.3, 0.72, 0.68);
  g.add(govde);

  const alt = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), karin);
  alt.scale.set(2.1, 0.4, 0.55);
  alt.position.y = -0.3;
  g.add(alt);

  const burun = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.35, 18), deri);
  burun.rotation.z = -Math.PI / 2;
  burun.scale.set(1, 1, buyuk ? 1.5 : 1);
  burun.position.set(2.55, buyuk ? -0.1 : 0.02, 0);
  g.add(burun);

  const agiz = new THREE.Mesh(
    new THREE.SphereGeometry(buyuk ? 0.62 : 0.34, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    std(0x2a1015, 0.8)
  );
  agiz.rotation.z = -Math.PI / 2;
  agiz.scale.set(1, buyuk ? 0.9 : 0.5, 1);
  agiz.position.set(buyuk ? 1.9 : 2.05, -0.18, 0);
  g.add(agiz);

  const kuyruk = new THREE.Group();
  kuyruk.position.set(-2.2, 0.1, 0);
  const ust = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 3), deri);
  ust.scale.set(1, 1, 0.14);
  ust.rotation.z = -Math.PI / 2 + 0.35;
  ust.position.set(-0.3, 0.3, 0);
  kuyruk.add(ust);
  const altY = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.72, 3), deri);
  altY.scale.set(1, 1, 0.14);
  altY.rotation.z = -Math.PI / 2 - 0.3;
  altY.position.set(-0.3, -0.3, 0);
  kuyruk.add(altY);
  g.add(kuyruk);

  const sirt = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 3), deri);
  sirt.scale.set(0.3, 1, 0.1);
  sirt.rotation.y = Math.PI / 2;
  sirt.position.set(-0.2, 0.62, 0);
  g.add(sirt);

  for (const s of [-1, 1]) {
    const yan = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 3), deri);
    yan.scale.set(1, 1, 0.12);
    yan.position.set(0.55, -0.42, s * 0.5);
    yan.rotation.x = s * 0.8;
    g.add(yan);

  }
  gozCift(g, { x: 1.7, y: 0.22, z: 0.34, r: 0.09, beyaz: true });

  for (let i = 0; i < 5; i++) {
    const sol = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.5), std(0x9aa4ad, 0.7));
    sol.position.set(0.75 - i * 0.16, 0.02, 0);
    g.add(sol);
  }

  g.scale.setScalar(olcek * 1.15);
  g.userData.anim = (t, b) => {
    kuyruk.rotation.y = Math.sin(t * 2.2) * 0.42;
    g.rotation.z = Math.sin(t * 0.9) * 0.05;
    yuzdur(g, t, b, { genislik: 1.6, yukseklik: 0.45, hiz: 0.28, hizY: 0.55 });
  };
  return g;
}

function tarakli(renk, olcek) {
  const g = new THREE.Group();
  const can = new THREE.MeshStandardMaterial({
    color: renk, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.05,
    emissive: renk, emissiveIntensity: 0.6, depthWrite: false, side: THREE.DoubleSide,
  });

  const govde = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), can);
  govde.scale.set(0.62, 1.25, 0.62);
  g.add(govde);

  const taraklar = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const serit = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 2.2, 0.02),
      new THREE.MeshStandardMaterial({
        color: 0xffffff, emissive: new THREE.Color().setHSL(i / 8, 0.9, 0.6),
        emissiveIntensity: 2.2, transparent: true, opacity: 0.9,
      })
    );
    serit.position.set(Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36);
    serit.rotation.y = -a;
    g.add(serit);
    taraklar.push(serit);
  }

  g.scale.setScalar(olcek * 1.1);
  g.userData.anim = (t, b) => {
    const p = 1 + Math.sin(t * 2.4) * 0.09;
    govde.scale.set(0.62 * p, 1.25 / p, 0.62 * p);
    taraklar.forEach((s, i) => { s.material.emissiveIntensity = 1.6 + Math.sin(t * 3 + i * 0.8) * 1.1; });
    yuzdur(g, t, b, { genislik: 0.8, yukseklik: 0.6, hiz: 0.4, hizY: 0.9 });
  };
  return g;
}

const YAPICILAR = {
  memeli: yunus,
  kaplumbaga,
  balik,
  kalamar,
  fener: fenerBaligi,
  kabuklu,
  tripod,
  hiyar,
  manati,
  fok,
  yengec,
  kopekbaligi,
  tarakli,
};

/* ------------------------------------------------------------------ batiskaf */
function batiskafYap() {
  const g = new THREE.Group();
  const govdeMal = std(0xd7dde3, 0.3, 0.88);
  const koyuMal = std(0x5b666f, 0.45, 0.8);
  const camMal = new THREE.MeshPhysicalMaterial({
    color: 0xdff6ff, roughness: 0.05, metalness: 0, transmission: 0.85, thickness: 0.3,
    transparent: true, opacity: 0.65,
  });

  const samandira = new THREE.Mesh(new THREE.CapsuleGeometry(1.25, 3.6, 16, 32), govdeMal);
  samandira.rotation.z = Math.PI / 2;
  samandira.position.y = 3.05;
  g.add(samandira);

  for (const x of [-1.5, -0.5, 0.5, 1.5]) {
    const bant = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.045, 8, 40), koyuMal);
    bant.rotation.y = Math.PI / 2;
    bant.position.set(x, 3.05, 0);
    g.add(bant);
  }

  const kabin = new THREE.Mesh(new THREE.SphereGeometry(1.62, 40, 28), std(0xbac4cd, 0.26, 0.95));
  g.add(kabin);

  const kayis = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.06, 8, 56), koyuMal);
  kayis.rotation.x = Math.PI / 2;
  kayis.position.y = -0.15;
  g.add(kayis);

  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.52, 32), camMal);
  cam.position.set(0.12, 0.12, 1.6);
  g.add(cam);
  const cerceve = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.1, 10, 40), koyuMal);
  cerceve.position.set(0.12, 0.12, 1.6);
  g.add(cerceve);

  const icIsik = new THREE.PointLight(0xffd9a8, 5, 7, 2);
  icIsik.position.set(0.1, 0, 0.6);
  g.add(icIsik);

  for (const x of [-1.1, 1.1]) {
    for (const z of [-0.75, 0.75]) {
      const dikme = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.5, 10), koyuMal);
      dikme.position.set(x, 1.9, z);
      dikme.rotation.z = x > 0 ? 0.12 : -0.12;
      g.add(dikme);
    }
  }

  const pervaneler = [];
  for (const x of [-1.35, 1.35]) {
    const yatak = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.4, 16), koyuMal);
    yatak.rotation.x = Math.PI / 2;
    yatak.position.set(x, 1.15, 1.15);
    g.add(yatak);

    const pervane = new THREE.Group();
    pervane.position.set(x, 1.15, 1.38);
    for (let i = 0; i < 3; i++) {
      const kanat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.04), std(0xa9b4bd, 0.35, 0.75));
      kanat.position.y = 0.3;
      const kol = new THREE.Group();
      kol.rotation.z = (i / 3) * Math.PI * 2;
      kol.add(kanat);
      pervane.add(kol);
    }
    g.add(pervane);
    pervaneler.push(pervane);
  }

  const projektorler = [];
  for (const x of [-0.82, 0.82]) {
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.6, 16), koyuMal);
    govde.rotation.x = Math.PI / 2;
    govde.position.set(x, -0.45, -1.35);
    g.add(govde);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xbfeaff, emissiveIntensity: 0, roughness: 0.1,
    }));
    lens.position.set(x, -0.45, -1.66);
    lens.rotation.y = Math.PI;
    g.add(lens);
    projektorler.push(lens);
  }

  const isik = new THREE.SpotLight(0xfff4dc, 0, 120, 0.42, 0.6, 0);
  isik.position.set(0, -0.4, -1.5);
  isik.target.position.set(0, -2.2, -45);
  g.add(isik);
  g.add(isik.target);

  const huzme = new THREE.Mesh(
    new THREE.ConeGeometry(8, 34, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xbfe9ff, transparent: true, opacity: 0, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })
  );
  huzme.rotation.x = Math.PI / 2;
  huzme.position.set(0, -1.1, -18.2);
  g.add(huzme);

  const kol = new THREE.Group();
  kol.position.set(0.55, -1.5, -0.9);
  const kol1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 1.1, 8), koyuMal);
  kol1.rotation.x = 0.7;
  kol1.position.set(0, -0.3, -0.25);
  kol.add(kol1);
  const kol2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.9, 8), koyuMal);
  kol2.rotation.x = -0.35;
  kol2.position.set(0, -0.92, -0.75);
  kol.add(kol2);
  const mengene = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 14, Math.PI), koyuMal);
  mengene.position.set(0, -1.35, -0.95);
  mengene.rotation.x = Math.PI / 2;
  kol.add(mengene);

  // Robot kolunun ucundaki küçük lamba: örnek alırken yanar.
  const kolIsik = new THREE.PointLight(0xfff2c0, 0, 6, 2);
  kolIsik.position.set(0, -1.4, -1.1);
  kol.add(kolIsik);
  g.add(kol);

  const taramaHalkasi = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.045, 8, 72),
    new THREE.MeshBasicMaterial({ color: 0x6ef0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  taramaHalkasi.position.z = -0.4;
  g.add(taramaHalkasi);

  g.userData = { pervaneler, projektorler, isik, huzme, taramaHalkasi, kol, mengene, kolIsik };
  return g;
}

/* --------------------------------------------------------------- sahne kurulum */
/* Kamera ve ışık ayarları tek yerde: sahne dengesi buradan ayarlanır. */
const KAMERA = {
  fov: 52, uzak: 900,
  mesafe: 18.5, yukseklik: 3.9, ileri: 9, bakisY: -1.4,
  egimYuksekligi: 10, egimBakisY: 5,
  yumusama: 3.2,
};
const ISIK = {
  gunes: 2.4,
  gokyuzuTaban: 0.15, gokyuzuEk: 0.95,
  derin: 40,
  aydinlikSinir: 700,
  cevreMin: 0.06, cevreMax: 0.6, cevreSinir: 2600,
};

export function dunyaKur(kap) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  kap.appendChild(renderer.domElement);

  const etiketKat = new CSS2DRenderer();
  etiketKat.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
  kap.appendChild(etiketKat.domElement);

  const sahne = new THREE.Scene();
  const suRengi = new THREE.Color(0x28b0d4);
  sahne.background = suRengi.clone();
  sahne.fog = new THREE.FogExp2(suRengi.clone(), 0.014);

  const kamera = new THREE.PerspectiveCamera(KAMERA.fov, 1, 0.1, KAMERA.uzak);
  kamera.position.set(0, KAMERA.yukseklik, KAMERA.mesafe);

  const pmrem = new THREE.PMREMGenerator(renderer);
  sahne.environment = pmrem.fromEquirectangular(ortamDokusu()).texture;
  sahne.environmentIntensity = ISIK.cevreMax;
  pmrem.dispose();

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(sahne, kamera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.7, 0.88);
  composer.addPass(bloom);

  /* ------------------------------------------------------------------ ışıklar */
  const gunes = new THREE.DirectionalLight(0xd8f7ff, ISIK.gunes);
  gunes.position.set(8, 40, 18);
  sahne.add(gunes);

  const gokyuzu = new THREE.HemisphereLight(0xa8ecff, 0x0a3050, ISIK.gokyuzuTaban + ISIK.gokyuzuEk);
  sahne.add(gokyuzu);

  const derinIsik = new THREE.PointLight(0x4aa0f0, ISIK.derin * 1.3, 130, 2);
  derinIsik.position.set(0, -120, 10);
  sahne.add(derinIsik);

  /* ---------------------------------------------------------------- su zemini */
  const arkaMal = new THREE.ShaderMaterial({
    uniforms: {
      uUst: { value: new THREE.Color(0x4acbea) },
      uAlt: { value: new THREE.Color(0x061a2c) },
      uZaman: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uUst;
      uniform vec3 uAlt;
      uniform float uZaman;
      void main(){
        float k = smoothstep(0.0, 1.0, vUv.y);
        vec3 renk = mix(uAlt, uUst, pow(k, 1.6));
        float dalga = sin((vUv.y * 26.0) + uZaman * 0.22) * 0.5 + 0.5;
        float dalga2 = sin((vUv.x * 18.0) - uZaman * 0.16) * 0.5 + 0.5;
        renk += vec3(0.06, 0.18, 0.22) * dalga * dalga2 * smoothstep(0.35, 1.0, vUv.y);
        gl_FragColor = vec4(renk, 1.0);
      }
    `,
    depthWrite: false,
    side: THREE.BackSide,
  });
  // Batiskaf her yöne dönebildiği için su zemini tek düzlem değil, onu saran silindir.
  const arka = new THREE.Mesh(new THREE.CylinderGeometry(620, 620, 1500, 48, 1, true), arkaMal);
  arka.position.set(0, -120, 0);
  sahne.add(arka);

  /* ------------------------------------------------------------- güneş huzmeleri */
  const huzmeDok = huzmeDokusu();
  const huzmeler = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(10 + rnd() * 10, 150),
      new THREE.MeshBasicMaterial({
        map: huzmeDok, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, color: 0xd6f7ff,
      })
    );
    // Işık hüzmeleri dört bir yana dağılır; hangi yöne bakarsan bak su derinliği hissedilir.
    const aci = (i / 9) * Math.PI * 2 + rnd() * 0.3;
    const uzaklik = 55 + rnd() * 30;
    m.position.set(Math.cos(aci) * uzaklik, -46, Math.sin(aci) * uzaklik);
    m.rotation.y = -aci - Math.PI / 2;
    m.rotation.z = (rnd() - 0.5) * 0.2;
    sahne.add(m);
    huzmeler.push({ m, faz: rnd() * 6.28 });
  }

  /* ---------------------------------------------------------------- deniz karı */
  const karSayisi = 5200;
  const karPoz = new Float32Array(karSayisi * 3);
  for (let i = 0; i < karSayisi; i++) {
    karPoz[i * 3] = (rnd() - 0.5) * 130;
    karPoz[i * 3 + 1] = (rnd() - 0.5) * 150;
    karPoz[i * 3 + 2] = -70 + rnd() * 68;
  }
  const karGeo = new THREE.BufferGeometry();
  karGeo.setAttribute('position', new THREE.BufferAttribute(karPoz, 3));
  const kar = new THREE.Points(karGeo, new THREE.PointsMaterial({
    color: 0xd7f1ff, size: 0.13, transparent: true, opacity: 0.55,
    depthWrite: false, sizeAttenuation: true,
  }));
  sahne.add(kar);

  const plankton = new THREE.Points(karGeo.clone(), new THREE.PointsMaterial({
    color: 0x9df0ff, size: 0.34, transparent: true, opacity: 0.16,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  plankton.scale.setScalar(1.02);
  sahne.add(plankton);

  /* ------------------------------------------------------------------ deniz tabanı */
  const tabanGeo = new THREE.PlaneGeometry(700, 700, 90, 90);
  const tp = tabanGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i);
    const y = tp.getY(i);
    tp.setZ(i, Math.sin(x * 0.09) * 3 + Math.cos(y * 0.11) * 2.4 + Math.sin((x + y) * 0.24) * 0.8);
  }
  tabanGeo.computeVertexNormals();
  const taban = new THREE.Mesh(tabanGeo, new THREE.MeshStandardMaterial({
    map: kumDokusu(), color: 0xa8bcc6, roughness: 0.96, metalness: 0.05,
  }));
  taban.rotation.x = -Math.PI / 2;
  taban.position.y = -266;
  sahne.add(taban);

  /* ---------------------------------------------------------------------- kayalar */
  const kayaGeo = new THREE.IcosahedronGeometry(1, 1);
  const kayaMal = std(0x1a2a33, 0.95, 0.05);
  const kayalar = new THREE.InstancedMesh(kayaGeo, kayaMal, 260);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const derinlikler = [-8, -20, -34, -46, -58, -72, -88, -104, -122, -140, -158, -176, -196, -216, -240, -258];
  for (let i = 0; i < 260; i++) {
    const d = derinlikler[Math.floor(rnd() * derinlikler.length)];
    const y = d + (rnd() - 0.5) * 12;
    let x;
    let z;
    if (i % 3 === 0) {
      // Uzak kayalar her yöne dağılır; 360° dönüşte arka taraf boş kalmaz.
      const aci = rnd() * Math.PI * 2;
      const uzaklik = 30 + rnd() * 90;
      x = Math.cos(aci) * uzaklik;
      z = Math.sin(aci) * uzaklik;
    } else {
      const yan = rnd() > 0.5 ? 1 : -1;
      x = yan * (17 + rnd() * 42);
      z = -20 - rnd() * 60;
    }
    const s = 1.6 + rnd() * 7;
    v3.set(x, y, z);
    q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
    s3.set(s, s * (0.6 + rnd() * 0.7), s);
    m4.compose(v3, q, s3);
    kayalar.setMatrixAt(i, m4);
  }
  sahne.add(kayalar);

  /* ----------------------------------------------------------------- deniz çayırı */
  const yaprakGeo = new THREE.ConeGeometry(0.18, 3.4, 5);
  const yaprakMal = new THREE.MeshStandardMaterial({ color: 0x3cc47a, roughness: 0.85, side: THREE.DoubleSide });
  const yapraklar = new THREE.InstancedMesh(yaprakGeo, yaprakMal, 220);
  for (let i = 0; i < 220; i++) {
    const x = (rnd() - 0.5) * 90;
    const y = -262 + rnd() * 4;
    const z = -30 - rnd() * 70;
    const s = 0.5 + rnd() * 1.1;
    v3.set(x, y + 1.7 * s, z);
    q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.3, rnd() * 3, (rnd() - 0.5) * 0.3));
    s3.set(s, s, s);
    m4.compose(v3, q, s3);
    yapraklar.setMatrixAt(i, m4);
  }
  sahne.add(yapraklar);

  /* ------------------------------------------------------------------ mercanlar */
  // Her yöne serpiştirilmiş rengarenk mercanlar: 360° dönüşte sahne cıvıl cıvıl kalsın.
  const mercanGeo = new THREE.ConeGeometry(0.42, 2.8, 6, 1);
  const mercanMal = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.5, metalness: 0.05, emissive: 0xffffff, emissiveIntensity: 0.1,
  });
  const mercanSayisi = 170;
  const mercanlar = new THREE.InstancedMesh(mercanGeo, mercanMal, mercanSayisi);
  const mercanRenkleri = [0xff6fae, 0xffa347, 0xffe066, 0x8b5cf6, 0x34d399, 0xff5d5d, 0x5ce1ff, 0xb6f36b];
  const mercanRenk = new THREE.Color();
  for (let i = 0; i < mercanSayisi; i++) {
    const aci = rnd() * Math.PI * 2;
    const uzaklik = 15 + rnd() * 36;
    const y = -5 - rnd() * 252;
    const s = 0.8 + rnd() * 2;
    v3.set(Math.cos(aci) * uzaklik, y, Math.sin(aci) * uzaklik);
    q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.5, rnd() * 3, (rnd() - 0.5) * 0.5));
    s3.set(s, s * (0.9 + rnd() * 1.1), s);
    m4.compose(v3, q, s3);
    mercanlar.setMatrixAt(i, m4);
    mercanRenk.set(mercanRenkleri[Math.floor(rnd() * mercanRenkleri.length)]);
    mercanlar.setColorAt(i, mercanRenk);
  }
  if (mercanlar.instanceColor) mercanlar.instanceColor.needsUpdate = true;
  sahne.add(mercanlar);

  /* -------------------------------------------------------------------- batiskaf */
  const batiskaf = batiskafYap();
  batiskaf.position.set(0, 0, 0);
  sahne.add(batiskaf);

  /* ---------------------------------------------------------------- sonar dalgaları */
  const dalgalar = [];
  const dalgaGeo = new THREE.TorusGeometry(1, 0.035, 6, 90);

  /* ---------------------------------------------------------------------- canlılar */
  const canlilar = [];

  function canliEkle(tanim, y) {
    const yap = YAPICILAR[tanim.tur] || balik;
    const g = yap(tanim.renk, tanim.boyut, tanim);
    const z = -7 - rnd() * 5;
    g.position.set(tanim.x, y, z);
    g.userData.taban = { x: tanim.x, y, z };

    const el = document.createElement('div');
    el.className = 'canli-etiket';
    el.innerHTML = `<b>${tanim.ad}</b><i>${tanim.derinlik} m</i>`;
    el.style.opacity = '0';
    const lbl = new CSS2DObject(el);
    lbl.position.set(0, 2.6 * tanim.boyut, 0);
    g.add(lbl);

    sahne.add(g);
    const kayit = { grup: g, el, tanim, taban: g.userData.taban, kaydir: 0 };
    canlilar.push(kayit);
    return kayit;
  }

  function canliTemizle() {
    canlilar.forEach((c) => {
      c.el.remove();
      sahne.remove(c.grup);
      c.grup.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose();
          if (o.material?.dispose) o.material.dispose();
        }
      });
    });
    canlilar.length = 0;
  }

  /* ---------------------------------------------------------------------- sonar */
  function sonarDalga(x, y) {
    const m = new THREE.Mesh(dalgaGeo, new THREE.MeshBasicMaterial({
      color: 0x6ef0ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    m.position.set(x, y, -3);
    sahne.add(m);
    dalgalar.push({ m, t: 0 });
  }

  /* ------------------------------------------------------------------- boyutlandır */
  function boyutlandir() {
    const w = kap.clientWidth || window.innerWidth;
    const h = kap.clientHeight || window.innerHeight;
    kamera.aspect = w / Math.max(1, h);
    kamera.fov = kamera.aspect < 0.9 ? 68 : 52;
    kamera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloom.resolution.set(w, h);
    etiketKat.setSize(w, h);
  }
  const gozlemci = new ResizeObserver(boyutlandir);
  gozlemci.observe(kap);
  window.addEventListener('resize', boyutlandir);
  boyutlandir();

  /* -------------------------------------------------------------------- döngü */
  const saat = new THREE.Clock();
  let zaman = 0;
  let bakis = 0;
  let egim = 0;
  const hedefKamera = new THREE.Vector3();
  const bakisNoktasi = new THREE.Vector3();

  function guncelle(dt, s) {
    zaman += dt;

    // batiskaf konumu (yumuşak takip) ve 360° dönüş
    bakis = s.bakis || 0;
    egim = s.egim || 0;
    const k = 1 - Math.exp(-dt * 7);
    batiskaf.position.x = lerp(batiskaf.position.x, s.x, k);
    batiskaf.position.y = lerp(batiskaf.position.y, s.y, k);
    batiskaf.rotation.z = lerp(batiskaf.rotation.z, (s.yatis || 0) + (s.donus || 0), k);
    batiskaf.rotation.y = lerp(batiskaf.rotation.y, bakis, 1 - Math.exp(-dt * 10));

    // kamera batiskafın etrafında döner; yukarıdan ve aşağıdan bakılabilir
    const yatay = Math.cos(egim);
    const dikey = Math.sin(egim);
    hedefKamera.set(
      s.x + Math.sin(bakis) * KAMERA.mesafe * yatay,
      s.y + KAMERA.yukseklik + dikey * KAMERA.egimYuksekligi,
      Math.cos(bakis) * KAMERA.mesafe * yatay,
    );
    kamera.position.lerp(hedefKamera, 1 - Math.exp(-dt * KAMERA.yumusama));
    kamera.position.y += Math.sin(zaman * 0.9) * 0.01;
    bakisNoktasi.set(
      s.x - Math.sin(bakis) * KAMERA.ileri,
      s.y + KAMERA.bakisY - dikey * KAMERA.egimBakisY,
      -Math.cos(bakis) * KAMERA.ileri,
    );
    kamera.lookAt(bakisNoktasi);

    // su rengi / sis
    const hedefRenk = new THREE.Color(s.su);
    sahne.background.lerp(hedefRenk, 1 - Math.exp(-dt * 2.5));
    sahne.fog.color.copy(sahne.background);
    sahne.fog.density = lerp(0.012, 0.028, kirp(s.derinlik / 6000, 0, 1));

    arkaMal.uniforms.uUst.value.lerp(hedefRenk, 1 - Math.exp(-dt * 2));
    arkaMal.uniforms.uZaman.value = zaman;

    // ışıklar
    const aydinlik = kirp(1 - s.derinlik / ISIK.aydinlikSinir, 0, 1);
    gunes.intensity = ISIK.gunes * aydinlik;
    gokyuzu.intensity = ISIK.gokyuzuTaban + ISIK.gokyuzuEk * aydinlik;
    derinIsik.intensity = ISIK.derin;
    derinIsik.position.y = s.y - 30;
    sahne.environmentIntensity = lerp(ISIK.cevreMin, ISIK.cevreMax, kirp(1 - s.derinlik / ISIK.cevreSinir, 0, 1));

    const u = batiskaf.userData;
    const proj = s.projektor ? 1 : 0;
    u.isik.intensity = lerp(u.isik.intensity, proj * 2.4, 1 - Math.exp(-dt * 8));
    u.huzme.material.opacity = lerp(u.huzme.material.opacity, proj * 0.075, 1 - Math.exp(-dt * 6));
    u.projektorler.forEach((l) => {
      l.material.emissiveIntensity = lerp(l.material.emissiveIntensity, proj * 3.2, 1 - Math.exp(-dt * 8));
    });

    u.pervaneler.forEach((p, i) => { p.rotation.z -= dt * (s.hiz || 0) * 6 * (i ? -1 : 1); });

    // robot kolu: uzanır, menzildeki canlıya doğru açılır, sonra geri çekilir
    const kp = s.kol || 0;
    u.kol.position.z = -0.9 - kp * 2.2;
    u.kol.position.y = -1.5 - kp * 0.45;
    u.kol.rotation.x = kp * 0.18;
    u.kolIsik.intensity = kp * 2.6;
    u.mengene.scale.setScalar(1 + Math.sin(kp * Math.PI) * 0.55);

    // tarama halkası
    const th = u.taramaHalkasi;
    if (s.ornek) {
      th.material.opacity = 0.55 + Math.sin(zaman * 9) * 0.25;
      th.scale.setScalar(1 + Math.sin(zaman * 5) * 0.06);
      th.rotation.z += dt * 1.6;
    } else {
      th.material.opacity = lerp(th.material.opacity, 0, 1 - Math.exp(-dt * 8));
      th.scale.setScalar(1);
    }

    // sonar dalgaları
    for (let i = dalgalar.length - 1; i >= 0; i--) {
      const d = dalgalar[i];
      d.t += dt;
      const p = d.t / 1.7;
      d.m.scale.setScalar(1 + p * 26);
      d.m.material.opacity = Math.max(0, 0.55 * (1 - p));
      if (p >= 1) {
        sahne.remove(d.m);
        d.m.material.dispose();
        dalgalar.splice(i, 1);
      }
    }

    // huzmeler
    huzmeler.forEach((h, i) => {
      h.m.material.opacity = (0.05 + 0.13 * aydinlik) * (0.7 + Math.sin(zaman * 0.6 + h.faz) * 0.3);
      h.m.rotation.z = (i % 2 ? 1 : -1) * 0.06 + Math.sin(zaman * 0.25 + h.faz) * 0.04;
    });

    // deniz karı kamerayı izler
    kar.position.set(kamera.position.x, kamera.position.y, 0);
    plankton.position.set(kamera.position.x, kamera.position.y, 0);
    kar.rotation.z = zaman * 0.02;
    plankton.rotation.z = -zaman * 0.03;

    // canlılar
    const sagX = Math.cos(bakis);
    const sagZ = -Math.sin(bakis);
    canlilar.forEach((c) => {
      c.grup.position.set(c.taban.x, c.taban.y, c.taban.z);
      c.grup.userData.anim?.(zaman, c.taban);
      // Tarama sırasında canlı batiskafın tam arkasında kalıyorsa yana kaydır:
      // böylece hizalı olsa bile gövde onu örtmez. Tarama ölçümü taban.x ile yapılır.
      const dx = c.taban.x - s.x;
      const hedefKay = s.ornekId === c.tanim.id
        ? kirp(1 - Math.abs(dx) / 5, 0, 1) * 5.2
        : 0;
      c.kaydir = lerp(c.kaydir, hedefKay, 1 - Math.exp(-dt * 5));
      // Kamera hangi yöne bakıyorsa canlı ekranın sağına doğru kayar.
      c.grup.position.x += c.kaydir * sagX;
      c.grup.position.z += c.kaydir * sagZ;
      const op = c.gorunur ? 1 : 0;
      if (c.el) c.el.style.opacity = String(lerp(Number(c.el.style.opacity || 0), op, 1 - Math.exp(-dt * 6)));
    });

    composer.render();
    etiketKat.render(sahne, kamera);
  }

  return {
    sahne, kamera, batiskaf, canlilar,
    canliEkle, canliTemizle, sonarDalga, guncelle, boyutlandir,
    bloom,
  };
}
