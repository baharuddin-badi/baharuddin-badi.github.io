import {$, Kamera, Sasaran, Percik, suara, acak, tunggu, gambarTangan, putarKanvas, pasangKamera, pasangBisu} from './mesin.js';
const JUMLAH = 5, RAYA = ['#ff5d4d', '#ffc928', '#2f9bff', '#27b36a', '#fff'];
const kamera = new Kamera($('#video')), sasaran = new Sasaran(), percik = new Percik(), tikus = new Map();
let g = null, tingkat = 1;
const layar = n => ['awal', 'main', 'akhir'].forEach(x => $('#' + x).hidden = x !== n);
let tInfo; const info = (t, ms) => { clearTimeout(tInfo); $('#info').hidden = !t; $('#info').textContent = t || ''; if (ms) tInfo = setTimeout(() => $('#info').hidden = true, ms); };

export function buatSoal(t) {
  const n = t === 1 ? acak(4, 10) : t === 2 ? acak(12, 30) : acak(31, 70);
  if (Math.random() < .5) { const a = t === 1 ? acak(1, n - 1) : acak(Math.ceil(n * .3), Math.floor(n * .7)); return {a, b: n - a, tanda: '+', n}; }
  const b = t === 1 ? acak(1, 8) : acak(3, t === 2 ? 15 : 28); return {a: n + b, b, tanda: '−', n};
}
function mulai(t) { tingkat = t; suara.siap(); layar('main'); $('#kotakPuluh').hidden = t === 1; g = {i: 0, bintang: 0, benda: [], muncul: 0}; $('#poin').textContent = 0; tampil(); }
function tampil() {
  let q; do q = buatSoal(tingkat); while (q.n === g.q?.n); Object.assign(g, {q, pul: 0, sat: 0, coba: 0, riwayat: [], jalan: true, benda: [], muncul: 0});
  info(''); $('#no').textContent = `${g.i + 1}/${JUMLAH}`; $('#soal').textContent = `${q.a} ${q.tanda} ${q.b} = ?`; baki();
  suara.main([`n${q.a}`, q.tanda === '+' ? 'tambah' : 'kurangi', `n${q.b}`, 'tangkap'], `${q.a} ${q.tanda === '+' ? 'ditambah' : 'dikurangi'} ${q.b}. Tangkap apel sebanyak jawabannya!`);
}
function baki() {
  $('#puluhan').innerHTML = '<i>10</i>'.repeat(g.pul); $('#satuan').innerHTML = Array.from({length: 10}, (_, i) => `<i>${i < g.sat ? '🍎' : ''}</i>`).join('');
}
async function tangkap(b) {
  if (tingkat === 1 && g.sat === 10) return info('Keranjang sudah penuh.', 1400);
  g.riwayat.push(b.nilai); percik.sebar(b.x, b.y, b.nilai === 10 ? ['#8a4fd8', '#fff'] : ['#ff5d4d', '#fff'], 12);
  if (b.nilai === 10) { g.pul++; suara.ikat(); } else { g.sat++; suara.tangkap(g.sat); }
  // Sepuluh satuan otomatis diikat menjadi satu puluhan.
  if (g.sat === 10 && tingkat > 1) { g.sat = 0; g.pul++; suara.ikat(); info('10 apel menjadi 1 puluhan!', 2200); suara.main(['ikat'], '10 apel menjadi 1 puluhan!', .2); }
  baki();
}
// Langit dikosongkan sebentar supaya apel baru tidak ikut tertangkap saat anak membetulkan jumlahnya.
const jeda = () => { g.benda = []; g.muncul = 3.5; };
$('#buang').onclick = () => {
  if (!g?.jalan || !g.riwayat.length) return; const v = g.riwayat.pop(), p = g.pul, n = g.pul * 10 + g.sat - v; jeda();
  if (tingkat === 1) g.sat = n; else { g.pul = Math.floor(n / 10); g.sat = n % 10; }
  if (v === 1 && g.pul < p) info('1 puluhan dibuka menjadi 10 satuan.', 1800); else info(v === 10 ? '10 apel dibuang.' : '1 apel dibuang.', 1200);
  suara.nada(420, 0, .15, {ke: 240}); baki();
};
$('#selesai').onclick = async () => {
  if (!g?.jalan) return; const ini = g, {q} = g, n = g.pul * 10 + g.sat; suara.lonceng();
  if (n !== q.n) {
    g.coba++; const t = !n ? 'Keranjangmu masih kosong. Ayo tangkap apel!' : n < q.n ? `Kamu punya ${n} apel. Masih kurang!` : `Kamu punya ${n} apel. Terlalu banyak, buang sedikit!`;
    if (n > q.n) jeda(); suara.salah(); info(t, 3600); suara.main([!n ? 'kosong' : n < q.n ? 'kurang' : 'lebih'], t, .5); return;
  }
  g.jalan = false; g.benda = []; const b = g.coba === 0 ? 3 : g.coba === 1 ? 2 : 1; g.bintang += b; $('#poin').textContent = g.bintang; $('#soal').textContent = `${q.a} ${q.tanda} ${q.b} = ${q.n}`;
  suara.benar(); percik.sebar(innerWidth / 2, innerHeight * .4, RAYA, 60); info(`Tepat! Ada ${q.n} apel. ${'⭐'.repeat(b)}`); suara.main(['tepat'], `Tepat! Ada ${q.n} apel.`, .4);
  await tunggu(3400); if (g !== ini) return; if (++g.i < JUMLAH) return tampil();
  layar('akhir'); info(''); const s = g.bintang >= 13 ? 3 : g.bintang >= 9 ? 2 : 1; $('#hasil').textContent = ['Bagus, ayo coba lagi!', 'Hebat!', 'Luar biasa!'][s - 1]; $('#bintang').textContent = '⭐'.repeat(s);
  $('#rinci').textContent = `Kamu mengumpulkan ${g.bintang} dari ${JUMLAH * 3} bintang.`; suara.menang(); suara.main([['lagi', 'hebat', 'luar'][s - 1]], $('#hasil').textContent, 1); g = null;
};
function gambarBenda(c, b) {
  c.save(); c.translate(b.x, b.y); c.rotate(Math.sin(b.y / 90 + b.p) * .22); c.textAlign = 'center'; c.textBaseline = 'middle';
  if (b.nilai === 10) { c.fillStyle = '#8a4fd8'; c.beginPath(); c.roundRect(-b.r * .85, -b.r * .75, b.r * 1.7, b.r * 1.75, [b.r * .3, b.r * .3, b.r * .75, b.r * .75]); c.fill(); c.fillStyle = '#ffc928'; c.fillRect(-b.r * .85, -b.r * .55, b.r * 1.7, b.r * .22); c.fillStyle = '#fff'; c.font = `800 ${b.r * .95}px Grandstander,sans-serif`; c.fillText('10', 0, b.r * .28); }
  else { c.font = `${b.r * 1.75}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.fillText('🍎', 0, 0); }
  c.restore();
}
putarKanvas($('#kanvas'), (c, dt) => {
  const tangan = new Map([...kamera.tangan, ...tikus]);
  if (g?.jalan) {
    const W = innerWidth, H = innerHeight, r = Math.max(30, Math.min(56, W * .036));
    if ((g.muncul -= dt) <= 0 && g.benda.length < 7) {
      g.muncul = .75 + Math.random() * .45; const x = W * (.08 + Math.random() * .62);
      if (g.benda.every(b => b.y > 170 || Math.abs(b.x - x) > r * 3)) g.benda.push({x, y: 60, r, p: Math.random() * 6, v: H * (.17 + .02 * tingkat), nilai: tingkat > 1 && Math.random() < (tingkat === 3 ? .5 : .35) ? 10 : 1});
    }
    for (const b of g.benda) {
      b.y += b.v * dt; gambarBenda(c, b);
      for (const h of tangan.values()) if (b.y > 110 && !b.kena && h.x < W * .77 && Math.hypot(h.x - b.x, h.y - b.y) < b.r + Math.min(64, Math.max(34, h.r * .5))) { b.kena = true; tangkap(b); }
    }
    g.benda = g.benda.filter(b => !b.kena && b.y < H + 80);
  }
  if (kamera.hidup) sasaran.periksa(kamera.tangan);
  gambarTangan(c, g?.jalan ? tangan : kamera.tangan, '🧺'); percik.gambar(c, dt);
});
const gerak = e => { if (e.pointerType === 'mouse' && kamera.hidup) return; tikus.set('m', {x: e.clientX, y: e.clientY, r: 80, v: 0}); };
addEventListener('pointermove', gerak); addEventListener('pointerdown', gerak); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') tikus.clear(); }); document.documentElement.addEventListener('pointerleave', () => tikus.clear());
pasangKamera(kamera, $('#kam'), $('#pesan')); pasangBisu($('#bisu'));
document.querySelectorAll('[data-tingkat]').forEach(b => b.onclick = () => mulai(+b.dataset.tingkat));
$('#lagi').onclick = () => mulai(tingkat); $('#ganti').onclick = () => layar('awal');
window.game = {kamera, sasaran, get g() { return g; }, buatSoal};
