import * as T from './pustaka/three.module.min.js';
import {$, Kamera, Sasaran, Percik, suara, acak, tunggu, gambarTangan, putarKanvas, pasangKamera, pasangBisu} from './mesin.js';
import {ambilSoal} from './soal.js';

const JUMLAH = 8, JALUR = [-4, 0, 4], JAUH = 190, CRUISE = {sd: 21, bio: 23};
const WARNA = ['#ff5d4d', '#ffc928', '#2f9bff'], RAYA = ['#ff5d4d', '#ffc928', '#2f9bff', '#27b36a', '#fff'];
const kamera = new Kamera($('#video')), sasaran = new Sasaran(), percik = new Percik();
const layar = n => ['awal', 'main', 'akhir'].forEach(x => $('#' + x).hidden = x !== n);
let g = null, paket = 'sd';

/* ---------- Dunia 3D ---------- */
const kecil = innerWidth < 700;
const r3 = new T.WebGLRenderer({canvas: $('#dunia'), antialias: !kecil, powerPreference: 'high-performance'});
const adegan = new T.Scene(), mata = new T.PerspectiveCamera(58, 1, .1, 400);
const LANGIT = [['#8fd6f5', '#5cb865'], ['#ffc59b', '#7fae5a'], ['#3b3f86', '#3c7a6b']].map(a => a.map(x => new T.Color(x)));
adegan.background = LANGIT[0][0].clone(); adegan.fog = new T.Fog(adegan.background, 70, 210);
const terang = new T.HemisphereLight('#ffffff', '#7b9c86', 2.3), surya = new T.DirectionalLight('#fff3d6', 1.9); surya.position.set(-6, 14, 8); adegan.add(terang, surya);

// Semua benda di jalan ikut melengkung, sehingga jalan tampak berkelok dan turun di cakrawala.
const lengkung = {value: new T.Vector2(0, .0009)};
const mat = (p, Jenis = T.MeshLambertMaterial) => {
  const m = new Jenis(p);
  m.onBeforeCompile = s => { s.uniforms.uL = lengkung; s.vertexShader = 'uniform vec2 uL;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nfloat jz = mvPosition.z * mvPosition.z; mvPosition.x += uL.x * jz; mvPosition.y -= uL.y * jz; gl_Position = projectionMatrix * mvPosition;'); };
  return m;
};
const kotak = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };

