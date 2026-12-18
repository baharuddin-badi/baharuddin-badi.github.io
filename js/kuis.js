/* Kuis Kilat Statistik — Baharuddin Science Hub
   Data: Firebase (Auth anonim + Cloud Firestore). Aturan keamanan: web-hub-penerbit/firebase/firestore.rules */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore, connectFirestoreEmulator, doc, getDoc, setDoc, updateDoc, runTransaction, serverTimestamp,
  collection, query, where, orderBy, limit, onSnapshot, getDocs} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const SOAL = window.SOAL;
const PUTARAN_MS = 10 * 60 * 1000;      // soal berganti tiap 10 menit
const DURASI = 180;                      // 3 menit per sesi
const JUMLAH = 5;
const BASIS = {1: 100, 2: 150, 3: 200};
const TEMA = {semua: "Semua tema", p: "Penelitian", b: "Biostatistik", d: "Data"};
const LEVEL = {campur: "Campuran", 1: "Mudah", 2: "Sedang", 3: "Sulit"};
const $ = s => document.querySelector(s);
const panggung = $("#panggung");
const lacak = (nama, data) => { try { window.gtag && gtag("event", nama, data); } catch (e) {} };

/* ---------- Firebase ---------- */
const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has("emu");
const CFG = EMU ? {apiKey: "demo-key", authDomain: "demo-bsh.firebaseapp.com", projectId: "demo-bsh"} : window.FIREBASE_CONFIG;
if (!CFG) {
  panggung.innerHTML = `<h2>Segera hadir</h2><p class="sub" style="margin-top:8px">Kuis Kilat Statistik sedang disiapkan. Silakan kembali lagi nanti.</p>`;
  throw new Error("FIREBASE_CONFIG belum diisi");
}
const app = initializeApp(CFG);
const auth = getAuth(app);
const db = getFirestore(app);
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", {disableWarnings: true}); connectFirestoreEmulator(db, "127.0.0.1", 8080); }

