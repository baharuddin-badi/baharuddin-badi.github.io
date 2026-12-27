import {kocok} from './mesin.js';
// [pertanyaan, jawaban benar, pengecoh, pengecoh, pengetahuan singkat]. Rekaman: suara/<kode><nomor>q.mp3 dan ...k.mp3
const SD = [
  ['Planet mana yang kita tinggali?', '🌍 Bumi', '🪐 Saturnus', '🔴 Mars', 'Bumi punya air dan udara untuk makhluk hidup.'],
  ['Benda langit mana yang menerangi siang hari?', '☀️ Matahari', '🌙 Bulan', '☄️ Komet', 'Matahari adalah bintang yang paling dekat dengan Bumi.'],
  ['Gaya apa yang membuat benda jatuh?', '🍎 Gravitasi', '🧲 Magnet', '🧽 Gesekan', 'Gravitasi Bumi menarik semua benda ke bawah.'],
  ['Benda mana yang ditarik magnet?', '🔩 Paku besi', '🪵 Kayu', '📄 Kertas', 'Magnet menarik besi, tetapi tidak menarik kayu.'],
  ['Organ mana yang memompa darah?', '🫀 Jantung', '🫁 Paru-paru', '🧠 Otak', 'Jantungmu berdetak sekitar seratus ribu kali sehari.'],
  ['Kita bernapas dengan apa?', '🫁 Paru-paru', '🦴 Tulang', '👂 Telinga', 'Paru-paru mengambil oksigen dari udara.'],
  ['Air yang mendidih berubah menjadi apa?', '♨️ Uap air', '🧊 Es', '🪨 Batu', 'Uap air yang mendingin akan menjadi tetes air lagi.'],
  ['Apa yang dibutuhkan daun untuk membuat makanan?', '☀️ Cahaya', '🧂 Garam', '🧼 Sabun', 'Daun membuat makanan lewat fotosintesis.'],
  ['Alat apa yang mengubah angin menjadi listrik?', '🌬️ Kincir angin', '💡 Lampu', '🔦 Senter', 'Kincir angin memutar generator yang menghasilkan listrik.'],
  ['Planet mana yang cincinnya paling besar?', '🪐 Saturnus', '🌍 Bumi', '🔴 Mars', 'Cincin Saturnus tersusun dari es dan batu.'],
  ['Pelangi muncul saat ada matahari dan apa?', '🌧️ Hujan', '🌋 Lava', '🏜️ Pasir', 'Tetes hujan menguraikan cahaya menjadi banyak warna.'],
  ['Organ mana yang dipakai untuk berpikir?', '🧠 Otak', '🫀 Jantung', '🦷 Gigi', 'Otak mengirim perintah ke tubuh lewat saraf.'],
];
const BIO = [
  ['Apa pasangan adenin pada DNA?', 'Timin', 'Guanin', 'Sitosin', 'Adenin dan timin dihubungkan oleh dua ikatan hidrogen.'],
  ['Di mana translasi berlangsung?', 'Ribosom', 'Lisosom', 'Badan Golgi', 'Ribosom membaca mRNA tiga basa sekaligus.'],
  ['Enzim apa yang membuat mRNA dari DNA?', 'RNA polimerase', 'DNA ligase', 'Helikase', 'RNA polimerase dapat memulai tanpa primer.'],
  ['Apa hasil akhir glikolisis aerob?', 'Piruvat', 'Sitrat', 'Glikogen', 'Satu glukosa menghasilkan dua piruvat.'],
  ['Di mana siklus Krebs berlangsung pada sel manusia?', 'Mitokondria', 'Sitosol', 'Inti sel', 'Siklus Krebs menghasilkan NADH untuk rantai respirasi.'],
  ['Apa pengaruh enzim pada energi aktivasi?', 'Menurunkan', 'Menaikkan', 'Tidak ada', 'Enzim mempercepat reaksi tanpa mengubah kesetimbangannya.'],
  ['Apa akibat inhibitor kompetitif?', 'Km naik', 'Km turun', 'Vmax turun', 'Vmax tetap, karena substrat berlebih dapat mengalahkan inhibitor.'],
  ['Ikatan apa yang menghubungkan asam amino?', 'Peptida', 'Glikosidik', 'Fosfodiester', 'Setiap ikatan peptida yang terbentuk melepaskan satu molekul air.'],
  ['Kodon mana yang memulai translasi?', 'AUG', 'UAA', 'UGA', 'Kodon AUG menyandi metionin.'],
  ['Logam apa yang ada di pusat hem?', 'Besi', 'Magnesium', 'Seng', 'Besi pada hem mengikat oksigen secara reversibel.'],
  ['Hormon apa yang menurunkan gula darah?', 'Insulin', 'Glukagon', 'Adrenalin', 'Insulin membantu glukosa masuk ke sel otot dan lemak.'],
  ['Molekul apa yang menjadi pembawa energi utama sel?', 'ATP', 'DNA', 'Kolesterol', 'ATP melepaskan energi saat dihidrolisis menjadi ADP.'],
];
export const PAKET = {sd: SD, bio: BIO};
// Letak jawaban benar diratakan supaya tidak selalu di jalur yang sama.
export function ambilSoal(paket, n) {
  const letak = kocok(Array.from({length: n}, (_, i) => i % 3));
  return kocok(PAKET[paket].map((s, i) => ({s, i}))).slice(0, n).map(({s, i}, k) => {
    const pilihan = kocok([s[2], s[3]]); pilihan.splice(letak[k], 0, s[1]);
    return {soal: s[0], pilihan, benar: letak[k], fakta: s[4], q: `${paket}${i}q`, k: `${paket}${i}k`};
  });
}