const matRumput = mat({color: LANGIT[0][1].clone()});
const tanah = new T.Mesh(new T.PlaneGeometry(500, 260, 40, 80).rotateX(-Math.PI / 2), matRumput); tanah.position.set(0, -.06, -110); tanah.frustumCulled = false; adegan.add(tanah);
const texJalan = (() => {
  const k = document.createElement('canvas'); k.width = 512; k.height = 512; const c = k.getContext('2d');
  c.fillStyle = '#4b5068'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#545a74'; c.fillRect(0, 0, 512, 256);
  for (const x of [0, 488]) { c.fillStyle = '#fff'; c.fillRect(x, 0, 24, 512); c.fillStyle = '#ff5d4d'; c.fillRect(x, 0, 24, 128); c.fillRect(x, 256, 24, 128); }
  c.fillStyle = '#fff'; for (const x of [171, 341]) c.fillRect(x - 5, 40, 10, 190);
  const t = new T.CanvasTexture(k); t.wrapT = T.RepeatWrapping; t.repeat.set(1, 22); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const jalan = new T.Mesh(new T.PlaneGeometry(13, 264, 4, 130).rotateX(-Math.PI / 2), mat({map: texJalan})); jalan.position.set(0, 0, -112); jalan.frustumCulled = false; adegan.add(jalan);

const M = Object.fromEntries(Object.entries({daun: '#2f9e5b', daun2: '#49b86b', batang: '#8a5a3c', batu: '#9aa3b5', putih: '#fffaf0', merah: '#ff5d4d', gelap: '#20264d', kaca: '#bfe9ff', ungu: '#8a4fd8', kuning: '#ffc928', biru: '#2f9bff', lampu: '#ff2e2e'}).map(([k, v]) => [k, mat({color: v})]));
const bola = new T.IcosahedronGeometry(1, 1), kerucut = new T.ConeGeometry(1, 2, 7), tabung = new T.CylinderGeometry(.22, .3, 1.6, 6);
const jala = (geo, m, x, y, z, s = 1, sy = s) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(s, sy, s); return o; };
const HIASAN = [
  () => { const o = new T.Group(); o.add(jala(tabung, M.batang, 0, .8, 0), jala(kerucut, M.daun, 0, 2.6, 0, 1.7), jala(kerucut, M.daun2, 0, 4, 0, 1.25)); return o; },
  () => { const o = new T.Group(); o.add(jala(tabung, M.batang, 0, .9, 0, 1.2), jala(bola, M.daun2, 0, 3, 0, 1.8), jala(bola, M.daun, 1, 2.4, .3, 1.1)); return o; },
  () => jala(bola, M.batu, 0, .4, 0, 1.1, .7),
  () => { const o = new T.Group(); for (let i = 0; i < 9; i++) { const a = i * .7, x = Math.cos(a) * 1.1, z = Math.sin(a) * 1.1, y = .5 + i * .75; o.add(jala(bola, i % 2 ? M.merah : M.kuning, x, y, z, .34), jala(bola, i % 2 ? M.biru : M.ungu, -x, y, -z, .34)); const b = kotak(2, .1, .1, M.putih, 0, y, 0); b.rotation.y = -a; o.add(b); } o.userData.putar = .8; return o; }, // DNA
  () => { const o = new T.Group(); o.add(jala(bola, M.biru, 0, 3.2, 0, .9)); for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.TorusGeometry(2, .07, 5, 36), M.putih); c.position.y = 3.2; c.rotation.set(1.2, i * 1.05, 0); o.add(c); } o.add(jala(tabung, M.gelap, 0, .8, 0, .8)); o.userData.putar = .6; return o; }, // atom
  () => { const o = new T.Group(); o.add(jala(new T.CylinderGeometry(.35, 1.5, 2.4, 12), M.kaca, 0, 1.2, 0), jala(new T.CylinderGeometry(1.05, 1.5, 1.1, 12), M.ungu, 0, .56, 0, 1.02), jala(new T.CylinderGeometry(.35, .35, 1, 10), M.kaca, 0, 2.8, 0)); return o; }, // labu
];
const hias = []; for (let i = 0; i < (kecil ? 34 : 54); i++) { const o = HIASAN[i % 6 < 3 || i % 5 ? i % 3 : 3 + (i / 5 | 0) % 3](); taruh(o, -i * 4); hias.push(o); adegan.add(o); }
function taruh(o, z) { o.position.set((Math.random() < .5 ? -1 : 1) * (9.5 + Math.random() ** 2 * 26), 0, z); o.rotation.y = Math.random() * 6; }

// Mobil, dilihat dari belakang.
const mobil = new T.Group(), badan = new T.Group(), rodaMobil = [];
badan.add(kotak(2.3, .62, 4, M.merah, 0, .72, 0), kotak(1.8, .6, 1.9, M.gelap, 0, 1.3, .2), kotak(1.84, .12, 1.7, M.merah, 0, 1.65, .2), kotak(.34, .02, 1.72, M.putih, 0, 1.72, .2), kotak(.34, .02, 1.2, M.putih, 0, 1.045, -1.38),
  kotak(2.2, .12, .5, M.gelap, 0, 1.5, 1.9), kotak(.14, .5, .3, M.gelap, -.8, 1.22, 1.9), kotak(.14, .5, .3, M.gelap, .8, 1.22, 1.9), kotak(.5, .2, .06, M.lampu, -.78, .82, 2.01), kotak(.5, .2, .06, M.lampu, .78, .82, 2.01), kotak(.7, .24, .05, M.putih, 0, .66, 2.01));
