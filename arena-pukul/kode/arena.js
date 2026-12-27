import * as T from '../pustaka/three.module.min.js';
import {RGBELoader} from '../pustaka/RGBELoader.js';
import {Tubuh} from './tubuh.js';
import {suara} from './suara.js';

const $ = s => document.querySelector(s), acak = (a, b) => a + Math.random() * (b - a), bulat = (a, b) => Math.floor(acak(a, b + 1)), tunggu = ms => new Promise(r => setTimeout(r, ms));
const LAMA = 60, WARNA = {merah: '#d81e1e', kuning: '#ffc400', hijau: '#12a144', biru: '#1557e0', oranye: '#ff6d00', ungu: '#7a2bd6'};
const GAMES = {
  warna: {nama: 'Bola Warna', latar: 'stadium_01', putar: 1.55, musik: 'musik-arena', aturan: 'Pukul bola yang warnanya sama dengan perintah.', cahaya: .62},
  angka: {nama: 'Bola Angka', latar: 'crossfit_gym', putar: 1.0, musik: 'musik-arena', aturan: 'Pukul bola dengan angka yang diminta.', cahaya: .75},
  hitung: {nama: 'Hitung Satuan', latar: 'school_hall', putar: 4.7, musik: 'musik-arena', aturan: 'Hitung soalnya, lalu pukul bola jawabannya.', cahaya: .75},
  nyamuk: {nama: 'Pukul Nyamuk', latar: 'street_lamp', putar: .35, musik: 'musik-nyamuk', aturan: 'Pukul nyamuknya. Jangan pukul kupu-kupu!', cahaya: 1.25},
};
const URUT = Object.keys(GAMES), tubuh = new Tubuh($('#video'));
let jumlah = 2, g = null, kejuaraan = null, layarKini = 'menu';
const layar = n => { layarKini = n; document.body.dataset.layar = n; };

/* ================= Panggung 3D ================= */
const kecil = Math.min(innerWidth, innerHeight) < 600;
const r3 = new T.WebGLRenderer({canvas: $('#dunia'), antialias: true, powerPreference: 'high-performance'});
r3.toneMapping = T.NeutralToneMapping; r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap;
const MUTU = [Math.min(kecil ? 1.5 : 1.75, devicePixelRatio), Math.min(1.25, devicePixelRatio), 1, .75].filter((x, i, a) => a.indexOf(x) === i && (!i || x < a[i - 1])); let mutu = 0;
const adegan = new T.Scene(), mata = new T.PerspectiveCamera(38, 1, .1, 200), LANTAI = -3.9, TENGAH = .35;
const matahari = new T.DirectionalLight('#fff4e0', 2.2); matahari.position.set(4, 13, 9); matahari.castShadow = true; matahari.shadow.mapSize.set(1024, 1024); matahari.shadow.radius = 5; matahari.shadow.bias = -.0006;
Object.assign(matahari.shadow.camera, {left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34}); adegan.add(matahari);
const bayang = new T.Mesh(new T.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({opacity: .38})); bayang.position.set(0, LANTAI, -4); bayang.receiveShadow = true; adegan.add(bayang);
const bidang = {W: 8, H: 5, ax: 3.5, atas: 3, bawah: -3, px: [-4, 4]};
function ukur() {
  const w = innerWidth, h = innerHeight; r3.setPixelRatio(MUTU[mutu]); r3.setSize(w, h, false); mata.aspect = w / h; mata.updateProjectionMatrix();
  // Jarak kamera disesuaikan supaya area kedua pemain selalu cukup lebar, juga di layar tegak.
  const t = Math.tan(mata.fov * Math.PI / 360), z = Math.max(14.5, 4.6 / (t * mata.aspect)); mata.position.set(0, TENGAH + .2, z); mata.lookAt(0, TENGAH, 0);
  bidang.H = t * z; bidang.W = bidang.H * mata.aspect; bidang.atas = TENGAH + bidang.H * .42; bidang.bawah = TENGAH - bidang.H * .72;
  bidang.px = jumlah === 2 ? [-bidang.W / 2, bidang.W / 2] : [0, 0]; bidang.ax = jumlah === 2 ? Math.min(bidang.W / 2 - 1.15, bidang.H * .95) : Math.min(bidang.W - 1.2, bidang.H * 1.25); bidang.ax = Math.max(.9, bidang.ax);
  const d = Math.min(2, devicePixelRatio), k = $('#kanvas'); k.width = w * d; k.height = h * d; k.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
}
const batas = new T.Mesh(new T.PlaneGeometry(.07, 40), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .45, depthWrite: false})); batas.position.z = -.9; adegan.add(batas);
const keLayar = (x, y) => [(x / bidang.W + 1) * innerWidth / 2, (1 - (y - TENGAH) / bidang.H) * innerHeight / 2], keDunia = (px, py) => [(px / innerWidth * 2 - 1) * bidang.W, TENGAH + (1 - py / innerHeight * 2) * bidang.H];

const pm = new T.PMREMGenerator(r3), simpanan = new Map(), pemuatHdr = new RGBELoader(), pemuatGambar = new T.TextureLoader();
async function muatLatar(n) {
  if (!simpanan.has(n)) simpanan.set(n, Promise.all([pemuatHdr.loadAsync(`latar/${n}.hdr`), pemuatGambar.loadAsync(`latar/${n}.jpg`)]).then(([h, j]) => {
    h.mapping = j.mapping = T.EquirectangularReflectionMapping; j.colorSpace = T.SRGBColorSpace; j.generateMipmaps = false; j.minFilter = T.LinearFilter; const e = pm.fromEquirectangular(h); h.dispose(); return {j, e};
  }).catch(e => { simpanan.delete(n); throw e; }));
  return simpanan.get(n);
}
async function pasangLatar(id) {
  const G = GAMES[id], {j, e} = await muatLatar(G.latar);
  adegan.background = j; adegan.environment = e.texture; adegan.backgroundRotation.y = adegan.environmentRotation.y = G.putar; adegan.environmentIntensity = G.cahaya; matahari.intensity = id === 'nyamuk' ? 1.3 : 1.5; matahari.color.set(id === 'nyamuk' ? '#ffd9a0' : '#fff4e0');
  // Simpan paling banyak dua latar supaya memori grafis tetap hemat.
  for (const [k, p] of simpanan) if (simpanan.size > 2 && k !== G.latar) { simpanan.delete(k); p.then(x => { x.j.dispose(); x.e.dispose(); }).catch(() => {}); }
}