/* ---------- putaran & acak berbenih: semua pemain di putaran yang sama mendapat soal yang sama ---------- */
const putaranKe = (t = Date.now()) => Math.floor(t / PUTARAN_MS);
const awalHariWIB = () => { const j = 7 * 3600000; return Math.floor((Date.now() + j) / 86400000) * 86400000 - j; };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function kocok(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function ambilSoal(putaran, tema, level) {
  const r = rng(putaran * 97 + "spbd".indexOf(tema[0]) * 13 + (level === "campur" ? 0 : +level) * 7);
  const pool = SOAL.filter(s => tema === "semua" || s.t === tema);
  const dari = l => kocok(pool.filter(s => s.l === l), r);
  const pilih = level === "campur" ? [...dari(1).slice(0, 2), ...dari(2).slice(0, 2), ...dari(3).slice(0, 1)] : dari(+level).slice(0, JUMLAH);
  return pilih.map(s => { const urut = kocok([0, 1, 2, 3], r); return {...s, opsi: urut.map(k => s.o[k]), kunci: urut.indexOf(0)}; });
}

/* ---------- nama baku & penyaring (aturan server juga memeriksa) ---------- */
const KASAR = ["anjing","anjeng","bangsat","babi","bajingan","kontol","memek","ngentot","entot","jancok","jancuk","goblok","tolol","bego","asu","kampret","keparat","tai","taik","pantat","pelacur","lonte","perek","sialan","setan","fuck","shit","bitch","dick","pussy","asshole","sex","porn"];
function cekNama(raw) {
  const n = raw.replace(/\s+/g, " ").trim();
  if (n.length < 3) return {err: "Nama minimal 3 huruf."};
  if (n.length > 30) return {err: "Nama maksimal 30 karakter."};
  if (!/^[A-Za-z' .-]+$/.test(n)) return {err: "Gunakan huruf A–Z saja (tanpa angka, huruf beraksen, emoji, atau simbol)."};
  if (/(.)\1\1/i.test(n)) return {err: "Gunakan nama asli, bukan huruf berulang."};
  const kata = n.toLowerCase().replace(/[^a-zà-ÿ ]/g, " ").split(" ");
  const gabung = n.toLowerCase().replace(/[^a-zà-ÿ]/g, "");
  if (kata.some(k => KASAR.includes(k)) || KASAR.some(k => k.length >= 5 && gabung.includes(k))) return {err: "Nama ini tidak dapat dipakai. Gunakan nama asli Anda."};
  return {nama: n.split(" ").map(k => k.charAt(0).toUpperCase() + k.slice(1).toLowerCase()).join(" ")};
}
const tampil = s => s.tampil || "Anonim " + s.anon;
const esc = t => String(t).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const fmt = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

/* ---------- status ---------- */
let uid = null, saya = null;            // saya = dokumen pemain/{uid} milik sendiri
let pilihan = {tema: "semua", level: "campur"};
let sesi = null;

async function muatSaya() { const d = await getDoc(doc(db, "pemain", uid)); saya = d.exists() ? d.data() : null; }
async function daftar(nama) {
  if (saya && saya.nama === nama) return;
  if (saya) {                       // ganti nama (hanya bila belum disetujui)
    if (saya.status === "disetujui") return;
    await updateDoc(doc(db, "pemain", uid), {nama, status: "menunggu"});
  } else {
    await runTransaction(db, async t => {
      const h = await t.get(doc(db, "meta", "hitung"));
      const n = h.exists() ? h.data().anon + 1 : 1;
      t.set(doc(db, "meta", "hitung"), {anon: n});
      t.set(doc(db, "pemain", uid), {nama, status: "menunggu", anon: n, dibuat: serverTimestamp()});
    });
  }
  await muatSaya();
}
const sudahMain = p => !!dataPutaran.find(s => s.uid === uid && s.putaran === p);

/* ---------- layar 1: lobi ---------- */
function lobi(pesan) {
  const kunci = saya && saya.status === "disetujui";
  panggung.innerHTML = `
    <h2>Siap bermain?</h2>
    <p class="sub">Pilih tema dan tingkat kesulitan. Semua pemain dalam putaran yang sama mendapat soal yang sama, jadi peringkatnya adil.</p>
    <label class="k">Tema</label>
    <div class="pilih" data-g="tema">${Object.entries(TEMA).map(([k, v]) => `<button data-v="${k}" class="${pilihan.tema === k ? "on" : ""}">${v}</button>`).join("")}</div>
    <label class="k">Tingkat kesulitan</label>
    <div class="pilih" data-g="level">${Object.entries(LEVEL).map(([k, v]) => `<button data-v="${k}" class="${pilihan.level === k ? "on" : ""}">${v}<small>${k === "campur" ? "2 mudah · 2 sedang · 1 sulit" : BASIS[k] + " poin/soal"}</small></button>`).join("")}</div>
    <label class="k" for="nama">Nama lengkap</label>
    <input class="nama" id="nama" maxlength="30" autocomplete="name" placeholder="Contoh: Siti Aminah" value="${saya ? esc(saya.nama) : ""}" ${kunci ? "disabled" : ""}>
    <div class="catatan" id="catNama">${kunci ? "✓ Nama Anda sudah disetujui dan tampil di papan peringkat." :
      saya ? `Tampil sebagai <b>Anonim ${saya.anon}</b> sampai nama Anda disetujui admin.` :
      "Gunakan nama asli. Nama Anda tampil sebagai <b>Anonim</b> di papan peringkat sampai disetujui admin."}</div>
    <button class="btn btn-acc mulai" id="mulai">Mulai Kuis ⚡</button>
    ${sudahMain(putaranKe()) ? `<div class="info-anon">Anda sudah bermain di putaran ini. Anda boleh berlatih lagi, tetapi hanya <b>percobaan pertama</b> tiap putaran yang masuk papan peringkat.</div>` : ""}
    ${pesan ? `<div class="info-anon">${pesan}</div>` : ""}
    <div class="aturan"><div><b>5</b>soal per sesi</div><div><b>3:00</b>menit total</div><div><b>+50%</b>bonus kecepatan</div></div>`;
  panggung.querySelectorAll(".pilih").forEach(g => g.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    pilihan[g.dataset.g] = b.dataset.v;
    g.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
  }));
  $("#mulai").onclick = async () => {
    const tombol = $("#mulai"), cat = $("#catNama");
    let nama = saya && saya.nama;
    if (!kunci) {
      const c = cekNama($("#nama").value);
      if (c.err) { cat.textContent = c.err; cat.className = "catatan err"; $("#nama").focus(); return; }
      nama = c.nama;
    }
    tombol.disabled = true; tombol.textContent = "Menyiapkan…";
    try { await daftar(nama); }
    catch (e) { console.error(e); cat.textContent = "Nama tidak dapat disimpan. Periksa koneksi lalu coba lagi."; cat.className = "catatan err"; tombol.disabled = false; tombol.textContent = "Mulai Kuis ⚡"; return; }
    mulai();
  };
}

/* ---------- layar 2: kuis ---------- */
function mulai() {
  const p = putaranKe();
  sesi = {putaran: p, soal: ambilSoal(p, pilihan.tema, pilihan.level), ke: 0, jawab: [], sisa: DURASI * 1000, jalan: false, skor: 0};
  lacak("kuis_mulai", {tema: pilihan.tema, level: pilihan.level});
  tampilSoal();
  let akhir = performance.now();
  sesi.tik = setInterval(() => {
    const kini = performance.now(), dt = kini - akhir; akhir = kini;
    if (!sesi.jalan) return;
    sesi.sisa -= dt; perbaruiJam();
    if (sesi.sisa <= 0) { sesi.sisa = 0; selesai(true); }
  }, 100);
}
function perbaruiJam() {
  const s = Math.max(0, Math.ceil(sesi.sisa / 1000)), f = sesi.sisa / (DURASI * 1000);
  const t = $("#jam"); if (!t) return;
  t.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  $("#busur").style.strokeDashoffset = 201 * (1 - f);
  $("#busur").style.stroke = f < .2 ? "var(--no)" : f < .5 ? "var(--accent)" : "var(--ok)";
  $(".ring").classList.toggle("panik", s <= 15);
}
function tampilSoal() {
  const q = sesi.soal[sesi.ke];
  panggung.innerHTML = `
    <div class="qtop">
      <div><div class="langkah">${sesi.soal.map((_, i) => `<i class="${i < sesi.ke ? (sesi.jawab[i].benar ? "ok" : "no") : i === sesi.ke ? "now" : ""}"></i>`).join("")}</div>
      <div class="sub" style="margin-top:8px;font-weight:700">Soal ${sesi.ke + 1} dari ${JUMLAH}</div></div>
      <div class="ring"><svg width="74" height="74"><circle cx="37" cy="37" r="32" fill="none" stroke="var(--bg2)" stroke-width="7"/><circle id="busur" cx="37" cy="37" r="32" fill="none" stroke="var(--ok)" stroke-width="7" stroke-linecap="round" stroke-dasharray="201" style="transition:stroke-dashoffset .1s linear"/></svg><div class="t" id="jam"></div></div>
    </div>
    <div class="meta"><span>${TEMA[q.t]}</span><span class="lv${q.l}">${LEVEL[q.l]} · ${BASIS[q.l]} poin</span></div>
    <div class="soal">${q.q}</div>
    <div class="opsi">${q.opsi.map((o, i) => `<button data-i="${i}"><b>${"ABCD"[i]}</b><span>${o}</span></button>`).join("")}</div>
    <div class="umpan" id="umpan"></div>
    <div class="skorbar"><span>Skor sementara <b id="skorNow">${sesi.skor}</b></span><span>Putaran #${sesi.putaran % 10000}</span></div>`;
  perbaruiJam();
  sesi.mulaiSoal = performance.now(); sesi.jalan = true;
  panggung.querySelector(".opsi").addEventListener("click", e => { const b = e.target.closest("button"); if (b && sesi.jalan) jawab(+b.dataset.i, b); });
}
function jawab(i, tombol) {
  sesi.jalan = false;
  const q = sesi.soal[sesi.ke], waktu = performance.now() - sesi.mulaiSoal, benar = i === q.kunci;
  const bonus = benar ? Math.round(BASIS[q.l] * .5 * Math.max(0, 1 - waktu / 36000)) : 0;
  const poin = benar ? BASIS[q.l] + bonus : 0;
  sesi.skor += poin; sesi.jawab.push({i, benar, waktu, poin, bonus});
  const bs = panggung.querySelectorAll(".opsi button");
  bs.forEach(b => b.disabled = true);
  bs[q.kunci].classList.add("benar"); if (!benar) tombol.classList.add("salah");
  const u = $("#umpan"); u.className = "umpan " + (benar ? "ok" : "no");
  u.innerHTML = (benar ? `<b>Benar! +${poin}</b> (bonus kecepatan +${bonus}, ${(waktu / 1000).toFixed(1)} dtk). ` : `<b>Belum tepat.</b> `) + q.e;
  $("#skorNow").textContent = sesi.skor;
  if (benar) { const r = tombol.getBoundingClientRect(), f = document.createElement("div"); f.className = "poin"; f.textContent = "+" + poin; f.style.left = (r.right - 90) + "px"; f.style.top = (r.top - 4) + "px"; document.body.appendChild(f); setTimeout(() => f.remove(), 1200); }
  setTimeout(() => { if (++sesi.ke < JUMLAH) tampilSoal(); else selesai(false); }, benar ? 1500 : 2600);
}

/* ---------- layar 3: hasil ---------- */
async function selesai(habis) {
  if (sesi.selesai) return; sesi.selesai = true; sesi.jalan = false; clearInterval(sesi.tik);
  while (sesi.jawab.length < JUMLAH) sesi.jawab.push({i: -1, benar: false, waktu: 0, poin: 0, bonus: 0});
  const benar = sesi.jawab.filter(j => j.benar).length;
  const waktu = Math.max(1000, Math.round(DURASI * 1000 - sesi.sisa));
  panggung.innerHTML = `<div class="hasil"><p class="sub">Menyimpan skor…</p></div>`;
  let status = "latihan";
  // hanya percobaan pertama tiap putaran yang dicatat; putaran yang sudah lewat lebih dari 1 tidak diterima server
  const idSkor = sesi.putaran + "_" + uid;
  let bolehCatat = sesi.putaran >= putaranKe() - 1;
  if (bolehCatat) { try { bolehCatat = !(await getDoc(doc(db, "skor", idSkor))).exists(); } catch (e) { bolehCatat = !sudahMain(sesi.putaran); } }
  if (bolehCatat) {
    try {
      await muatSaya();
      await setDoc(doc(db, "skor", idSkor), {
        uid, putaran: sesi.putaran, skor: sesi.skor, benar, waktu, tema: pilihan.tema, level: pilihan.level,
        anon: saya.anon, tampil: saya.status === "disetujui" ? saya.nama : null, ts: serverTimestamp()
      });
      status = "dicatat";
    } catch (e) { console.error(e); status = "gagal"; }
  }
  lacak("kuis_selesai", {skor: sesi.skor, benar, dicatat: status === "dicatat"});
  pilihTab("putaran");
  const rank = status === "dicatat" ? (baris(dataPutaran).findIndex(s => s.uid === uid) + 1 || "—") : "—";
  panggung.innerHTML = `<div class="hasil">
    <span class="tag" style="color:var(--brand)">${habis ? "⏰ Waktu habis" : "🎉 Sesi selesai"}</span>
    <div class="besar" id="angka">0</div><div class="sub">poin</div>
    <div class="trio"><div><b>${benar}/${JUMLAH}</b><span>jawaban benar</span></div><div><b>${fmt(waktu)}</b><span>total waktu</span></div><div><b>${status === "dicatat" ? "#" + rank : "—"}</b><span>${status === "dicatat" ? "peringkat putaran" : status === "gagal" ? "gagal disimpan" : "latihan (tidak dicatat)"}</span></div></div>
    ${status === "dicatat" && saya.status !== "disetujui" ? `<div class="info-anon">Di papan peringkat Anda tampil sebagai <b>Anonim ${saya.anon}</b>. Nama <b>${esc(saya.nama)}</b> akan muncul setelah disetujui admin.</div>` : ""}
    ${status === "gagal" ? `<div class="info-anon">Skor tidak dapat disimpan (koneksi terputus atau putaran sudah berganti).</div>` : ""}
    <div class="ulas">${sesi.soal.map((q, i) => { const j = sesi.jawab[i]; return `<div><b class="${j.benar ? "v" : "x"}">${j.benar ? "✓" : "✗"} ${i + 1}. ${q.q}</b>Jawaban: ${q.o[0]}${j.benar ? ` · +${j.poin}` : j.i < 0 ? " · tidak sempat dijawab" : ""}<br><em>${q.e}</em></div>`; }).join("")}</div>
    <div class="aksi"><button class="btn btn-acc" id="lagi">Main lagi</button><button class="btn btn-line" id="ubah">Ganti tema/level</button></div></div>`;
  hitungNaik($("#angka"), sesi.skor);
  $("#lagi").onclick = mulai; $("#ubah").onclick = () => lobi();
}
function hitungNaik(el, n) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }

/* ---------- papan peringkat (langsung dari Firestore) ---------- */
let tab = "putaran", dataPutaran = [], dataHari = [], dataSemua = [];
let lepasPutaran = null, lepasHari = null, putaranDengar = -1, awalDengar = true;
function baris(arr) {
  const terbaik = new Map();
  arr.forEach(s => { const b = terbaik.get(s.uid); if (!b || s.skor > b.skor || (s.skor === b.skor && s.waktu < b.waktu)) terbaik.set(s.uid, s); });
  return [...terbaik.values()].sort((a, b) => b.skor - a.skor || a.waktu - b.waktu);
}
function dengarPutaran() {
  const p = putaranKe(); if (p === putaranDengar) return;
  putaranDengar = p; lepasPutaran && lepasPutaran(); awalDengar = true;
  lepasPutaran = onSnapshot(query(collection(db, "skor"), where("putaran", "==", p)), snap => {
    dataPutaran = snap.docs.map(d => d.data());
    $("#online").textContent = new Set(dataPutaran.map(s => s.uid)).size;
    if (!awalDengar) snap.docChanges().filter(c => c.type === "added" && c.doc.data().uid !== uid).slice(-1).forEach(c => {
      const s = c.doc.data();
      $("#ticker").innerHTML = `<i class="live"></i><b>${esc(tampil(s))}</b> baru menyelesaikan kuis: ${s.skor} poin, ${s.benar}/5 benar`;
    });
    const baru = awalDengar ? null : snap.docChanges().filter(c => c.type === "added").map(c => c.doc.data().uid).pop();
    awalDengar = false;
    if (tab === "putaran") gambarPapan(baru);
  }, e => console.error(e));
  // hari ini (WIB)
  lepasHari && lepasHari();
  lepasHari = onSnapshot(query(collection(db, "skor"), where("putaran", ">=", putaranKe(awalHariWIB()))), snap => {
    dataHari = snap.docs.map(d => d.data());
    $("#hariIni").textContent = new Set(dataHari.map(s => s.uid)).size;
    if (tab === "hari") gambarPapan();
  }, e => console.error(e));
}
async function muatSemua() {
  const snap = await getDocs(query(collection(db, "skor"), orderBy("skor", "desc"), limit(300)));
  dataSemua = snap.docs.map(d => d.data());
  if (tab === "semua") gambarPapan();
}
function gambarPapan(baruUid) {
  const ol = $("#lb");
  const rows = baris(tab === "putaran" ? dataPutaran : tab === "hari" ? dataHari : dataSemua).slice(0, 10);
  const lama = new Map([...ol.children].map(li => [li.dataset.id, li.getBoundingClientRect().top]));
  if (!rows.length) { ol.innerHTML = `<div class="kosong">${tab === "putaran" ? "Belum ada skor di putaran ini.<br>Jadilah yang pertama!" : "Belum ada skor."}</div>`; return; }
  ol.innerHTML = rows.map((s, i) => `<li data-id="${s.uid}" class="${s.uid === uid ? "saya" : ""} ${s.uid === baruUid ? "baru" : ""}">
      <span class="r">${["🥇","🥈","🥉"][i] || i + 1}</span>
      <span class="n ${s.tampil ? "" : "anon"}">${esc(tampil(s))}${s.uid === uid ? " (Anda)" : ""}<small>${s.benar}/5 benar</small></span>
      <span class="s">${s.skor}</span><span class="w">${fmt(s.waktu)}</span></li>`).join("");
  [...ol.children].forEach(li => {
    const a = lama.get(li.dataset.id), b = li.getBoundingClientRect().top;
    if (a != null && a !== b) li.animate([{transform: `translateY(${a - b}px)`}, {transform: "none"}], {duration: 600, easing: "cubic-bezier(.2,.8,.2,1)"});
    else if (a == null) li.animate([{opacity: 0, transform: "translateX(16px)"}, {opacity: 1, transform: "none"}], {duration: 450});
  });
  if (baruUid) setTimeout(() => { const li = ol.querySelector(`[data-id="${baruUid}"]`); li && li.classList.remove("baru"); }, 1600);
}
function pilihTab(t) {
  tab = t; document.querySelectorAll("#tab button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
  $("#lb").innerHTML = ""; if (t === "semua") muatSemua(); gambarPapan();
}
$("#tab").addEventListener("click", e => { const b = e.target.closest("button"); if (b) pilihTab(b.dataset.t); });

/* ---------- jam putaran ---------- */
let putaranTampil = -1;
function jamPutaran() {
  const now = Date.now(), p = putaranKe(now), sisa = (p + 1) * PUTARAN_MS - now;
  $("#noPutaran").textContent = "#" + (p % 10000);
  $("#cdPutaran").textContent = fmt(sisa);
  $("#barPutaran").style.width = (100 * (1 - sisa / PUTARAN_MS)) + "%";
  if (putaranTampil !== -1 && p !== putaranTampil) { dengarPutaran(); if (!sesi || sesi.selesai) lobi("Putaran baru dimulai: soalnya sudah berganti!"); }
  putaranTampil = p;
}

/* ---------- mulai ---------- */
jamPutaran(); setInterval(jamPutaran, 1000);
setInterval(() => { if (tab === "semua") muatSemua(); }, 60000);
onAuthStateChanged(auth, async u => {
  if (!u) { signInAnonymously(auth).catch(e => { console.error(e); panggung.innerHTML = `<h2>Tidak dapat terhubung</h2><p class="sub">Periksa koneksi internet, lalu muat ulang halaman.</p>`; }); return; }
  uid = u.uid;
  try { await muatSaya(); } catch (e) { console.error(e); }
  dengarPutaran();
  if (!sesi) lobi();
});