const ban = new T.CylinderGeometry(.46, .46, .42, 14).rotateZ(Math.PI / 2);
for (const [x, z] of [[-1.1, -1.25], [1.1, -1.25], [-1.1, 1.3], [1.1, 1.3]]) { const o = new T.Group(), b = jala(ban, M.gelap, 0, 0, 0); b.add(kotak(.44, .3, .3, M.putih)); o.add(b); o.position.set(x, .46, z); o.userData.depan = z < 0; rodaMobil.push(o); mobil.add(o); }
const bayang = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), mat({color: '#000', transparent: true, opacity: .25, depthWrite: false}, T.MeshBasicMaterial)); bayang.scale.set(1.7, 1, 2.6); bayang.position.y = .03;
mobil.add(badan, bayang); adegan.add(mobil);

// Gerbang jawaban: tiga papan di atas tiga jalur.
const gerbang = new T.Group(), papan = []; gerbang.visible = false; adegan.add(gerbang);
for (const x of [-6, -2, 2, 6]) gerbang.add(kotak(.28, 5.6, .28, M.gelap, x, 2.8, 0));
gerbang.add(kotak(12.3, .3, .34, M.gelap, 0, 5.7, 0));
for (let i = 0; i < 3; i++) {
  const k = document.createElement('canvas'); k.width = 512; k.height = 320; const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const o = new T.Mesh(new T.PlaneGeometry(3.7, 2.31), mat({map: t}, T.MeshBasicMaterial)); o.position.set(JALUR[i], 4.35, .16);
  const tirai = new T.Mesh(new T.PlaneGeometry(3.7, 3.1), mat({color: WARNA[i], transparent: true, opacity: .28, depthWrite: false, side: T.DoubleSide}, T.MeshBasicMaterial)); tirai.position.set(JALUR[i], 1.6, 0);
  papan.push({k, t, o, tirai}); gerbang.add(o, tirai);
}
const pecah = s => { const m = s.match(/^(\p{Extended_Pictographic}\S*)\s(.*)/u); return m ? [m[1], m[2]] : ['', s]; };
function lukis(i, teks, warna = WARNA[i]) {
  const {k, t, tirai} = papan[i], c = k.getContext('2d'), [e, n] = pecah(teks);
  c.fillStyle = warna; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#fff'; c.lineWidth = 16; c.strokeRect(8, 8, 496, 304); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (e) { c.font = '132px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.fillText(e, 256, 112); }
  c.fillStyle = warna === WARNA[1] ? '#20264d' : '#fff'; let u = 92; do c.font = `800 ${u -= 4}px Grandstander,sans-serif`; while (c.measureText(n).width > 452); c.fillText(n, 256, e ? 244 : 168);
  t.needsUpdate = true; tirai.material.color.set(warna);
}

// Bintang untuk dikumpulkan di antara gerbang.
const geoBintang = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .34 : .75; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, {depth: .2, bevelEnabled: false}).center(); })();
const bintang = Array.from({length: 10}, () => { const o = new T.Mesh(geoBintang, mat({color: '#ffc928', emissive: '#a86f00'})); o.visible = false; adegan.add(o); return o; });
function sebarBintang() { const ke = acak(0, 2), dari = acak(0, 2); bintang.forEach((o, i) => { const f = Math.min(1, Math.max(0, (i - 3) / 3)); o.position.set(JALUR[dari] + (JALUR[ke] - JALUR[dari]) * f, 1.1, -55 - i * 5.5); o.visible = true; }); }

function ukur() { const w = innerWidth, h = innerHeight; r3.setPixelRatio(Math.min(kecil ? 1.5 : 2, devicePixelRatio)); r3.setSize(w, h, false); mata.aspect = w / h; mata.fov = w < h ? 74 : 58; mata.updateProjectionMatrix(); $('#layarKamera').style.aspectRatio = `${w}/${h}`; }
addEventListener('resize', ukur); ukur();

