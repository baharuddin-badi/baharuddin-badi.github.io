import {Jelajah, MOLEKUL} from './jelajah.js';
import {Basa} from './basa.js';
import {Dogma} from './dogma.js';
import {Pelacak, TOTAL_MB} from './pelacak.js';

const $ = s => document.querySelector(s);
const info = $('#info'), pilihan = $('#pilihan'), petunjuk = $('#petunjuk'), label = $('#label'), pesanEl = $('#pesan');
const sentuh = matchMedia('(pointer: coarse)').matches;
const CARA = sentuh ? 'Geser untuk memutar, cubit layar untuk memperbesar, ketuk untuk melihat nama.' : 'Seret untuk memutar, gulir untuk memperbesar, arahkan kursor untuk melihat nama.';
let mode = 'jelajah', kameraHidup = false, tPesan;

export function pesan(t, ms = 5000) {
  pesanEl.textContent = t; pesanEl.hidden = false;
  clearTimeout(tPesan); tPesan = setTimeout(() => pesanEl.hidden = true, ms);
}
const jelajah = new Jelajah($('#tiga'), pesan);
const basa = new Basa($('#basa'), pesan, () => mode === 'basa' && gambarPanel());
const dogma = new Dogma($('#dogma'), pesan, () => mode === 'dogma' && gambarPanel());

const tombol = (teks, aktif, aksi) => {
  const b = document.createElement('button');
  b.textContent = teks; b.setAttribute('aria-pressed', aktif); b.onclick = aksi; return b;
};
const pisah = () => Object.assign(document.createElement('span'), {className: 'pisah'});

function gambarPanel() {
  pilihan.replaceChildren();
  if (mode === 'jelajah') {
    const m = MOLEKUL[jelajah.id];
    for (const [id, x] of Object.entries(MOLEKUL)) pilihan.append(tombol(x.nama, id === jelajah.id, () => pilihMolekul(id, 0)));
    pilihan.append(pisah());
    m.warna.forEach((w, i) => pilihan.append(tombol(w.nama, i === jelajah.warna, () => pilihMolekul(jelajah.id, i))));
    info.innerHTML = `<h2>${m.judul}</h2><p>${m.isi}</p><dl>${m.data.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
      <div class="kunci">${m.warna[jelajah.warna].kunci.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
      <p class="sumber">Struktur asli: PDB ${jelajah.id}</p>`;
    petunjuk.textContent = kameraHidup
      ? 'Cubit satu tangan lalu geser untuk memutar. Cubit dua tangan untuk memperbesar. Tunjuk untuk melihat nama.'
      : CARA;
  } else if (mode === 'dogma') {
    ['1. Transkripsi', '2. Translasi', '3. Protein'].forEach((n, i) => pilihan.append(tombol(n, i === dogma.tahap, () => dogma.ke_(i))));
    info.innerHTML = dogma.panel(); petunjuk.textContent = dogma.petunjuk(kameraHidup);
    info.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (b.dataset.aksi !== 'hemoglobin') return dogma.aksi(b.dataset.aksi);
      gantiMode('jelajah'); pilihMolekul('1A3N', 0);
    });
  } else {
    pilihan.append(tombol('Salin DNA', !basa.rna, () => basa.mulai(false)), tombol('Buat mRNA', basa.rna, () => basa.mulai(true)));
    info.innerHTML = basa.panel();
    info.querySelector('button')?.addEventListener('click', () => basa.aksi());
    petunjuk.textContent = kameraHidup ? 'Cubit sebuah basa, bawa ke tempat kosong, lalu lepaskan.' : 'Seret sebuah basa ke tempat kosong pada untai baru.';
  }
}
async function pilihMolekul(id, w) { const p = jelajah.muat(id, w); gambarPanel(); await p; }
function gantiMode(m) {
  mode = m; document.body.dataset.mode = m; label.hidden = true;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  gambarPanel(); if (m === 'jelajah') jelajah.ukur();
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => gantiMode(b.dataset.mode));

