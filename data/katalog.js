/* =========================================================
   KATALOG — Baharuddin Science Hub
   Tambah produk baru: salin satu blok { ... }, ubah isinya,
   lalu taruh gambarnya lewat siapkan_aset.py (jangan unggah file asli).
   jenis: "buku" | "komik" | "video" | "kursus"
   unggulan: true  -> ikut tampil di slideshow atas
   ========================================================= */
window.SITUS = {
  nama: "Baharuddin Science Hub",
  inisial: "BS",
  tagline: "Membuat sains mudah dipahami.",
  // Isi kontak di sini. Kosongkan bila belum mau ditampilkan.
  email: "",          // contoh: "nama@domain.ac.id"
  whatsapp: "",       // contoh: "6281234567890" (tanpa + dan spasi)
  instagram: "",      // contoh: "https://instagram.com/akun"
  youtube: "",
  linkedin: "",
  profil: "https://baharuddin-badi.github.io/profil/"
};

window.KATALOG = [
  {
    id: "buku-statistik",
    jenis: "buku",
    judul: "Statistik Dasar: Konsep, Perhitungan dan Penerapan",
    sub: "Dengan Studi Kasus dari Bulan Ramadan",
    penulis: "Baharuddin",
    tahun: "2026",
    format: "PDF · 36 hlm",
    seri: "Seri Statistika Jilid 1",
    ringkas: "Buku ajar statistik untuk mahasiswa tahun pertama: populasi dan sampel, jenis data, distribusi frekuensi, histogram, sampai ukuran pemusatan — semuanya lewat kisah keluarga di bulan Ramadan.",
    sampul: "assets/sampul/buku-statistik.jpg",
    latar: "assets/latar/buku-statistik.jpg",
    pratinjau: ["assets/pratinjau/buku-statistik-1.jpg", "assets/pratinjau/buku-statistik-2.jpg", "assets/pratinjau/buku-statistik-3.jpg"],
    unggulan: true,
    slide: { tag: "Buku Baru · 2026", judul: "Statistik Dasar, <em>dijelaskan</em> dengan jernih.", teks: "Buku ajar untuk mahasiswa kesehatan — dari data dan sampel sampai ukuran pemusatan, lengkap dengan latihan." }
  },
  {
    id: "komik-1", jenis: "komik", rasio: "3/4",
    judul: "Statistik Dasar", seri: "Seri Komik Ramadan 1",
    penulis: "Baharuddin", tahun: "2026", format: "Flipbook · 30 hlm + kuis 12 soal",
    ringkas: "Belajar statistik dasar bersama Ais, Raka, Bu Salma, dan Kakek Yusuf — dari lapak takjil sampai toples kue Lebaran: populasi & sampel, jenis data, rerata, median, penyebaran, boxplot, skor z, peluang, dan korelasi.",
    sampul: "assets/sampul/komik-1.jpg", latar: "assets/latar/komik.jpg",
    pratinjau: ["assets/pratinjau/komik-1-1.jpg", "assets/pratinjau/komik-1-2.jpg", "assets/pratinjau/komik-1-3.jpg"],
    unggulan: true,
    slide: { tag: "Komik Edukasi · 4 Seri", judul: "Belajar statistik lewat <em>komik</em> Ramadan.", teks: "Cerita bergambar yang membuat sampel, rerata, dan uji hipotesis terasa dekat dengan keseharian." }
  },
  {
    id: "komik-2", jenis: "komik",
    judul: "Statistik Inferensia", seri: "Seri Komik Ramadan 2",
    penulis: "Baharuddin", tahun: "2026", format: "Flipbook · 30 hlm + kuis 12 soal",
    ringkas: "Distribusi sampling, galat baku, selang kepercayaan, nilai p, galat tipe I & II, uji t, uji khi-kuadrat, dan regresi — dari dapur takjil.",
    sampul: "assets/sampul/komik-2.jpg",
    pratinjau: ["assets/pratinjau/komik-2-1.jpg", "assets/pratinjau/komik-2-2.jpg", "assets/pratinjau/komik-2-3.jpg"]
  },
  {
    id: "komik-3", jenis: "komik",
    judul: "Statistik Non-Parametrik", seri: "Seri Komik Ramadan 3",
    penulis: "Baharuddin", tahun: "2026", format: "Flipbook · 30 hlm + kuis 12 soal",
    ringkas: "Data ordinal & peringkat, uji tanda, Wilcoxon, Mann–Whitney, Kruskal–Wallis, Friedman, Fisher, McNemar, Spearman, uji runs, dan cara memilih uji.",
    sampul: "assets/sampul/komik-3.jpg",
    pratinjau: ["assets/pratinjau/komik-3-1.jpg", "assets/pratinjau/komik-3-2.jpg", "assets/pratinjau/komik-3-3.jpg"]
  },
  {
    id: "komik-4", jenis: "komik",
    judul: "Statistik Regresi & ANOVA", seri: "Seri Komik Ramadan 4",
    penulis: "Baharuddin", tahun: "2026", format: "Flipbook · 30 hlm + kuis 12 soal",
    ringkas: "Diagram pencar & korelasi, garis kuadrat terkecil, R², sisaan, uji kemiringan, regresi berganda, ANOVA, uji Tukey, dan interaksi — dari lapak takjil dan TPA.",
    sampul: "assets/sampul/komik-4.jpg",
    pratinjau: ["assets/pratinjau/komik-4-1.jpg", "assets/pratinjau/komik-4-2.jpg", "assets/pratinjau/komik-4-3.jpg"]
  },
  {
    id: "video-nilai-p", jenis: "video",
    judul: "Nilai p: Kapan H₀ Ditolak?", seri: "Statistik Ringkas · Definisi #20",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Arti nilai p dan cara membacanya dalam satu menit.",
    sampul: "assets/sampul/video-nilai-p.jpg", latar: "assets/latar/video.jpg",
    tautan: "",   // isi tautan YouTube (boleh "tidak publik")
    unggulan: true,
    slide: { tag: "Video Pembelajaran", judul: "Satu konsep, <em>satu menit</em>.", teks: "Seri video singkat biostatistik dan biokimia — nilai p, interval kepercayaan, simpangan baku, dan lainnya." }
  },
  {
    id: "video-ik", jenis: "video",
    judul: "Interval Kepercayaan 95%", seri: "Statistik Ringkas · Definisi #18",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Cara membaca interval kepercayaan dengan benar.",
    sampul: "assets/sampul/video-ik.jpg", tautan: ""
  },
  {
    id: "video-simpangan-baku", jenis: "video",
    judul: "Simpangan Baku", seri: "Statistik Ringkas · Definisi #10",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Seberapa jauh data menyebar dari reratanya.",
    sampul: "assets/sampul/video-simpangan-baku.jpg", tautan: ""
  },
  {
    id: "video-modus", jenis: "video",
    judul: "Modus", seri: "Statistik Ringkas · Definisi #07",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Nilai yang paling sering muncul, dan kapan ia berguna.",
    sampul: "assets/sampul/video-modus.jpg", tautan: ""
  },
  {
    id: "video-data", jenis: "video",
    judul: "Apa Itu Data?", seri: "Statistik Ringkas · Definisi #01",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Titik awal statistik: memahami apa yang disebut data.",
    sampul: "assets/sampul/video-data.jpg", tautan: ""
  },
  {
    id: "video-omega3", jenis: "video",
    judul: "Apa Itu Omega-3?", seri: "Biokimia Populer",
    penulis: "Baharuddin", tahun: "2026", format: "Video · ±1 mnt",
    ringkas: "Mengenal asam lemak omega-3 dan perannya bagi tubuh.",
    sampul: "assets/sampul/video-omega3.jpg", tautan: ""
  }
];