/* ---------- Kemudi ---------- */
const kemudi = {nilai: 0, sudut: 0, cara: '', tikus: null, tombol: new Set()};
const tuas = a => { const m = Math.abs(a) < .07 ? 0 : (Math.abs(a) - .07) * Math.sign(a); return Math.max(-1, Math.min(1, m / .5)); };
function bacaKemudi() {
  if (kamera.hidup && kamera.tangan.size) {
    const h = [...kamera.tangan.values()].sort((a, b) => a.x - b.x);
    if (h.length > 1) { const a = h[0], b = h[h.length - 1]; if (b.x - a.x > innerWidth * .05) { kemudi.cara = 'dua'; return tuas(Math.atan2(b.y - a.y, b.x - a.x)); } }
    // Satu tangan sempat hilang: pertahankan arah sebentar, lalu pakai letak tangan yang tersisa.
    if (kemudi.cara === 'dua' && performance.now() - kemudi.dua < 400) return kemudi.akhir;
    kemudi.cara = 'satu'; return tuas((h[0].x / innerWidth - .5) * 1.6);
  }
  const t = kemudi.tombol; if (t.size) return (t.has('ArrowRight') || t.has('d') ? 1 : 0) - (t.has('ArrowLeft') || t.has('a') ? 1 : 0);
  kemudi.cara = ''; return !kamera.hidup && kemudi.tikus !== null ? tuas((kemudi.tikus / innerWidth - .5) * 1.7) : 0;
}
addEventListener('keydown', e => { if (/^(Arrow(Left|Right)|a|d)$/.test(e.key)) { kemudi.tombol.add(e.key); kemudi.tikus = null; e.preventDefault(); } });
addEventListener('keyup', e => kemudi.tombol.delete(e.key)); addEventListener('blur', () => kemudi.tombol.clear());
const geser = e => kemudi.tikus = e.clientX; addEventListener('pointermove', geser); addEventListener('pointerdown', geser); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') kemudi.tikus = null; });

/* ---------- Suara mesin ---------- */
let mesinBunyi;
function deru(laju) {
  if (!suara.c) return;
  if (!mesinBunyi) { const o = suara.c.createOscillator(), o2 = suara.c.createOscillator(), f = suara.c.createBiquadFilter(), n = suara.c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 260; n.gain.value = 0; o.connect(f); o2.connect(f); f.connect(n).connect(suara.c.destination); o.start(); o2.start(); mesinBunyi = {o, o2, n}; }
  const t = suara.c.currentTime, f = 38 + laju * 1.7; mesinBunyi.o.frequency.setTargetAtTime(f, t, .1); mesinBunyi.o2.frequency.setTargetAtTime(f / 2, t, .1); mesinBunyi.n.gain.setTargetAtTime(g && suara.nyala ? .05 : 0, t, .15);
}