// Satu jalur penunjuk untuk tetikus, sentuhan, dan tangan.
const aktif = () => ({jelajah, basa, dogma})[mode];
const penunjuk = {
  turun(id, x, y) { aktif().turun(id, x, y); label.hidden = true; },
  gerak(id, x, y) { aktif().gerak(id, x, y); if (mode === 'jelajah') tunjuk(x, y); },
  naik(id) { jelajah.naik(id); basa.naik(id); dogma.naik(id); },
};
let awal = null;
function tunjuk(x, y) {
  const h = jelajah.kenali(x, y);
  label.hidden = !h; if (!h) return;
  label.innerHTML = `<b>${h.nama}</b>${h.rinci}`;
  label.style.left = Math.min(h.x, innerWidth - 230) + 'px'; label.style.top = h.y + 'px';
}
for (const el of [$('#tiga'), $('#basa'), $('#dogma')]) {
  el.addEventListener('pointerdown', e => { awal = {x: e.clientX, y: e.clientY}; el.setPointerCapture(e.pointerId); penunjuk.turun('m' + e.pointerId, e.clientX, e.clientY); });
  el.addEventListener('pointermove', e => penunjuk.gerak('m' + e.pointerId, e.clientX, e.clientY));
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => {
    penunjuk.naik('m' + e.pointerId);
    if (e.pointerType === 'touch' && n === 'pointerup' && mode === 'jelajah' && awal && Math.hypot(e.clientX - awal.x, e.clientY - awal.y) < 8) setTimeout(() => tunjuk(e.clientX, e.clientY));
  });
  el.addEventListener('pointerleave', () => label.hidden = true);
}
$('#tiga').addEventListener('wheel', e => { e.preventDefault(); jelajah.zoom(Math.exp(-e.deltaY * .0015)); }, {passive: false});

const pelacak = new Pelacak($('#video'), $('#tangan'), penunjuk);
const tk = $('#kamera'), dialog = $('#izin');
const LAMBAT = 'Mode ringan aktif supaya tetap lancar di perangkat ini.';
function modeRingan() { pelacak.ringan = true; jelajah.pakaiRingan(); }
pelacak.saatLambat = () => { modeRingan(); pesan(LAMBAT); };
if (new URLSearchParams(location.search).has('ringan') || Math.min(screen.width, screen.height) < 600 || (navigator.hardwareConcurrency || 8) <= 4) modeRingan();

// Peramban di dalam aplikasi pesan atau media sosial sering tidak bisa membuka kamera.
const dalamAplikasi = /Instagram|FBAN|FBAV|WhatsApp|Line\/|TikTok|musical_ly/i.test(navigator.userAgent);
$('#ukuran').textContent = TOTAL_MB;
let pernahIzin = false;
dialog.onclose = () => { if (dialog.returnValue === 'ya') { pernahIzin = true; nyalakan(); } };
tk.onclick = () => {
  if (kameraHidup || pernahIzin) return nyalakan();
  if (dalamAplikasi || !navigator.mediaDevices?.getUserMedia || !globalThis.DecompressionStream)
    return pesan('Peramban ini tidak bisa memakai kamera. Buka tautan ini di Chrome atau Safari versi terbaru. Tanpa kamera, semua fungsi tetap bisa dipakai dengan sentuhan atau tetikus.', 11000);
  dialog.returnValue = ''; dialog.showModal();
};
async function nyalakan() {
  if (kameraHidup) { pelacak.berhenti(); kameraHidup = false; label.hidden = true; }
  else {
    tk.disabled = true; tk.textContent = 'Menyiapkan…';
    try { await pelacak.mulai(p => tk.textContent = p < 1 ? `Mengunduh ${Math.round(p * 100)}%` : 'Menyiapkan…'); kameraHidup = true; pesan('Kamera aktif. Angkat tangan ke depan kamera, sekitar 40–70 cm dari layar.'); }
    catch (e) {
      console.error(e);
      pesan(e.name === 'NotAllowedError' ? 'Kamera belum diizinkan. Klik ikon di sebelah kiri alamat situs, izinkan kamera, lalu coba lagi.'
        : e.name === 'NotFoundError' ? 'Kamera tidak ditemukan. Mode tetikus tetap bisa dipakai.'
        : e.name === 'NotReadableError' ? 'Kamera sedang dipakai aplikasi lain, misalnya Zoom. Tutup dulu, lalu coba lagi.'
        : 'Pelacak tangan gagal dimuat. Periksa koneksi internet, lalu coba lagi.', 9000);
    }
    tk.disabled = false;
  }
  tk.textContent = kameraHidup ? 'Matikan kamera' : 'Nyalakan kamera';
  document.body.classList.toggle('hidup', kameraHidup); gambarPanel();
}
window.kmol = {pelacak, jelajah, basa, dogma};
pilihMolekul('1BNA', 0);