/* ---------- Bahan dan benda ---------- */
const kanvas = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
const tekstur = (k, warna = true) => { const t = new T.CanvasTexture(k); if (warna) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const alur = (c, w, h, gaya, tebal) => { // garis jahitan bola basket
  c.strokeStyle = gaya; c.lineWidth = tebal; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); for (const u of [0, .5, 1]) { c.moveTo(u * w, 0); c.lineTo(u * w, h); } c.stroke();
  for (const u of [.25, .75]) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2; c.lineTo((u + Math.cos(a) * .125) * w, (.5 + Math.sin(a) * .3) * h); } c.stroke(); }
};
const petaBasket = tekstur(kanvas(1024, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .07})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } alur(c, w, h, '#2a2422', 9); }));
const bintik = (n, r, alurnya) => tekstur(kanvas(1024, 512, (c, w, h) => { c.fillStyle = '#777'; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h; c.fillStyle = '#b8b8b8'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } if (alurnya) alur(c, w, h, '#000', 11); }), false);
const timbulBasket = bintik(15000, 2.1, true), timbulKulit = bintik(9000, 2.6, false); timbulKulit.wrapS = timbulKulit.wrapT = T.RepeatWrapping; timbulKulit.repeat.set(2, 2);
const geoBola = new T.SphereGeometry(1, 48, 32), JARI = .8;
const matWarna = Object.fromEntries(Object.entries(WARNA).map(([k, v]) => [k, new T.MeshPhysicalMaterial({color: v, map: petaBasket, bumpMap: timbulBasket, bumpScale: 1.6, roughness: .46, clearcoat: .55, clearcoatRoughness: .3})]));
const matAngka = {};
function bahanAngka(n, warna) {
  return matAngka[n + warna] ??= new T.MeshPhysicalMaterial({roughness: .16, clearcoat: 1, clearcoatRoughness: .04, map: tekstur(kanvas(1024, 512, (c, w, h) => {
    c.fillStyle = WARNA[warna]; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const u of [.25, .75]) { c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(u * w, h / 2, 112, 0, 7); c.fill(); c.fillStyle = '#12151f'; c.font = '800 190px Grandstander,sans-serif'; c.fillText(n, u * w, h / 2 + 16); if (n === 6 || n === 9) c.fillRect(u * w - 38, h / 2 + 76, 76, 12); }
  }))});
}
const M = (p, J = T.MeshStandardMaterial) => new J(p), jala = (geo, m, x = 0, y = 0, z = 0, s = [1, 1, 1], r = [0, 0, 0]) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; return o; };
const geoKapsul = new T.CapsuleGeometry(1, 1, 8, 20), geoTabung = new T.CylinderGeometry(1, 1, 1, 20);