/* ---------- Alur permainan ---------- */
const dunia = {x: 0, vx: 0, laju: 9, tujuan: 9, jarak: 0, tikung: 0, goyang: 0, zona: 0};
const jalurKu = () => dunia.x < -2 ? 0 : dunia.x > 2 ? 2 : 1;
async function mulai(p) {
  paket = p; suara.siap(); const ini = g = {i: 0, poin: 0, benar: 0, bintang: 0, soal: ambilSoal(p, JUMLAH), siap: false};
  layar('main'); $('#poin').textContent = 0; $('#no').textContent = `1/${JUMLAH}`; $('#soal').textContent = 'Siap-siap!'; $('#pilihan').innerHTML = ''; $('#fakta').hidden = true; dunia.tujuan = 6; gerbang.visible = false; bintang.forEach(o => o.visible = false);
  const lama = await suara.main(['siap'], 'Siap-siap! Tiga, dua, satu!'); if (g !== ini) return; await tunggu(Math.max(0, lama - 2.34) * 1000);
  for (const n of ['3', '2', '1']) { if (g !== ini) return; $('#soal').textContent = n; await tunggu(800); }
  if (g === ini) tampil();
}
function tampil() {
  const q = g.soal[g.i]; dunia.tujuan = CRUISE[paket]; dunia.zona = Math.floor(g.i / JUMLAH * 3);
  $('#no').textContent = `${g.i + 1}/${JUMLAH}`; $('#soal').textContent = q.soal; $('#fakta').hidden = true;
  $('#pilihan').replaceChildren(...q.pilihan.map(p => Object.assign(document.createElement('b'), {textContent: p})));
  q.pilihan.forEach((p, i) => lukis(i, p)); gerbang.position.z = -JAUH; gerbang.visible = true; g.siap = true;
  suara.main([q.q], q.soal); suara.muat(q.k);
}
async function lewat() {
  const ini = g, q = g.soal[g.i], j = jalurKu(), ya = j === q.benar; g.siap = false; g.pilih = j;
  [...$('#pilihan').children].forEach((b, i) => { b.classList.remove('aku'); b.classList.add(i === q.benar ? 'betul' : 'redup'); });
  const px = innerWidth / 2 + dunia.x * innerWidth * .03;
  if (ya) { g.benar++; g.poin += 10; suara.benar(); dunia.laju += 16; percik.sebar(px, innerHeight * .6, RAYA, 60); } else { suara.pukul(); suara.salah(); dunia.laju = 7; dunia.goyang = .55; percik.sebar(px, innerHeight * .62, ['#9aa3b5', '#fff'], 18); }
  $('#poin').textContent = g.poin; const nama = pecah(q.pilihan[q.benar])[1], f = $('#fakta'); f.className = ya ? 'ya' : 'tidak';
  f.replaceChildren(Object.assign(document.createElement('b'), {textContent: ya ? 'Benar!' : `Jawabannya: ${nama}`}), q.fakta); f.hidden = false; dunia.tujuan = CRUISE[paket]; sebarBintang();
  const lama = await suara.main([...(ya ? [`puji${acak(1, 4)}`] : []), q.k], `${ya ? 'Benar!' : `Jawabannya ${nama}.`} ${q.fakta}`, .3); await tunggu(Math.max(4200, lama * 1000 + 900));
  if (g !== ini) return; if (++g.i < JUMLAH) return tampil();
  const s = g.benar >= 7 ? 3 : g.benar >= 4 ? 2 : 1; layar('akhir'); $('#hasil').textContent = ['Bagus, ayo coba lagi!', 'Hebat!', 'Luar biasa!'][s - 1]; $('#bintang').textContent = '⭐'.repeat(s);
  $('#rinci').textContent = `Poinmu ${g.poin}. Kamu melewati ${g.benar} dari ${JUMLAH} gerbang yang benar dan mengumpulkan ${g.bintang} bintang.`; dunia.tujuan = 9; gerbang.visible = false;
  suara.menang(); suara.main([['lagi', 'hebat', 'luar'][s - 1]], $('#hasil').textContent, 1); for (let i = 0; i < 4; i++) percik.sebar(innerWidth * (.2 + .2 * i), innerHeight * .3, RAYA, 26); g = null;
}

