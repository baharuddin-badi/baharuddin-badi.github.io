import {acak, kocok} from './mesin.js';
// [soal, jawaban benar, salah, salah, penjelasan singkat]
const HEWAN = [
  ['Hewan apa yang lehernya paling panjang?', '🦒 Jerapah', '🐘 Gajah', '🐎 Kuda', 'Leher panjang membantu jerapah makan daun yang tinggi.'],
  ['Hewan apa yang punya belalai?', '🐘 Gajah', '🦁 Singa', '🐒 Monyet', 'Gajah memakai belalai untuk minum dan mengambil makanan.'],
  ['Hewan apa yang memberi kita susu?', '🐄 Sapi', '🐔 Ayam', '🐟 Ikan', 'Susu sapi bisa dibuat menjadi keju.'],
  ['Ikan bernapas dengan apa?', 'Insang', 'Paru-paru', 'Hidung', 'Insang mengambil oksigen dari air.'],
  ['Hewan apa yang bisa terbang?', '🦅 Elang', '🐧 Pinguin', '🐢 Kura-kura', 'Pinguin punya sayap, tetapi dipakai untuk berenang.'],
  ['Berapa jumlah kaki laba-laba?', '8', '6', '4', 'Laba-laba berkaki delapan, serangga berkaki enam.'],
  ['Berapa jumlah kaki ayam?', '2', '4', '6', 'Semua burung berkaki dua.'],
  ['Ulat akan berubah menjadi apa?', '🦋 Kupu-kupu', '🐝 Lebah', '🐜 Semut', 'Ulat menjadi kepompong dulu, lalu kupu-kupu.'],
  ['Berudu akan tumbuh menjadi apa?', '🐸 Katak', '🐟 Ikan', '🐍 Ular', 'Berudu hidup di air dan bernapas dengan insang.'],
  ['Hewan mana yang bertelur?', '🐔 Ayam', '🐈 Kucing', '🐇 Kelinci', 'Anak ayam menetas dari telur.'],
  ['Hewan mana yang melahirkan anak?', '🐈 Kucing', '🦆 Bebek', '🐢 Kura-kura', 'Anak kucing minum susu induknya.'],
  ['Hewan mana yang makan daging?', '🦁 Singa', '🐄 Sapi', '🐐 Kambing', 'Hewan pemakan daging disebut karnivora.'],
  ['Hewan mana yang makan rumput?', '🐐 Kambing', '🐅 Harimau', '🦅 Elang', 'Hewan pemakan tumbuhan disebut herbivora.'],
  ['Lebah membuat apa?', '🍯 Madu', '🥛 Susu', '🧀 Keju', 'Lebah membuat madu dari nektar bunga.'],
  ['Hewan apa yang membawa cangkang di punggungnya?', '🐌 Siput', '🐍 Ular', '🐎 Kuda', 'Siput masuk ke cangkangnya saat takut.'],
  ['Hewan apa yang berbunyi kukuruyuk?', '🐓 Ayam jantan', '🐕 Anjing', '🐈 Kucing', 'Ayam jantan sering berkokok di pagi hari.'],
  ['Hewan mana yang paling besar?', '🐋 Paus biru', '🐘 Gajah', '🦛 Kuda nil', 'Paus biru adalah hewan terbesar di dunia.'],
  ['Komodo berasal dari negara mana?', 'Indonesia', 'Jepang', 'Mesir', 'Komodo hidup di Nusa Tenggara Timur.'],
  ['Hewan mana yang aktif di malam hari?', '🦉 Burung hantu', '🐓 Ayam', '🐐 Kambing', 'Mata besar membantu burung hantu melihat dalam gelap.'],
  ['Di mana paus hidup?', '🌊 Laut', '🌳 Hutan', '🏜️ Gurun', 'Paus hidup di laut, tetapi bernapas dengan paru-paru.'],
];
const UMUM = [
  ['Apa warna bendera Indonesia?', 'Merah putih', 'Merah biru', 'Hijau putih', 'Merah berarti berani, putih berarti suci.'],
  ['Ada berapa hari dalam seminggu?', '7', '5', '10', 'Dari Senin sampai Minggu.'],
  ['Hari apa setelah hari Senin?', 'Selasa', 'Rabu', 'Minggu', 'Senin, Selasa, Rabu.'],
  ['Ada berapa bulan dalam setahun?', '12', '10', '7', 'Dari Januari sampai Desember.'],
  ['Matahari terbit dari arah mana?', 'Timur', 'Barat', 'Utara', 'Matahari terbenam di barat.'],
  ['Kita mendengar memakai apa?', '👂 Telinga', '👃 Hidung', '👀 Mata', 'Telinga menangkap suara.'],
  ['Merah dicampur kuning menjadi warna apa?', '🟠 Jingga', '🟢 Hijau', '🟣 Ungu', 'Jingga sama dengan oranye.'],
  ['Biru dicampur kuning menjadi warna apa?', '🟢 Hijau', '🟠 Jingga', '🟣 Ungu', 'Coba campur dengan cat airmu.'],
  ['Segitiga punya berapa sisi?', '3', '4', '5', 'Segitiga juga punya tiga sudut.'],
  ['Roda sepeda berbentuk apa?', '⚪ Lingkaran', '🔺 Segitiga', '🟦 Persegi', 'Lingkaran mudah menggelinding.'],
  ['Apa yang dibutuhkan tumbuhan?', '☀️ Cahaya', '🍬 Permen', '🧸 Boneka', 'Tumbuhan juga butuh air dan udara.'],
  ['Bagian tumbuhan mana yang menyerap air?', 'Akar', 'Bunga', 'Buah', 'Akar menyerap air dari dalam tanah.'],
  ['Apa yang kita lakukan sebelum makan?', '🧼 Cuci tangan', '😴 Tidur', '🏃 Berlari', 'Sabun membersihkan kuman.'],
  ['Lampu lalu lintas merah artinya apa?', '✋ Berhenti', '🚗 Jalan', '🏁 Balapan', 'Lampu hijau artinya jalan.'],
  ['Di mana kita membuang sampah?', '🗑️ Tempat sampah', '🏞️ Sungai', '🛣️ Jalan', 'Sampah di sungai bisa membuat banjir.'],
  ['Kapan Hari Kemerdekaan Indonesia?', '17 Agustus', '21 April', '1 Januari', 'Indonesia merdeka tahun 1945.'],
  ['Air yang membeku menjadi apa?', '🧊 Es', '🔥 Api', '🪨 Batu', 'Es akan mencair kalau terkena panas.'],
  ['Kendaraan apa yang berjalan di atas rel?', '🚆 Kereta api', '🚌 Bus', '⛵ Perahu', 'Rel kereta terbuat dari baja.'],
  ['Lambang negara Indonesia adalah burung apa?', 'Garuda', 'Merpati', 'Merak', 'Garuda membawa tulisan Bhinneka Tunggal Ika.'],
  ['Siapa yang merawat orang sakit?', '🧑‍⚕️ Dokter', '🧑‍🍳 Koki', '🧑‍🌾 Petani', 'Dokter bekerja di klinik atau rumah sakit.'],
];
const n = x => `n${x}`;
function angka() {
  const buat = (soal, baca, b, jauh, ket, ucap) => { const s = new Set(); for (const d of kocok(jauh)) if (b + d >= 0 && b + d !== b) s.add(b + d); return {soal, baca, pilihan: [b, ...[...s].slice(0, 2)].map(String), ket, ucap}; };
  switch (acak(0, 5)) {
    case 0: { const a = acak(11, 60), b = acak(5, 38); return buat(`${a} + ${b} = ?`, `${a} ditambah ${b} sama dengan berapa?`, a + b, [1, -1, 10, -10, 2], `${a} + ${b} = ${a + b}`, [n(a), 'tambah', n(b), 'berapa']); }
    case 1: { const a = acak(25, 90), b = acak(4, 24); return buat(`${a} − ${b} = ?`, `${a} dikurangi ${b} sama dengan berapa?`, a - b, [1, -1, 10, -10, 2], `${a} − ${b} = ${a - b}`, [n(a), 'kurangi', n(b), 'berapa']); }
    case 2: { const a = acak(2, 5), b = acak(2, 10); return buat(`${a} × ${b} = ?`, `${a} kali ${b} sama dengan berapa?`, a * b, [a, -a, b, 1], `${a} × ${b} = ${a * b}`, [n(a), 'kali', n(b), 'berapa']); }
    case 3: { const l = [2, 5, 10][acak(0, 2)], a = l * acak(1, 5); return buat(`${a}, ${a + l}, ${a + 2 * l}, … ?`, `${a}, ${a + l}, ${a + 2 * l}. Berapa angka berikutnya?`, a + 3 * l, [1, -1, l, 2 * l], `Setiap langkah bertambah ${l}.`, [n(a), n(a + l), n(a + 2 * l), 'berikut']); }
    case 4: { const p = acak(2, 9), s = acak(1, 9); const o = kocok([p, p * 100, p + s].filter(x => x !== p * 10)).slice(0, 2); return {soal: `Berapa nilai angka puluhan pada ${p * 10 + s}?`, baca: `Berapa nilai angka puluhan pada ${p * 10 + s}?`, pilihan: [p * 10, ...o].map(String), ket: `${p * 10 + s} = ${p * 10} + ${s}`, ucap: ['puluhan', n(p * 10 + s)]}; }
    default: { const p = acak(2, 8), s = acak(p + 1, 9), b = s * 10 + p; return {soal: 'Mana bilangan yang paling besar?', baca: 'Mana bilangan yang paling besar?', pilihan: [b, p * 10 + s, p * 10 + p].map(String), ket: `Lihat puluhannya dulu: ${s} puluhan paling banyak.`, ucap: ['besar']}; }
  }
}
const ubah = (kode, i, s) => ({soal: s[0], baca: s[0], pilihan: s.slice(1, 4), ket: s[4], ucap: [`${kode}${i}q`], ucapKet: [`${kode}${i}k`], ucapJawab: [`${kode}${i}j`]});
const H = HEWAN.map((s, i) => ubah('h', i, s)), U = UMUM.map((s, i) => ubah('u', i, s));
const deret = m => { const a = [], ada = new Set(); while (a.length < m) { const q = angka(), k = q.soal + q.pilihan[0]; if (!ada.has(k)) { ada.add(k); a.push({...q, ucapKet: [], ucapJawab: ['jawab', n(q.pilihan[0])]}); } } return a; };
export function ambilSoal(tema, m) {
  if (tema === 'angka') return deret(m);
  if (tema !== 'campur') return kocok(tema === 'hewan' ? H : U).slice(0, m);
  return kocok([...kocok(H).slice(0, 4), ...kocok(U).slice(0, 3), ...deret(m - 7)]);
}
export {HEWAN, UMUM, angka};