// Sarung tinju kulit: Pemain 1 putih-emas, Pemain 2 hitam-perak.
function sarung(i, kanan) {
  const o = new T.Group(), kulit = M({color: i ? '#171a26' : '#efe3c8', bumpMap: timbulKulit, bumpScale: 1.2, roughness: .36, clearcoat: .6, clearcoatRoughness: .25}, T.MeshPhysicalMaterial), hias = M({color: i ? '#cfd6e6' : '#e8a91c', metalness: 1, roughness: .28}), s = kanan ? -1 : 1;
  const profil = [[.5, -.72], [.47, -.6], [.6, -.35], [.79, -.02], [.87, .32], [.82, .66], [.62, .94], [.34, 1.08], [0, 1.12]].map(a => new T.Vector2(...a));
  const badan = new T.LatheGeometry(new T.SplineCurve(profil).getPoints(40), 48), p = badan.attributes.position;
  for (let k = 0; k < p.count; k++) { const y = p.getY(k), z = p.getZ(k); p.setZ(k, z * .8 + (y > .1 && z > 0 ? .1 * Math.sin(Math.min(1, (y - .1) / .8) * Math.PI) : 0)); } badan.computeVertexNormals();
  const lipat = new T.TubeGeometry(new T.CatmullRomCurve3([-.62, -.32, 0, .32, .62].map(x => new T.Vector3(x, .2 - .1 * x * x, .755 * Math.sqrt(1 - x * x / .82) + .03))), 24, .022, 6), jahit = M({color: i ? '#4b5168' : '#a48a5c', roughness: .7});
  o.add(jala(badan, kulit), jala(geoKapsul, kulit, s * .74, .02, .3, [.27, .4, .29], [.1, 0, s * -.36]), jala(lipat, jahit), jala(new T.CylinderGeometry(.53, .6, .62, 40), kulit, 0, -1.02, 0, [1, 1, .86]), jala(new T.CylinderGeometry(.555, .59, .3, 40), hias, 0, -.98, 0, [1, 1, .87]), jala(new T.TorusGeometry(.585, .05, 10, 40), jahit, 0, -1.33, 0, [1, .86, 1], [Math.PI / 2, 0, 0]));
  o.scale.setScalar(.88); return o;
}
// Raket nyamuk listrik.
const petaJaring = tekstur(kanvas(256, 256, (c, w) => { c.strokeStyle = '#e9edf5'; c.lineWidth = 5; for (let i = 0; i <= w; i += 21) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }));
function raket(i) {
  const o = new T.Group(), badan = M({color: i ? '#1c2a78' : '#ffb400', roughness: .3, clearcoat: 1}, T.MeshPhysicalMaterial), gagang = M({color: i ? '#c9d2ea' : '#2b2f3d', roughness: .55});
  o.add(jala(new T.TorusGeometry(.95, .1, 14, 56), badan, 0, .25, 0, [.92, 1.08, 1]), jala(new T.CircleGeometry(.93, 40), M({map: petaJaring, transparent: true, side: T.DoubleSide, metalness: .8, roughness: .3, alphaTest: .25}), 0, .25, 0, [.92, 1.08, 1]), jala(geoKapsul, badan, 0, -1.05, 0, [.13, .3, .13]), jala(geoKapsul, gagang, 0, -1.75, 0, [.17, .36, .17])); return o;
}
// Nyamuk dan kupu-kupu.
const petaPerut = tekstur(kanvas(64, 256, (c, w, h) => { for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff3dc' : '#5a3b2c'; c.fillRect(0, i * h / 9, w, h / 9); } }));
const petaSayap = tekstur(kanvas(256, 128, (c, w, h) => { c.fillStyle = 'rgba(225,235,255,.42)'; c.beginPath(); c.ellipse(w / 2, h / 2, w * .48, h * .4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,50,60,.75)'; c.lineWidth = 3; c.stroke(); for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(4, h / 2); c.quadraticCurveTo(w / 2, h / 2 + i * 13, w * .95, h / 2 + i * 9); c.stroke(); } }));
const matN = {tubuh: M({color: '#7a5640', roughness: .5}), perut: M({map: petaPerut, roughness: .45}), kaki: M({color: '#33241d', roughness: .7}), mataN: M({color: '#8f1f1a', roughness: .15}), sayap: M({map: petaSayap, transparent: true, side: T.DoubleSide, depthWrite: false, roughness: .25})};
const kakiGeo = (() => { const g = []; return [[0, .1], [.12, .35], [-.12, -.2]].map(([z, a]) => new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.42, .22, a * .6), new T.Vector3(.7, -.3, a), new T.Vector3(.86, -.78, a * 1.5)]), 14, .017, 5)); })();
const geoSayapN = new T.PlaneGeometry(1.25, .55).translate(.62, 0, 0).rotateX(-Math.PI / 2);
function nyamuk() {
  const o = new T.Group(), b = new T.Group(); b.add(jala(geoBola, matN.tubuh, 0, .02, 0, [.17, .21, .26]), jala(geoKapsul, matN.perut, 0, -.2, -.7, [.115, .46, .115], [1.25, 0, 0]), jala(geoBola, matN.tubuh, 0, -.04, .33, [.115, .115, .115]), jala(geoBola, matN.mataN, .075, 0, .37, [.06, .075, .06]), jala(geoBola, matN.mataN, -.075, 0, .37, [.06, .075, .06]), jala(geoTabung, matN.kaki, 0, -.3, .68, [.02, .72, .02], [-.95, 0, 0]), jala(geoTabung, matN.kaki, .1, .02, .58, [.008, .42, .008], [1.2, 0, -.35]), jala(geoTabung, matN.kaki, -.1, .02, .58, [.008, .42, .008], [1.2, 0, .35]));
  for (const k of kakiGeo) { const a = jala(k, matN.kaki), c = jala(k, matN.kaki); c.scale.x = -1; b.add(a, c); }
  const s1 = new T.Mesh(geoSayapN, matN.sayap), s2 = new T.Mesh(geoSayapN, matN.sayap); s2.scale.x = -1; s1.position.set(.06, .2, -.08); s2.position.set(-.06, .2, -.08); b.add(s1, s2); b.scale.setScalar(1.15); o.add(b); o.userData.sayap = [s1, s2]; return o;
}
const petaKupu = tekstur(kanvas(512, 512, (c, w, h) => {
  const sayap = f => { c.beginPath(); c.moveTo(6, 260); c.bezierCurveTo(60, 60, 300, -10, 480, 60); c.bezierCurveTo(500, 170, 400, 260, 250, 280); c.bezierCurveTo(400, 300, 420, 420, 330, 490); c.bezierCurveTo(200, 500, 60, 400, 6, 270); f(); };
  sayap(() => { c.fillStyle = '#18100c'; c.fill(); }); c.save(); c.translate(26, 26); c.scale(.89, .89); sayap(() => { const q = c.createLinearGradient(0, 0, 500, 400); q.addColorStop(0, '#ffb52e'); q.addColorStop(1, '#f05a00'); c.fillStyle = q; c.fill(); c.clip(); }); c.strokeStyle = '#18100c'; c.lineWidth = 9; for (const [x, y] of [[470, 50], [400, 170], [260, 280], [380, 380], [280, 480], [150, 430]]) { c.beginPath(); c.moveTo(6, 262); c.quadraticCurveTo(x * .5, y * .7 + 80, x, y); c.stroke(); } c.restore();
  c.fillStyle = '#fff'; for (const [x, y] of [[440, 72], [462, 110], [440, 160], [402, 208], [378, 330], [384, 384], [364, 436], [318, 472]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
}));
const matKupu = M({map: petaKupu, transparent: true, side: T.DoubleSide, roughness: .6, alphaTest: .4}), geoKupu = new T.PlaneGeometry(1.15, 1.25).translate(.575, 0, 0);
function kupu() { const o = new T.Group(), b = new T.Group(), s1 = jala(geoKupu, matKupu), s2 = jala(geoKupu, matKupu); s2.scale.x = -1; b.add(s1, s2, jala(geoKapsul, matN.kaki, 0, 0, .03, [.055, .24, .055])); b.scale.setScalar(1.05); o.add(b); o.userData.sayap = [s1, s2]; o.userData.kupu = true; return o; }

const alatPukul = [0, 1].map(i => [0, 1].map(k => { const o = new T.Group(), s = sarung(i, !!k), r = raket(i); r.visible = false; o.add(s, r); o.visible = false; o.userData = {s, r}; adegan.add(o); return o; }));
// Serpihan warna dan piala.
const SERPIH = 260, serpih = new T.InstancedMesh(new T.BoxGeometry(.16, .16, .03), M({roughness: .35, metalness: .15}), SERPIH), ds = []; serpih.frustumCulled = false; const mm = new T.Matrix4(), qq = new T.Quaternion(), ee = new T.Euler(), nol = new T.Matrix4().makeScale(0, 0, 0), cc = new T.Color(); for (let i = 0; i < SERPIH; i++) { ds.push({h: 0}); serpih.setMatrixAt(i, nol); serpih.setColorAt(i, cc.set('#fff')); } adegan.add(serpih); let iS = 0;
function sebar(x, y, warna, n = 18, kuat = 6) { for (let i = 0; i < n; i++) { const d = ds[iS], a = acak(0, 6.28), v = acak(.3, 1) * kuat; Object.assign(d, {h: acak(.7, 1.3), x, y, z: .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, vz: acak(-2, 4), r: acak(0, 6), s: acak(.6, 1.3)}); serpih.setColorAt(iS, cc.set(warna[i % warna.length])); iS = (iS + 1) % SERPIH; } serpih.instanceColor.needsUpdate = true; }
const piala = (() => { const o = new T.Group(), e = M({color: '#ffb91f', metalness: 1, roughness: .17}), q = [[0, 0], [.75, 0], [.8, .12], [.5, .22], [.2, .42], [.15, .8], [.26, 1], [.75, 1.35], [1.02, 1.9], [1.12, 2.6], [1.17, 2.66], [1.08, 2.68], [.95, 1.95], [.6, 1.45], [0, 1.25]].map(a => new T.Vector2(...a)); o.add(jala(new T.LatheGeometry(q, 64), e), jala(new T.TorusGeometry(.48, .085, 12, 40), e, 1.18, 2.02, 0, [.85, 1.05, 1]), jala(new T.TorusGeometry(.48, .085, 12, 40), e, -1.18, 2.02, 0, [.85, 1.05, 1]), jala(geoTabung, M({color: '#20140e', roughness: .25}), 0, -.3, 0, [1, .6, 1])); o.visible = false; adegan.add(o); return o; })();

/* ================= Tangan pemain ================= */
// Tiap tangan punya letak, letak sebelumnya, dan kecepatan dalam satuan dunia.
const tangan = [0, 1].map(() => [0, 1].map(() => ({x: 0, y: 0, lx: 0, ly: 0, v: 0, vx: 0, vy: 0, aktif: false, ketuk: 0}))), penunjuk = new Map();
const kursor = e => { const [x, y] = keDunia(e.clientX, e.clientY), p = penunjuk.get(e.pointerId); penunjuk.set(e.pointerId, {x, y, ketuk: e.type === 'pointerdown' ? 2 : p?.ketuk || 0, i: p?.i ?? (jumlah === 2 && x > 0 ? 1 : 0), tikus: e.pointerType === 'mouse'}); if (e.pointerType === 'mouse' && jumlah === 2) penunjuk.get(e.pointerId).i = x > 0 ? 1 : 0; };
for (const n of ['pointerdown', 'pointermove']) $('#dunia').addEventListener(n, kursor); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') setTimeout(() => penunjuk.delete(e.pointerId), 90); });
function perbaruiTangan(dt, t) {
  for (let i = 0; i < 2; i++) {
    const tunjuk = [...penunjuk.values()].filter(p => p.i === i && !(p.tikus && tubuh.hidup)).slice(0, 2);
    for (let k = 0; k < 2; k++) {
      const h = tangan[i][k], b = tubuh.pemain[i].tangan[k], p = tunjuk[k]; let x, y, ada = false, ketuk = 0;
      if (i < jumlah && p) { x = p.x; y = p.y; ada = true; ketuk = p.ketuk; p.ketuk = Math.max(0, p.ketuk - 1); }
      else if (i < jumlah && tubuh.hidup && t - b.lihat < 260) { ada = true; x = bidang.px[i] + Math.max(-1, Math.min(1, b.x)) * bidang.ax; y = TENGAH - .2 - Math.max(-1.15, Math.min(1.1, b.y)) * bidang.H * .8; }
      if (!ada) { h.aktif = false; h.v = 0; continue; }
      if (!h.aktif) { h.x = h.lx = x; h.y = h.ly = y; h.vx = h.vy = h.v = 0; h.aktif = true; } else {
        h.lx = h.x; h.ly = h.y; const f = p ? 1 : 1 - Math.exp(-dt * 26); h.x += (x - h.x) * f; h.y += (y - h.y) * f;
        const w = Math.max(dt, .006); h.vx += ((h.x - h.lx) / w - h.vx) * .45; h.vy += ((h.y - h.ly) / w - h.vy) * .45; h.v = Math.hypot(h.vx, h.vy);
      }
      h.ketuk = ketuk;
    }
  }
  const ada = layarKini === 'main' || layarKini === 'siap';
  alatPukul.forEach((a, i) => a.forEach((o, k) => { const h = tangan[i][k]; o.visible = ada && h.aktif; if (!o.visible) return; const ny = g?.id === 'nyamuk', s = bidang.ax < 2 ? .7 : 1; o.userData.s.visible = !ny; o.userData.r.visible = ny; o.position.set(h.x, h.y - (ny ? .25 : 0), .5); o.scale.setScalar(s); const b = (x, m) => Math.max(-m, Math.min(m, x)); o.rotation.set(b(-h.vy * .03, .6), b(h.vx * .025, .5), b(-h.vx * .045, .8)); }));
}

/* ================= Aturan permainan ================= */
const TAHAN = 2.6; // kecepatan tangan paling pelan yang dihitung sebagai pukulan
const benda = [];
const kirim = o => { adegan.remove(o.m); };
function kosongkan() { benda.forEach(kirim); benda.length = 0; }
function tujuanBaru() {
  const id = g.id; let kode, teks, klip;
  if (id === 'warna') { do kode = Object.keys(WARNA)[bulat(0, 5)]; while (kode === g.kode); teks = kode[0].toUpperCase() + kode.slice(1); klip = [`w-${kode}`]; }
  if (id === 'angka') { do kode = bulat(1, 9); while (kode === g.kode); teks = `Angka ${kode}`; klip = ['w-angka', `n${kode}`]; }
  if (id === 'hitung') { let a, b, plus; do { plus = Math.random() < .55; a = plus ? bulat(1, 8) : bulat(3, 9); b = plus ? bulat(1, 9 - a) : bulat(1, a - 1); kode = plus ? a + b : a - b; } while (kode === g.kode); teks = `${a} ${plus ? '+' : '−'} ${b} = ?`; klip = [`n${a}`, plus ? 'tambah' : 'kurangi', `n${b}`, 'berapa']; }
  if (id === 'nyamuk') { kode = 'nyamuk'; teks = 'Pukul nyamuk!'; }
  g.kode = kode; g.toleransi = .9; g.tanpa = 0; const c = $('#contoh'); c.dataset.k = id === 'warna' ? 'x' : id === 'nyamuk' ? 'n' : ''; c.className = id === 'nyamuk' ? 'gambar' : ''; c.textContent = id === 'nyamuk' ? '🦟' : ''; c.style.background = id === 'warna' ? WARNA[kode] : 'none'; c.style.display = id === 'warna' || id === 'nyamuk' ? '' : 'none';
  $('#perintah').textContent = teks; const q = $('#tugas'); q.classList.remove('ganti'); void q.offsetWidth; q.classList.add('ganti'); if (klip) suara.ucap(...klip); g.ganti = id === 'hitung' ? 11 : id === 'nyamuk' ? 1e9 : 9;
}
// Kedua pemain selalu mendapat benda yang sama pada saat yang sama, jadi lombanya adil.
function lahirkan() {
  const maju = 1 - g.sisa / LAMA, id = g.id, u = acak(-1, 1), benih = acak(0, 9); let kode;
  const sah = g.tanpa >= 2 || Math.random() < .42; g.tanpa = sah ? 0 : g.tanpa + 1;
  if (id === 'nyamuk') kode = sah || Math.random() < .55 ? 'nyamuk' : 'kupu'; else if (sah) kode = g.kode; else if (id === 'warna') do kode = Object.keys(WARNA)[bulat(0, 5)]; while (kode === g.kode); else do kode = bulat(1, 9); while (kode === g.kode);
  const rupa = Object.keys(WARNA)[bulat(0, 5)]; let x = u; if (g.xAkhir !== undefined && Math.abs(x - g.xAkhir) < .45) x = ((x + 1 + .9) % 2) - 1; g.xAkhir = x;
  for (let i = 0; i < jumlah; i++) {
    let m, o; const s = bidang.ax < 2 ? .72 : 1;
    if (id === 'nyamuk') { m = kode === 'kupu' ? kupu() : nyamuk(); const sisi = u > 0 ? 1 : -1; o = {jenis: 'terbang', x: bidang.px[i] + sisi * bidang.ax * 1.02, y: TENGAH + bidang.H * (acakDari(benih, 1) * .55 - .1), r: .78 * s, tx: null, benih, ke: 0, v: 2.3 + maju * 1.6, umur: 0, lama: 7.5}; }
    else { m = new T.Mesh(geoBola, id === 'warna' ? matWarna[kode] : bahanAngka(kode, rupa)); m.castShadow = true; o = {jenis: 'bola', x: bidang.px[i] + x * bidang.ax, y: TENGAH + bidang.H + 1.2, r: JARI * s, vy: -(2.5 + maju * 1.5), vx: 0, benih, umur: 0}; }
    m.scale.multiplyScalar(id === 'nyamuk' ? s : o.r); m.position.set(o.x, o.y, 0); adegan.add(m); benda.push(Object.assign(o, {m, i, kode, hidup: true, rupa}));
  }
}
const acakDari = (b, n) => { const x = Math.sin(b * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
const jarakRuas = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const tulisan = [];
function pukul(o, h) {
  const benar = o.kode === g.kode, i = o.i, p = g.pemain[i]; o.hidup = false; o.umur = 0;
  const warna = g.id === 'warna' ? [WARNA[o.kode], '#fff'] : g.id === 'nyamuk' ? (benar ? ['#ffe14d', '#fff', '#9fd6ff'] : ['#ff8a1f', '#fff']) : [WARNA[o.rupa], '#fff', '#ffc62e'];
  if (benar) {
    p.runtun++; p.kena++; const bonus = p.runtun % 5 === 0 ? 10 : 0; p.poin += 10 + bonus; suara.efek(g.id === 'nyamuk' ? 'fx-setrum' : 'fx-pukul', 1, acak(.92, 1.12)); suara.poin(i, p.runtun % 5); sebar(o.x, o.y, warna, bonus ? 34 : 18, bonus ? 9 : 6);
    const l = Math.max(1, Math.hypot(h.vx, h.vy)); Object.assign(o, {fx: h.vx / l * 7, fy: Math.max(2, h.vy / l * 7 + 3), fz: g.id === 'nyamuk' ? 0 : -17, tamat: g.id === 'nyamuk' ? .5 : .85}); tulisan.push({x: o.x, y: o.y, t: bonus ? `+${10 + bonus} Bonus!` : '+10', w: bonus ? '#ffc62e' : '#fff', h: 1}); guncang = Math.min(.12, guncang + .05);
  } else if (g.toleransi > 0) { p.runtun = p.runtun; Object.assign(o, {fx: 0, fy: 0, fz: -6, tamat: .4}); }
  else { p.runtun = 0; p.keliru++; p.poin = Math.max(0, p.poin - 5); suara.salah(); sebar(o.x, o.y, ['#8b90a0', '#5b6070'], 8, 3); Object.assign(o, {fx: 0, fy: -2, fz: 0, tamat: .5, pudar: true}); tulisan.push({x: o.x, y: o.y, t: '−5', w: '#ff5a4d', h: 1}); }
  papanSkor();
}
function papanSkor() { const [a, b] = g.pemain; [a, b].forEach((p, i) => { $('#s' + i).textContent = p.poin; $('#r' + i).textContent = p.runtun >= 3 ? `${p.runtun} beruntun!` : ''; }); document.querySelectorAll('.papan').forEach((e, i) => e.classList.toggle('unggul', jumlah === 2 && (i ? b.poin > a.poin : a.poin > b.poin))); }
let guncang = 0;
function langkah(dt, t) {
  if (layarKini === 'main' && g.jalan) {
    g.sisa -= dt; g.toleransi -= dt; g.ganti -= dt; g.lahir -= dt; const maju = 1 - g.sisa / LAMA;
    if (g.ganti <= 0 && g.sisa > 4) tujuanBaru();
    if (g.lahir <= 0 && g.sisa > 1.2) { lahirkan(); g.lahir = g.id === 'nyamuk' ? 1.05 - maju * .4 : .82 - maju * .27; }
    const d = Math.max(0, Math.ceil(g.sisa)); if (d !== g.detik) { g.detik = d; $('#detik').textContent = d; if (d === 10) { $('#waktu').classList.add('genting'); if (g.ganti > 2) suara.ucap('w-sepuluh'); } if (d <= 5 && d > 0) suara.detik(); } $('#sisa').style.transform = `scaleX(${Math.max(0, g.sisa / LAMA)})`;
    if (g.sisa <= 0) selesai();
  }
  for (let n = benda.length - 1; n >= 0; n--) {
    const o = benda[n]; o.umur += dt; let buang = false;
    if (!o.hidup) { o.x += o.fx * dt; o.y += o.fy * dt; o.fy -= 12 * dt; o.m.position.set(o.x, o.y, o.m.position.z + o.fz * dt); o.m.rotation.x -= dt * 9; if (o.pudar || g?.id === 'nyamuk') o.m.scale.multiplyScalar(Math.max(.01, 1 - dt * 5)); buang = o.umur > o.tamat; }
    else if (o.jenis === 'bola') { o.x += o.vx * dt; o.vx *= Math.exp(-dt * 2); o.y += o.vy * dt; o.m.position.set(o.x, o.y, 0); if (g?.id === 'warna') o.m.rotation.set(o.benih + o.umur * 1.4, o.benih * 2 + o.umur * .7, 0); else o.m.rotation.set(Math.sin(o.umur * 1.7 + o.benih) * .22, Math.sin(o.umur * 1.3 + o.benih * 2) * .3, Math.sin(o.umur * 1.1 + o.benih) * .16); buang = o.y < LANTAI - 2.4; }
    else { // terbang mengikuti titik-titik acak yang sama untuk kedua pemain
      const pulang = o.umur > o.lama; if (o.tx === null || Math.hypot(o.tx - o.x, o.ty - o.y) < .35) { o.ke++; o.tx = bidang.px[o.i] + (acakDari(o.benih, o.ke * 2) * 2 - 1) * bidang.ax * .95; o.ty = bidang.bawah + .8 + acakDari(o.benih, o.ke * 2 + 1) * (bidang.atas - bidang.bawah - .4); } if (pulang) o.ty = TENGAH + bidang.H + 3;
      const dx = o.tx - o.x, dy = o.ty - o.y, l = Math.hypot(dx, dy) || 1, v = o.kode === 'kupu' ? o.v * .6 : o.v; o.kx = (o.kx || 0) + (dx / l * v - (o.kx || 0)) * Math.min(1, dt * 3.2); o.ky = (o.ky || 0) + (dy / l * v - (o.ky || 0)) * Math.min(1, dt * 3.2);
      o.x += (o.kx + Math.sin(o.umur * 9 + o.benih) * .7) * dt; o.y += (o.ky + Math.cos(o.umur * 11 + o.benih) * .8) * dt; const tepi = bidang.ax + .5; o.x = Math.max(bidang.px[o.i] - tepi, Math.min(bidang.px[o.i] + tepi, o.x)); o.m.position.set(o.x, o.y, 0); if (o.umur < .5) o.m.scale.setScalar((bidang.ax < 2 ? .72 : 1) * Math.min(1, o.umur * 2.4 + .02));
      const s = o.m.userData.sayap, f = o.kode === 'kupu' ? Math.sin(o.umur * 11 + o.benih) * .95 : Math.sin(t * .11 + o.benih) * .75 + .25; if (o.kode === 'kupu') { s[0].rotation.y = -f; s[1].rotation.y = f; o.m.rotation.set(-.35, 0, -o.kx * .08); } else { s[0].rotation.z = f; s[1].rotation.z = -f; o.m.rotation.set(.35, .55 * Math.sign(o.kx || 1) + o.kx * .12, -o.kx * .05); }
      buang = pulang && o.y > TENGAH + bidang.H + 1.4;
    }
    if (buang) { kirim(o); benda.splice(n, 1); continue; }
    if (o.hidup && layarKini === 'main' && g.jalan && o.y < TENGAH + bidang.H * 1.02) for (const h of tangan[o.i]) {
      if (!h.aktif) continue; const jr = jarakRuas(o.x, o.y, h.lx, h.ly, h.x, h.y), s = bidang.ax < 2 ? .7 : 1; if (jr > o.r + .72 * s) continue; const kena = o.kode === g.kode || (h.v > TAHAN * 1.7 && jr < (o.r + .72 * s) * .6);
      if (h.ketuk || (kena && (h.v > TAHAN || (o.jenis === 'terbang' && h.v > TAHAN * .6)))) { pukul(o, h); break; }
      if (o.jenis === 'bola') { o.vx += Math.sign(o.x - h.x || 1) * dt * 26; } // tersentuh pelan: bola hanya menggelinding ke samping
    }
  }
  for (let i = 0; i < SERPIH; i++) { const p = ds[i]; if (p.h <= 0) continue; p.h -= dt; if (p.h <= 0) { serpih.setMatrixAt(i, nol); continue; } p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.s * Math.min(1, p.h * 3); mm.compose(new T.Vector3(p.x, p.y, p.z), qq.setFromEuler(ee.set(p.r + p.h * 9, p.r * 2 + p.h * 7, 0)), new T.Vector3(s, s, s)); serpih.setMatrixAt(i, mm); } serpih.instanceMatrix.needsUpdate = true;
  guncang *= Math.exp(-dt * 9); mata.position.x = Math.sin(t * .09) * guncang; mata.position.y = TENGAH + .2 + Math.cos(t * .11) * guncang;
  batas.visible = jumlah === 2 && (layarKini === 'main' || layarKini === 'siap'); if (piala.visible) { piala.rotation.y += dt * .9; }
}
function gambarLapis(dt) {
  const k = $('#kanvas'), c = k.getContext('2d'); c.clearRect(0, 0, innerWidth, innerHeight); c.textAlign = 'center'; c.lineJoin = 'round';
  for (let i = tulisan.length - 1; i >= 0; i--) { const a = tulisan[i]; a.h -= dt * 1.25; a.y += dt * 1.8; if (a.h <= 0) { tulisan.splice(i, 1); continue; } const [x, y] = keLayar(a.x, a.y), u = Math.min(innerWidth * .05, 58); c.globalAlpha = Math.min(1, a.h * 2.4); c.font = `800 ${u}px Grandstander,sans-serif`; const m = c.measureText(a.t).width / 2 + 12, xx = Math.max(m, Math.min(innerWidth - m, x)); c.lineWidth = u * .2; c.strokeStyle = '#141a33'; c.strokeText(a.t, xx, y); c.fillStyle = a.w; c.fillText(a.t, xx, y); } c.globalAlpha = 1;
  if (!tubuh.hidup || layarKini === 'menu' || layarKini === 'hasil') return;
  const q = $('#tanda'), w = q.clientWidth, h = q.clientHeight; if (q.width !== w * 2) { q.width = w * 2; q.height = h * 2; } const d = q.getContext('2d'), v = tubuh.video, s = Math.max(w * 2 / v.videoWidth, h * 2 / v.videoHeight) * v.videoHeight, ox = w - v.videoWidth / v.videoHeight * s / 2, oy = h - s / 2; d.clearRect(0, 0, w * 2, h * 2);
  for (let i = 0; i < jumlah; i++) if (tubuh.ada(i)) { const p = tubuh.pemain[i]; d.fillStyle = i ? '#1b2347' : '#fff8e8'; d.strokeStyle = i ? '#fff' : '#141a33'; d.lineWidth = 5; for (const [x, y] of p.titik) { d.beginPath(); d.arc(ox + x * s, oy + y * s, 15, 0, 7); d.fill(); d.stroke(); } d.font = '800 34px Grandstander,sans-serif'; d.textAlign = 'center'; d.lineWidth = 8; const x = ox + p.cx * s, y = Math.max(36, oy + (p.cy - p.skala * 1.25) * s); d.strokeText(i + 1, x, y); d.fillText(i + 1, x, y); }
}

/* ================= Alur ================= */
const besar = async (teks, ms) => { const b = $('#besar'); b.replaceChildren(Object.assign(document.createElement('span'), {textContent: teks})); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); await tunggu(ms); };
async function mainkan(id) {
  suara.siap(); kosongkan(); piala.visible = false; const ini = g = {id, jalan: false, sisa: LAMA, detik: LAMA, lahir: .2, ganti: 1e9, toleransi: 0, tanpa: 0, pemain: [0, 1].map(() => ({poin: 0, runtun: 0, kena: 0, keliru: 0}))}, G = GAMES[id];
  tubuh.jumlah = jumlah; document.body.classList.toggle('satu', jumlah === 1); ukur(); papanSkor(); $('#waktu').classList.remove('genting'); $('#detik').textContent = LAMA; $('#sisa').style.transform = ''; $('#besar').textContent = '';
  $('#judulSiap').textContent = kejuaraan ? `Ronde ${kejuaraan.ke + 1}: ${G.nama}` : G.nama; $('#aturan').textContent = G.aturan; $('#paksa').disabled = true; $('#paksa').textContent = 'Menyiapkan arena…'; layar('siap'); suara.musik(null);
  try { await pasangLatar(id); } catch (e) { console.error(e); if (g !== ini) return; layar('menu'); $('#pesan').textContent = 'Arena gagal dimuat. Muat ulang halaman, lalu coba lagi.'; return; }
  await Promise.all([G.musik, 'siap', 'fx-pukul', 'fx-setrum', 'fx-peluit', ...(id === 'warna' ? Object.keys(WARNA).map(w => `w-${w}`) : id === 'nyamuk' ? ['w-nyamuk'] : ['w-angka', 'w-hitung', 'tambah', 'kurangi', 'berapa', ...Array.from({length: 9}, (_, i) => `n${i + 1}`)])].map(x => suara.muat(x)));
  if (id === 'angka' || id === 'hitung') for (let n = 1; n < 10; n++) for (const w in WARNA) r3.initTexture(bahanAngka(n, w).map); // siapkan dulu supaya tidak tersendat saat bermain
  const contoh = id === 'nyamuk' ? [nyamuk(), kupu()] : id === 'warna' ? Object.values(matWarna).map(m => new T.Mesh(geoBola, m)) : Object.keys(WARNA).map(w => new T.Mesh(geoBola, bahanAngka(1, w)));
  contoh.forEach((m, i) => { m.castShadow = true; m.scale.setScalar(.004); m.position.set(i * .1, TENGAH, 0); adegan.add(m); }); alatPukul.flat().forEach(o => { o.visible = true; o.userData.s.visible = id !== 'nyamuk'; o.userData.r.visible = id === 'nyamuk'; }); piala.visible = true; r3.render(adegan, mata); r3.render(adegan, mata); piala.visible = false; contoh.forEach(m => adegan.remove(m));
  if (g !== ini) return; $('#paksa').disabled = false; $('#paksa').textContent = 'Mulai';
  if (tubuh.hidup) suara.ucap(jumlah === 2 && !kejuaraan?.ke ? 'w-berdiri' : id === 'nyamuk' ? 'w-nyamuk' : id === 'hitung' ? 'w-hitung' : 'w-berikut');
  // Menunggu semua pemain terlihat, atau tombol Mulai ditekan.
  ini.paksa = false; let pas = 0, lalu = performance.now(); while (g === ini && !ini.paksa) { const t = performance.now(), dt = t - lalu; lalu = t; let semua = tubuh.hidup; for (let i = 0; i < jumlah; i++) { const ada = tubuh.ada(i, t), dekat = ada && tubuh.terlaluDekat(i); semua &&= ada && !dekat; const e = $('#c' + i); e.classList.toggle('ya', ada && !dekat); e.lastElementChild.textContent = !tubuh.hidup ? 'Pakai mouse atau sentuhan' : !ada ? 'Berdiri di depan kamera' : dekat ? 'Mundur sedikit' : 'Siap!'; } pas = semua ? pas + dt : 0; if (pas > 1800) break; await tunggu(90); }
  if (g !== ini) return; layar('main'); $('#perintah').textContent = 'Siap-siap!'; $('#contoh').style.display = 'none'; suara.musik(G.musik); const lama = await suara.ucap('siap'); if (g !== ini) return;
  await tunggu(Math.max(0, lama - 2.34) * 1000); for (const n of ['3', '2', '1']) { if (g !== ini) return; await besar(n, 800); } if (g !== ini) return;
  suara.efek('fx-peluit', .7); tujuanBaru(); if (id === 'nyamuk') suara.ucap('w-nyamuk'); ini.jalan = true; await besar('Pukul!', 700); if (g === ini) $('#besar').textContent = '';
}
async function selesai() {
  const ini = g; ini.jalan = false; suara.efek('fx-peluit', .7); suara.ucap('w-habis'); benda.forEach(o => { if (o.hidup) { o.hidup = false; o.umur = 0; Object.assign(o, {fx: 0, fy: 3, fz: -5, tamat: .7, pudar: true}); } });
  const [a, b] = ini.pemain, akhir = kejuaraan && kejuaraan.ke === 3; if (kejuaraan) { kejuaraan.total[0] += a.poin; kejuaraan.total[1] += b.poin; if (a.poin !== b.poin) kejuaraan.menang[a.poin > b.poin ? 0 : 1]++; }
  await besar('Selesai!', 1700); if (g !== ini) return; $('#besar').textContent = '';
  const skor = akhir ? kejuaraan.total : [a.poin, b.poin], s = skor[0] === skor[1] ? 2 : skor[0] > skor[1] ? 0 : 1; $('#h0').textContent = skor[0]; $('#h1').textContent = skor[1];
  $('#pemenang').textContent = jumlah === 1 ? (akhir ? 'Kejuaraan selesai!' : `Kamu dapat ${skor[0]} poin!`) : s === 2 ? 'Seri! Sama-sama hebat!' : `Pemain ${s + 1} ${akhir ? 'juara!' : 'menang!'}`;
  $('#rinci').textContent = akhir ? (jumlah === 2 ? `Ronde yang dimenangkan: ${kejuaraan.menang[0]} lawan ${kejuaraan.menang[1]}.` : 'Itu jumlah poin dari empat ronde.') : (jumlah === 2 ? `Pukulan tepat: ${a.kena} lawan ${b.kena}.` : `Pukulan tepat: ${a.kena}. Keliru: ${a.keliru}.`);
  kosongkan(); piala.visible = true; const u = innerHeight < 620 ? .75 : 1; piala.scale.setScalar(u); piala.position.set(0, TENGAH + bidang.H * .06, -.5); layar('hasil'); suara.efek('fx-sorak', .8); if (jumlah === 1) suara.ucap(akhir ? 'w-juara' : 'hebat'); else suara.ucap(s === 2 ? 'w-seri' : `w-menang${s + 1}`);
  for (let i = 0; i < 5; i++) setTimeout(() => g === ini && sebar(acak(-1, 1) * bidang.W * .7, TENGAH + acak(1, 3.5), Object.values(WARNA), 40, 8), i * 420);
  const lanjut = kejuaraan && !akhir; $('#lagi').textContent = lanjut ? 'Ronde berikutnya' : 'Main lagi'; if (lanjut) muatLatar(GAMES[URUT[kejuaraan.ke + 1]].latar).catch(() => {});
  // Tanpa menyentuh laptop: angkat kedua tangan untuk lanjut. Kejuaraan berlanjut sendiri.
  let angkat = 0, hitung = lanjut ? 9 : 1e9, lalu = performance.now(); await tunggu(2200); lalu = performance.now();
  while (g === ini && layarKini === 'hasil') { const t = performance.now(), dt = Math.min(300, t - lalu) / 1000; lalu = t; if (!document.hidden) hitung -= dt; let semua = tubuh.hidup; for (let i = 0; i < jumlah; i++) semua &&= tubuh.angkatTangan(i, t); angkat = semua ? angkat + dt : 0; $('#isyarat').textContent = lanjut ? `Ronde berikutnya dimulai ${Math.max(0, Math.ceil(hitung))} detik lagi.` : tubuh.hidup ? (angkat ? `Tahan… ${Math.max(0, 1.6 - angkat).toFixed(1)}` : `Angkat kedua tangan ${jumlah === 2 ? 'bersama-sama ' : ''}untuk main lagi.`) : ''; if (angkat > 1.6 || hitung <= 0) { $('#lagi').click(); return; } await tunggu(90); }
}
$('#lagi').onclick = () => { if (!g) return; if (kejuaraan) { if (kejuaraan.ke < 3) kejuaraan.ke++; else kejuaraan = {ke: 0, total: [0, 0], menang: [0, 0]}; return mainkan(URUT[kejuaraan.ke]); } mainkan(g.id); };
const keMenu = () => { g = null; kejuaraan = null; kosongkan(); piala.visible = false; $('#besar').textContent = ''; $('#saran').hidden = true; suara.diam(); suara.musik(null); layar('menu'); };
$('#keMenu').onclick = $('#pulang').onclick = keMenu; $('#paksa').onclick = () => { if (g) g.paksa = true; };
document.querySelectorAll('[data-game]').forEach(b => b.onclick = () => { kejuaraan = null; mainkan(b.dataset.game); }); $('#juara').onclick = () => { kejuaraan = {ke: 0, total: [0, 0], menang: [0, 0]}; mainkan('warna'); };
document.querySelectorAll('[data-jumlah]').forEach(b => b.onclick = () => { jumlah = +b.dataset.jumlah; document.querySelectorAll('[data-jumlah]').forEach(x => x.setAttribute('aria-pressed', x === b)); tubuh.jumlah = jumlah; ukur(); });
$('#bisu').onclick = e => { suara.siap(); suara.bisu(suara.nyala); e.target.textContent = suara.nyala ? '🔊' : '🔇'; e.target.setAttribute('aria-label', suara.nyala ? 'Matikan suara' : 'Nyalakan suara'); };
$('#penuh').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); $('#penuh').hidden = !document.documentElement.requestFullscreen;
$('#kam').onclick = async e => {
  const b = e.target, m = $('#pesan'); suara.siap(); if (tubuh.hidup) return; b.disabled = true;
  try { b.textContent = 'Menyiapkan…'; await tubuh.mulai(p => b.textContent = p < 1 ? `Mengunduh ${Math.round(p * 100)}%` : 'Menyiapkan…'); document.body.classList.add('kamera'); b.textContent = '✓ Kamera menyala'; m.textContent = 'Pilih permainannya, lalu mundur sekitar 2 meter.'; }
  catch (x) { console.error(x); b.disabled = false; b.textContent = 'Nyalakan kamera'; m.textContent = {NotAllowedError: 'Kamera belum diizinkan. Izinkan lewat ikon di sebelah alamat situs.', NotFoundError: 'Kamera tidak ditemukan. Permainan tetap bisa dimainkan dengan mouse atau sentuhan.', NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup dulu, lalu coba lagi.', TidakDidukung: 'Peramban ini belum bisa memakai kamera. Coba Chrome atau Safari terbaru.'}[x.name] || 'Kamera gagal disiapkan. Coba lagi.'; }
};
tubuh.saatPutus = () => { document.body.classList.remove('kamera'); $('#kam').disabled = false; $('#kam').textContent = 'Nyalakan kamera'; $('#pesan').textContent = 'Kamera terputus. Nyalakan lagi untuk bermain dengan gerakan.'; if (layarKini === 'main') { $('#saran').hidden = false; $('#saran').textContent = 'Kamera terputus. Kembali ke menu untuk menyalakannya lagi.'; } };

/* ================= Putaran utama ================= */
let t0 = performance.now(), rata = 16, sejak = 0, turun = 0, hujan = 0; const hilang = [0, 0], statistik = {bingkai: 0, lambat: 0, terburuk: 0};
function putar(t) {
  requestAnimationFrame(putar); const asli = t - t0; t0 = t; if (asli <= 0 || document.hidden) return; const dt = Math.min(.05, asli / 1000); statistik.bingkai++; if (asli > 40) statistik.lambat++; if (layarKini === 'main' && asli < 2000) statistik.terburuk = Math.max(statistik.terburuk, asli);
  perbaruiTangan(dt, t); langkah(dt, t);
  if (layarKini === 'menu' && (hujan -= dt) < 0 && adegan.background) { hujan = .7; const m = new T.Mesh(geoBola, Object.values(matWarna)[bulat(0, 5)]); m.castShadow = true; m.scale.setScalar(.8); const o = {m, i: 0, jenis: 'bola', x: acak(-1, 1) * bidang.W, y: TENGAH + bidang.H + 1, r: .8, vx: 0, vy: -2.4, benih: acak(0, 9), umur: 0, hidup: true}; adegan.add(m); benda.push(o); }
  if (layarKini === 'main' && tubuh.hidup) { let s = ''; for (let i = 0; i < jumlah; i++) { hilang[i] = tubuh.ada(i, t) ? 0 : hilang[i] + dt; if (hilang[i] > 1.5) s = jumlah === 2 ? `Pemain ${i + 1}, kembali ke depan kamera ya!` : 'Kembali ke depan kamera ya!'; else if (tubuh.terlaluDekat(i) && !hilang[i]) s ||= `${jumlah === 2 ? `Pemain ${i + 1}, m` : 'M'}undur sedikit.`; } $('#saran').hidden = !s; if (s) $('#saran').textContent = s; } else if (layarKini !== 'main') $('#saran').hidden = true;
  r3.render(adegan, mata); gambarLapis(dt);
  // Mutu gambar turun sendiri bila perangkat kewalahan, supaya gerak tetap lancar.
  if (asli < 200) rata += (asli - rata) * .03; if (layarKini === 'main' && (sejak += dt) > 2.5 && rata > 23 && turun < MUTU.length) { sejak = 0; rata = 17; turun++; if (mutu < MUTU.length - 1) { mutu++; ukur(); } else { matahari.castShadow = false; } }
}
$('#dunia').addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 600); });
addEventListener('resize', ukur); ukur(); requestAnimationFrame(putar); pasangLatar('warna').catch(console.error); document.fonts?.load('800 40px Grandstander');
window.arena = {tubuh, tangan, benda, bidang, statistik, r3, mainkan, get g() { return g; }, get layar() { return layarKini; }, get kejuaraan() { return kejuaraan; }, get mutu() { return MUTU[mutu]; }, keLayar, pasangLatar, adegan, GAMES};
