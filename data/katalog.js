/* =========================================================
   KATALOG — Baharuddin Science Hub
   Tambah produk baru: salin satu blok { ... }, ubah isinya,
   lalu taruh gambarnya lewat siapkan_aset.py (jangan unggah file asli).
   jenis: "buku" | "komik" | "video" | "kursus" | "aplikasi"
   aplikasi: isi tautan (alamat aplikasi/repositori) dan tombol (teks tombolnya)
   video: isi yt (ID YouTube), durasi, bab [[waktu, judul]], kursus (id kursusnya)
   kursus: isi playlist (ID playlist YouTube) dan episode [id video berurutan]
   unggulan: true  -> ikut tampil di slideshow atas
   ========================================================= */
window.SITUS = {
  nama: "Baharuddin Science Hub",
  inisial: "BS",
  tagline: "Membuat sains mudah dipahami.",
  // Isi kontak di sini. Kosongkan bila belum mau ditampilkan.
  email: "baharuddin@staff.ubaya.ac.id",          // contoh: "nama@domain.ac.id"
  whatsapp: "",       // contoh: "6281234567890" (tanpa + dan spasi)
  instagram: "",      // contoh: "https://instagram.com/akun"
  youtube: "https://www.youtube.com/@baharuddinbadi",
  linkedin: "",
  tanya: true,        // true = panel Bertanya tampil (aturan Firestore harus sudah dipasang)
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
    format: "PDF · 37 hlm",
    seri: "Seri Statistika Jilid 1",
    ringkas: "Buku ajar statistik untuk mahasiswa tahun pertama dalam 12 bab: populasi dan sampel, jenis data, distribusi frekuensi, histogram, rata-rata, median dan modus, pencilan, ukuran penyebaran, diagram kotak, distribusi normal dan skor z, peluang dasar, hingga korelasi — semuanya lewat kisah keluarga di bulan Ramadan.",
    sampul: "assets/sampul/buku-statistik.jpg",
    latar: "assets/latar/buku-statistik.jpg",
    unggulan: true,
    slide: { tag: "Buku Baru · 2026", judul: "Statistik Dasar, <em>dijelaskan</em> dengan jernih.", teks: "Buku ajar 12 bab untuk mahasiswa kesehatan — dari data dan sampel sampai distribusi normal dan korelasi, lengkap dengan latihan." }
  },
  {
    id: "buku-inferensia",
    jenis: "buku",
    judul: "Statistik Inferensia: Taksiran, Pengujian dan Penerapan",
    sub: "Dengan Studi Kasus dari Bulan Ramadan",
    penulis: "Baharuddin",
    tahun: "2026",
    format: "PDF · 35 hlm",
    seri: "Seri Statistika Jilid 2",
    ringkas: "Lanjutan Jilid 1 dalam 12 bab: distribusi sampling, teorema limit pusat, galat baku, selang kepercayaan untuk rata-rata dan proporsi, uji hipotesis dan nilai p, galat tipe I dan II, uji t satu sampel, dua sampel dan berpasangan, uji khi-kuadrat, hingga regresi linear — dengan tokoh dan data yang sama seperti komik Edisi 2, lengkap dengan kunci jawaban dan tabel nilai kritis.",
    sampul: "assets/sampul/buku-inferensia.jpg",
    latar: "assets/latar/buku-inferensia.jpg",
    unggulan: true,
    slide: { tag: "Buku Baru · Jilid 2", judul: "Statistik Inferensia: dari <em>sampel</em> ke populasi.", teks: "Selang kepercayaan, uji hipotesis, uji t, khi-kuadrat, dan regresi — 12 bab dengan kisah Ramadan, latihan, dan kunci jawaban." }
  },
  {
    id: "buku-nonparametrik",
    jenis: "buku",
    judul: "Statistik Non-Parametrik: Peringkat, Pengujian dan Penerapan",
    sub: "Dengan Studi Kasus dari Bulan Ramadan",
    penulis: "Baharuddin",
    tahun: "2026",
    format: "PDF · 35 hlm",
    seri: "Seri Statistika Jilid 3",
    ringkas: "Lanjutan Jilid 2 dalam 12 bab: data ordinal dan peringkat, uji tanda, Wilcoxon, Mann–Whitney, Kruskal–Wallis, Friedman, khi-kuadrat kecocokan, uji eksak Fisher, McNemar, korelasi Spearman, uji runs, hingga peta memilih uji — dengan tokoh dan data yang sama seperti komik Edisi 3, lengkap dengan kunci jawaban dan tabel nilai kritis eksak.",
    sampul: "assets/sampul/buku-nonparametrik.jpg",
    latar: "assets/latar/buku-nonparametrik.jpg",
    unggulan: true,
    slide: { tag: "Buku Baru · Jilid 3", judul: "Statistik Non-Parametrik: saat data <em>tak mau diatur</em>.", teks: "Peringkat, Wilcoxon, Mann–Whitney, Kruskal–Wallis, Fisher, Spearman — 12 bab dengan kisah Ramadan, latihan, dan kunci jawaban." }
  },
  {
    id: "komik-1", jenis: "komik", edisi: 1,
    judul: "Statistik Dasar", sub: "Dari lapak takjil sampai toples kue Lebaran", seri: "Seri Komik Ramadan · Edisi 1",
    penulis: "Baharuddin", tahun: "2026", format: "Komik · 30 hlm",
    ringkas: "Belajar statistik dasar bersama Ais, Raka, Bu Salma, dan Kakek Yusuf — dari lapak takjil sampai toples kue Lebaran: populasi & sampel, jenis data, rerata, median, penyebaran, boxplot, skor z, peluang, dan korelasi.",
    sampul: "assets/sampul/komik-1.jpg", latar: "assets/latar/komik.jpg",
    unggulan: true,
    slide: { tag: "Komik Edukasi · 4 Seri", judul: "Belajar statistik lewat <em>komik</em> Ramadan.", teks: "Cerita bergambar yang membuat sampel, rerata, dan uji hipotesis terasa dekat dengan keseharian." }
  },
  {
    id: "komik-2", jenis: "komik", edisi: 2,
    judul: "Statistik Inferensia", sub: "Menaksir sepanci kolak dari satu sendok", seri: "Seri Komik Ramadan · Edisi 2",
    penulis: "Baharuddin", tahun: "2026", format: "Komik · 30 hlm",
    ringkas: "Distribusi sampling, galat baku, selang kepercayaan, nilai p, galat tipe I & II, uji t, uji khi-kuadrat, dan regresi — dari dapur takjil.",
    sampul: "assets/sampul/komik-2.jpg",
  },
  {
    id: "komik-3", jenis: "komik", edisi: 3,
    judul: "Statistik Non-Parametrik", sub: "Saat data tak mau diatur", seri: "Seri Komik Ramadan · Edisi 3",
    penulis: "Baharuddin", tahun: "2026", format: "Komik · 30 hlm",
    ringkas: "Data ordinal & peringkat, uji tanda, Wilcoxon, Mann–Whitney, Kruskal–Wallis, Friedman, Fisher, McNemar, Spearman, uji runs, dan cara memilih uji.",
    sampul: "assets/sampul/komik-3.jpg",
  },
  {
    id: "komik-4", jenis: "komik", edisi: 4,
    judul: "Statistik Regresi & ANOVA", sub: "Meramal dan membandingkan", seri: "Seri Komik Ramadan · Edisi 4",
    penulis: "Baharuddin", tahun: "2026", format: "Komik · 30 hlm",
    ringkas: "Diagram pencar & korelasi, garis kuadrat terkecil, R², sisaan, uji kemiringan, regresi berganda, ANOVA, uji Tukey, dan interaksi — dari lapak takjil dan TPA.",
    sampul: "assets/sampul/komik-4.jpg",
  },
  {
    id: "kursus-biostat-e", jenis: "kursus", rasio: "16/9",
    judul: "Dasar Uji Hipotesis", seri: "Biostatistik Kesehatan · Bagian E",
    penulis: "Baharuddin", tahun: "2026", format: "Kursus video · 6 episode · ±7 mnt",
    ringkas: "Logika di balik nilai p, kesalahan, dan daya uji. Enam video singkat dengan contoh angka klinis sederhana dan banyak ilustrasi, tanpa rumus yang menakutkan — untuk mahasiswa kedokteran, kesehatan, dan peneliti pemula.",
    sampul: "assets/sampul/kursus-biostat-e.jpg", latar: "assets/latar/video.jpg",
    playlist: "PLZSn0H2rP5tE",
    episode: ["video-e01", "video-e02", "video-e03", "video-e04", "video-e05", "video-e06"],
    unggulan: true,
    slide: { tag: "Kursus Video · 6 Episode", judul: "Uji hipotesis, <em>tanpa takut</em> rumus.", teks: "Nilai p, kesalahan tipe I & II, dan daya uji — dijelaskan dalam video singkat dengan contoh klinis." }
  },
  {
    id: "video-e01", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Logika H₀ dan H₁", seri: "Biostatistik Bagian E · E01",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:14", durasi: "1:14",
    ringkas: "Hipotesis nol, hipotesis alternatif, dan cara memutuskan — dengan analogi sidang pengadilan.",
    sampul: "assets/sampul/video-e01.jpg", yt: "ZFnifuTh2XY",
    bab: [["0:00", "Pembuka: obat baru, 100 pasien"], ["0:11", "Hipotesis nol (H0)"], ["0:23", "Hipotesis alternatif (H1)"], ["0:32", "Analogi sidang pengadilan"], ["0:42", "Data jarang muncul: tolak H0"], ["0:50", "Gagal menolak H0"], ["0:59", "Ringkasan"], ["1:09", "Penutup"]]
  },
  {
    id: "video-e02", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Apa Itu Nilai p?", seri: "Biostatistik Bagian E · E02",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:07", durasi: "1:07",
    ringkas: "Arti sebenarnya nilai p, batas 0,05, dan salah tafsir yang paling sering terjadi.",
    sampul: "assets/sampul/video-e02.jpg", yt: "hSnUFB7gDfw",
    bab: [["0:00", "Pembuka: p = 0,03"], ["0:08", "Definisi nilai p"], ["0:16", "3 dari 100 penelitian"], ["0:26", "Batas 0,05"], ["0:36", "p = 0,3: H0 tidak ditolak"], ["0:46", "Salah tafsir nilai p"], ["0:53", "Ringkasan"], ["1:02", "Penutup"]]
  },
  {
    id: "video-e03", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Kesalahan Tipe I dan Tipe II", seri: "Biostatistik Bagian E · E03",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:11", durasi: "1:11",
    ringkas: "Alfa dan beta: alarm palsu vs alarm yang tak berbunyi, serta konsekuensi klinisnya.",
    sampul: "assets/sampul/video-e03.jpg", yt: "i_1yh37dWJU",
    bab: [["0:00", "Pembuka: dua jenis kesalahan"], ["0:07", "Tipe I (alfa)"], ["0:17", "Contoh tipe I"], ["0:25", "Tipe II (beta)"], ["0:34", "Contoh tipe II"], ["0:43", "Alfa dan beta saling tarik"], ["0:57", "Alarm palsu vs alarm tak berbunyi"], ["1:06", "Penutup"]]
  },
  {
    id: "video-e04", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Power (Daya Uji)", seri: "Biostatistik Bagian E · E04",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:07", durasi: "1:07",
    ringkas: "Peluang menemukan efek yang memang ada: power = 1 − β dan empat faktor penentunya.",
    sampul: "assets/sampul/video-e04.jpg", yt: "ruPACBLf0Wo",
    bab: [["0:00", "Pembuka: sampel cukup?"], ["0:10", "Definisi power"], ["0:19", "Power = 1 - beta"], ["0:28", "Empat faktor"], ["0:35", "Efek faktor-faktor"], ["0:43", "Power rendah"], ["0:54", "Hitung sampel sebelum penelitian"], ["1:03", "Penutup"]]
  },
  {
    id: "video-e05", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Satu Sisi vs Dua Sisi", seri: "Biostatistik Bagian E · E05",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:09", durasi: "1:09",
    ringkas: "Kapan memilih uji satu sisi atau dua sisi, nilai kritis 1,96 vs 1,645, dan risikonya.",
    sampul: "assets/sampul/video-e05.jpg", yt: "8N1ydzXWw9g",
    bab: [["0:00", "Pembuka: satu atau dua arah"], ["0:09", "Uji dua sisi"], ["0:19", "Nilai kritis 1,96"], ["0:27", "Uji satu sisi (1,645)"], ["0:38", "Risiko penyalahgunaan"], ["0:45", "Aturan memilih"], ["0:55", "Nilai p satu sisi = setengah"], ["1:04", "Penutup"]]
  },
  {
    id: "video-e06", jenis: "video", rasio: "16/9", kursus: "kursus-biostat-e",
    judul: "Signifikan Statistik vs Bermakna Klinis", seri: "Biostatistik Bagian E · E06",
    penulis: "Baharuddin", tahun: "2026", format: "Video · 1:06", durasi: "1:06",
    ringkas: "p kecil belum tentu penting: membedakan signifikan statistik dan bermakna klinis.",
    sampul: "assets/sampul/video-e06.jpg", yt: "OtS62PJ_RRA",
    bab: [["0:00", "Pembuka: 2 mmHg, p < 0,001"], ["0:10", "Signifikan = bukti"], ["0:18", "Sampel sangat besar"], ["0:27", "Bermakna klinis"], ["0:35", "Sampel kecil"], ["0:45", "Besar efek dan CI"], ["0:53", "Ringkasan"], ["1:01", "Penutup"]]
  },
  {
    id: "aplikasi-bibliometrika",
    jenis: "aplikasi",
    judul: "Bibliometrika: Aplikasi Analisis Bibliometrik & Pemetaan Sains",
    sub: "Mesin Python dengan opsi R/bibliometrix",
    penulis: "Baharuddin",
    tahun: "2026",
    format: "Aplikasi web · online",
    seri: "Aplikasi Riset",
    ringkas: "Aplikasi online untuk analisis bibliometrik: impor Scopus, WoS, PubMed dan RIS, pembersihan kata kunci, indikator kinerja, hukum Lotka, Bradford dan Price, proyeksi pertumbuhan, serta peta jaringan VOS, peta tematik, peta dunia dan laporan LaTeX. Antarmuka dwibahasa (Indonesia/Inggris). Bisa dipakai tanpa membuat akun.",
    sampul: "assets/sampul/aplikasi-bibliometrika.jpg?v=2",
    tautan: "https://bibliometrika.com/",
    tombol: "Buka Bibliometrika",
    akses: "Fitur dasar gratis",
    terbuka: "Impor data, ringkasan, dan peta jaringan gratis. Menu lanjutan dibuka dengan kode berbayar."
  },
  {
    id: "aplikasi-soca-voice",
    jenis: "aplikasi",
    judul: "SOCA Voice: Aplikasi Ujian Lisan",
    sub: "Suara menjadi teks, konsep ditandai, nilai disahkan penguji",
    penulis: "Baharuddin",
    tahun: "2026",
    format: "Aplikasi web · pra-rilis",
    seri: "Aplikasi Pendidikan",
    ringkas: "Aplikasi ujian lisan SOCA dengan layar peserta, penguji, dan Admin Center. Ucapan peserta tampil sebagai teks, konsep yang disebut ditandai, dan nilai sementara dihitung untuk dikoreksi lalu disahkan penguji. Dilengkapi analitik personal, analisis butir, dan teori respons butir. Situsnya memuat dua ebook: panduan penggunaan dan kelebihan aplikasi.",
    sampul: "assets/sampul/aplikasi-soca-voice.jpg",
    tautan: "https://baharuddin-badi.github.io/socavoice/",
    tombol: "Buka situs",
    akses: "Pra-rilis · situs dan ebook terbuka"
  }
];
