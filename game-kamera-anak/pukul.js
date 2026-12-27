import {$, Kamera, Sasaran, Percik, suara, acak, kocok, tunggu, gambarTangan, putarKanvas, pasangKamera, pasangBisu} from './mesin.js';
import {ambilSoal} from './soal.js';
const JUMLAH = 10, WAKTU = 20, WARNA = ['m', 'k', 'b'], RAYA = ['#ff5d4d', '#ffc928', '#2f9bff', '#27b36a', '#fff'];
const kamera = new Kamera($('#video')), sasaran = new Sasaran(), percik = new Percik();
let g = null, tema = 'campur';
const layar = n => ['awal', 'main', 'akhir'].forEach(x => $('#' + x).hidden = x !== n);
const info = t => { $('#info').hidden = !t; $('#info').textContent = t || ''; };

async function mulai(t) {
  tema = t; suara.siap(); layar('main'); const ini = g = {soal: ambilSoal(t, JUMLAH), i: 0, poin: 0, benar: 0, sisa: 0, jalan: false};
  $('#poin').textContent = 0; $('#pads').replaceChildren(); $('#no').textContent = `1/${JUMLAH}`; $('#soal').textContent = 'Siap-siap!'; info('');
  const lama = await suara.main(['siap'], 'Siap-siap! Tiga, dua, satu!'); if (g !== ini) return; await tunggu(Math.max(0, lama - 2.34) * 1000); if (g !== ini) return;
  for (const n of ['3', '2', '1']) { info(n); await tunggu(800); if (g !== ini) return; }
  tampil();
}
function tampil() {
  const q = g.soal[g.i]; info(''); g.coba = 0; g.sisa = WAKTU; g.bunyi = 6;
  $('#no').textContent = `${g.i + 1}/${JUMLAH}`; $('#soal').textContent = q.soal;
  $('#pads').replaceChildren(...kocok(q.pilihan).map((p, i) => {
    const b = document.createElement('button'), m = p.match(/^(\p{Extended_Pictographic}\S*)\s(.+)/u);
    b.className = `pad kena ${WARNA[i]}`; b.dataset.cara = 'pukul'; b.disabled = true;
    if (m) { const s = document.createElement('span'); s.textContent = m[1]; b.append(s, m[2]); } else { b.textContent = p; if (/^\d+$/.test(p)) b.classList.add('angka'); }
    b.onclick = () => jawab(b, p); return b;
  }));
  suara.main(q.ucap, q.baca); for (const s of [...(q.ucapKet || []), ...(q.ucapJawab || [])]) suara.muat(s);
  const ini = g, i = g.i; // jeda sebentar supaya anak membaca dulu dan tidak memukul tanpa sengaja
  setTimeout(() => { if (g !== ini || g.i !== i) return; document.querySelectorAll('.pad').forEach(b => b.disabled = false); g.jalan = true; }, 1000);
}
async function jawab(b, p) {
  if (!g.jalan) return;
  const q = g.soal[g.i], k = b.getBoundingClientRect(); suara.pukul();
  if (p !== q.pilihan[0]) {
    g.coba++; b.classList.add('salah'); b.disabled = true; suara.salah();
    if (g.coba < 2) { info('Belum tepat. Coba yang lain!'); suara.main(['belum'], 'Belum tepat. Coba yang lain!', .35); return; }
    return tutup(false);
  }
  percik.sebar(k.left + k.width / 2, k.top + k.height / 2, RAYA, 44); suara.benar();
  g.benar += g.coba ? 0 : 1; g.poin += g.coba ? 5 : 10 + Math.floor(g.sisa / 4); $('#poin').textContent = g.poin; tutup(true);
}
async function tutup(benar) {
  const ini = g, q = g.soal[g.i]; g.jalan = false;
  document.querySelectorAll('.pad').forEach(b => { b.disabled = true; const n = q.pilihan[0].replace(/\s/g, '') === b.textContent.replace(/\s/g, ''); b.classList.toggle('benar', n); if (!n) b.classList.add('salah'); });
  const nama = q.pilihan[0].replace(/^\p{Extended_Pictographic}\S*\s/u, ''), t = benar ? `Benar! ${q.ket}` : `Jawabannya ${nama}. ${q.ket}`;
  info(t); const lama = await suara.main([...(benar ? [`puji${acak(1, 4)}`] : q.ucapJawab), ...q.ucapKet], t, benar ? .3 : .2); await tunggu(Math.max(2600, lama * 1000 + 700));
  if (g !== ini) return; if (++g.i < JUMLAH) return tampil();
  layar('akhir'); const b = g.benar >= 8 ? 3 : g.benar >= 5 ? 2 : 1;
  $('#hasil').textContent = ['Bagus, ayo coba lagi!', 'Hebat!', 'Luar biasa!'][b - 1]; $('#bintang').textContent = '⭐'.repeat(b); $('#rinci').textContent = `Poinmu ${g.poin}. Kamu menjawab ${g.benar} dari ${JUMLAH} soal pada pukulan pertama.`;
  suara.menang(); suara.main([['lagi', 'hebat', 'luar'][b - 1]], $('#hasil').textContent, 1); for (let i = 0; i < 4; i++) percik.sebar(innerWidth * (.2 + .2 * i), innerHeight * .3, RAYA, 26); g = null;
}
putarKanvas($('#kanvas'), (c, dt) => {
  if (g?.jalan) {
    g.sisa -= dt; $('#waktu').style.transform = `scaleX(${Math.max(0, g.sisa / WAKTU)})`;
    if (g.sisa < g.bunyi && g.bunyi > 0) { g.bunyi--; suara.detik(); }
    if (g.sisa <= 0) tutup(false);
  } else $('#waktu').style.transform = 'scaleX(1)';
  if (kamera.hidup) sasaran.periksa(kamera.tangan);
  gambarTangan(c, kamera.tangan, '🥊', true); percik.gambar(c, dt);
});
pasangKamera(kamera, $('#kam'), $('#pesan')); pasangBisu($('#bisu'));
document.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => mulai(b.dataset.tema));
$('#lagi').onclick = () => mulai(tema); $('#ganti').onclick = () => layar('awal');
window.game = {kamera, sasaran, get g() { return g; }};