function langkah(dt, t) {
  const d = dunia, arah = bacaKemudi(); if (kemudi.cara === 'dua' && kamera.tangan.size > 1) { kemudi.dua = performance.now(); kemudi.akhir = arah; }
  kemudi.nilai += (arah - kemudi.nilai) * Math.min(1, dt * 11);
  d.laju += (d.tujuan - d.laju) * Math.min(1, dt * 1.3); const maju = d.laju * dt; d.jarak += maju;
  // Belok: setir miring menggeser mobil. Setir lurus: mobil pelan-pelan kembali ke tengah jalur.
  let vx = kemudi.nilai * 10.5; if (Math.abs(kemudi.nilai) < .08) vx = (JALUR[jalurKu()] - d.x) * 2.2;
  d.vx += (vx - d.vx) * Math.min(1, dt * 9); d.x += d.vx * dt; if (Math.abs(d.x) > 5.1) { d.x = Math.sign(d.x) * 5.1; d.vx = 0; }
  d.goyang = Math.max(0, d.goyang - dt);
  mobil.position.set(d.x, 0, 0); mobil.rotation.y = -d.vx * .035; badan.rotation.z = d.vx * .012; badan.position.y = Math.sin(t * .03) * .012 + (d.goyang ? Math.sin(t * .08) * .09 * d.goyang : 0);
  for (const o of rodaMobil) { o.children[0].rotation.x -= maju / .46; if (o.userData.depan) o.rotation.y = -kemudi.nilai * .4; }
  // Jalan berkelok bergantian kiri dan kanan.
  lengkung.value.x = Math.sin(d.jarak * .0062) * .0021 + Math.sin(d.jarak * .0021) * .0011;
  texJalan.offset.y = (d.jarak / 12) % 1;
  for (const o of hias) { o.position.z += maju; if (o.userData.putar) o.rotation.y += dt * o.userData.putar; if (o.position.z > 12) taruh(o, o.position.z - 216); }
  for (const o of bintang) if (o.visible) { o.position.z += maju; o.rotation.y += dt * 3; if (o.position.z > 10) o.visible = false; else if (g && Math.abs(o.position.z) < 2.2 && Math.abs(o.position.x - d.x) < 1.7) { o.visible = false; g.bintang++; g.poin++; $('#poin').textContent = g.poin; suara.tangkap(g.bintang); percik.sebar(innerWidth / 2 + d.x * innerWidth * .03, innerHeight * .66, ['#ffc928', '#fff'], 8); } }
  if (gerbang.visible) { gerbang.position.z += maju; if (g?.siap && gerbang.position.z > -1.6) lewat(); if (gerbang.position.z > 3) gerbang.visible = false; }
  if (g?.siap) { const j = jalurKu(); [...$('#pilihan').children].forEach((b, i) => b.classList.toggle('aku', i === j)); }
  const [l, r] = LANGIT[d.zona]; adegan.background.lerp(l, dt * .8); matRumput.color.lerp(r, dt * .8); terang.intensity += ((d.zona === 2 ? 1.7 : 2.3) - terang.intensity) * dt;
  mata.position.set(d.x * .7 + (d.goyang ? Math.sin(t * .09) * .16 * d.goyang : 0), 5.1, 10.4); mata.lookAt(d.x * .55, 1.2, -13); mata.rotation.z -= kemudi.nilai * .025;
  $('#roda').setAttribute('transform', `rotate(${(kemudi.nilai * 62).toFixed(1)} 100 100)`); $('#kmj').textContent = Math.round(d.laju * 3.6); deru(d.laju);
  const kurang = g && kamera.hidup && kemudi.cara !== 'dua'; g && (g.hilang = kurang ? (g.hilang || 0) + dt : 0); const s = $('#saran'); s.hidden = !(g?.hilang > 1.2); if (!s.hidden) s.textContent = kamera.tangan.size ? 'Angkat kedua tangan supaya setirnya stabil.' : 'Tanganmu belum terlihat. Angkat di depan kamera.';
  r3.render(adegan, mata);
}
const tanda = $('#tanda');
function gambarTanda() {
  if (!kamera.hidup) return; const w = tanda.width = tanda.clientWidth * 2, h = tanda.height = tanda.clientHeight * 2, c = tanda.getContext('2d'), p = [...kamera.tangan.values()].map(a => [a.x / innerWidth * w, a.y / innerHeight * h]).sort((a, b) => a[0] - b[0]);
  c.lineWidth = 9; c.strokeStyle = '#ffc928'; if (p.length > 1) { c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[p.length - 1]); c.stroke(); } c.fillStyle = '#ffc928'; for (const a of p) { c.beginPath(); c.arc(...a, 17, 0, 7); c.fill(); }
}
putarKanvas($('#kanvas'), (c, dt, t) => {
  langkah(dt, t); gambarTanda();
  if (kamera.hidup && !g) { sasaran.periksa(kamera.tangan); gambarTangan(c, kamera.tangan, '🖐️'); }
  percik.gambar(c, dt);
});
pasangKamera(kamera, $('#kam'), $('#pesan')); pasangBisu($('#bisu'));
document.querySelectorAll('[data-paket]').forEach(b => b.onclick = () => mulai(b.dataset.paket));
$('#lagi').onclick = () => mulai(paket); $('#ganti').onclick = () => layar('awal');
document.fonts?.load('800 40px Grandstander');
window.game = {kamera, sasaran, dunia, kemudi, gerbang, ambilSoal, get g() { return g; }};
