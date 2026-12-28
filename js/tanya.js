/* Panel Bertanya: pertanyaan disimpan di Firestore dan hanya bisa dibaca admin (admin-tanya.html).
   Pustaka Firebase baru dimuat saat tombol kirim ditekan, supaya beranda tetap ringan. */
(() => {
  const S = window.SITUS, $ = s => document.querySelector(s), par = new URLSearchParams(location.search);
  const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && par.has("emu");
  if (!S.tanya && !EMU && !par.has("tanya")) return;
  $("#tanya").hidden = false; document.querySelectorAll("[data-tanya]").forEach(e => { e.hidden = false; });

  const F = $("#fTanya"), galat = $("#tGalat"), V = "https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  // Tautan "Minta demo" dari web lain: /?demo=soca#tanya
  if (par.get("demo") === "soca") {
    $("#tanya h2").innerHTML = "Minta demo <em>SOCA Voice</em>";
    $("#tanya h2 + p").textContent = "Lengkapi keterangan di bawah ini. Jadwal demo dikirim ke email Anda.";
    F.topik.value = "soca"; F.isi.value = "Saya ingin meminta demo SOCA Voice.\nInstitusi: \nMata kuliah: \nPerkiraan jumlah peserta: ";
  }
  if (location.hash === "#tanya") { $("#tanya .reveal").classList.remove("reveal"); const ke = () => { $("#tanya").scrollIntoView({ behavior: "instant" }); dispatchEvent(new Event("scroll")); }; ke(); addEventListener("load", ke, { once: true }); }
  let siap;
  const sambung = () => siap ||= (async () => {
    const [A, U, D] = await Promise.all(["app", "auth", "firestore"].map(n => import(`${V}${n}.js`)));
    const app = A.initializeApp(EMU ? { apiKey: "demo-key", projectId: "demo-bsh" } : window.FIREBASE_CONFIG, "tanya"), db = D.getFirestore(app);
    if (EMU) { const uid = "uji" + (par.get("emu") || 1); D.connectFirestoreEmulator(db, "127.0.0.1", 8080, { mockUserToken: { sub: uid } }); return { D, db, uid }; }
    const auth = U.getAuth(app); await auth.authStateReady();
    const u = auth.currentUser || (await U.signInAnonymously(auth)).user;
    return { D, db, uid: u.uid };
  })().catch(e => { siap = null; throw e; });

  const pesan = { nama: "Tulis nama Anda, minimal 2 huruf.", email: "Tulis alamat email yang lengkap, misalnya nama@contoh.com.", topik: "Pilih topiknya.", isi: "Tulis pertanyaan atau permintaannya, minimal 10 huruf." };
  const sah = (n, v) => ({ nama: v.length >= 2, email: /^[^@\s<>,;?&]+@[^@\s<>,;?&]+\.[A-Za-z]{2,}$/.test(v), topik: !!v, isi: v.length >= 10 })[n];
  const tampilGalat = (t, email) => {
    galat.textContent = t; galat.hidden = !t;
    if (email && S.email) { const a = document.createElement("a"); a.href = `mailto:${S.email}?subject=${encodeURIComponent("Pertanyaan dari " + S.nama)}&body=${encodeURIComponent(F.isi.value)}`; a.textContent = "Kirim lewat email"; galat.append(" ", a, "."); }
  };
  F.addEventListener("input", e => { e.target.removeAttribute("aria-invalid"); });

  // Batas 3 pertanyaan per 5 menit; nomor urutnya diingat di peramban dan diperiksa lagi oleh aturan server.
  const nomor = () => { const w = Math.floor(Date.now() / 300000); let c = {}; try { c = JSON.parse(localStorage.getItem("tanya") || "{}"); } catch { /* abaikan */ } return c.w === w ? c : { w, n: 0 }; };
  F.addEventListener("submit", async e => {
    e.preventDefault(); tampilGalat("");
    const d = Object.fromEntries(["nama", "email", "topik", "isi"].map(n => [n, F[n].value.trim()])), salah = Object.keys(d).filter(n => !sah(n, d[n]));
    if (salah.length) { salah.forEach(n => F[n].setAttribute("aria-invalid", "true")); F[salah[0]].focus(); return tampilGalat(salah.map(n => pesan[n]).join(" ")); }
    const c = nomor(); if (c.n > 2) return tampilGalat("Anda sudah mengirim 3 pesan. Tunggu sekitar 5 menit untuk mengirim lagi.");
    const b = F.querySelector("button"); b.disabled = true; b.textContent = "Mengirim";
    try {
      const { D, db, uid } = await sambung();
      const kirim = D.setDoc(D.doc(db, "pertanyaan", `${uid}_${c.w}_${c.n}`), { uid, ...d, status: "baru", dibuat: D.serverTimestamp() });
      await Promise.race([kirim, new Promise((_, r) => setTimeout(() => r(new Error("waktu habis")), 15000))]);
      try { localStorage.setItem("tanya", JSON.stringify({ w: c.w, n: c.n + 1 })); } catch { /* abaikan */ }
      $("#tEmail").textContent = d.email; F.hidden = true; $("#tOk").hidden = false; $("#tLagi").focus({ preventScroll: true });
      F.isi.value = ""; try { window.gtag && gtag("event", "kirim_pertanyaan", { topik: d.topik }); } catch { /* abaikan */ }
    } catch (err) { console.warn("Pertanyaan belum terkirim:", err.code || err.message); tampilGalat("Pesan belum terkirim. Tulisan Anda masih ada, coba tekan kirim lagi.", true); }
    b.disabled = false; b.textContent = "Kirim";
  });
  $("#tLagi").onclick = () => { $("#tOk").hidden = true; F.hidden = false; F.topik.value = ""; F.topik.focus(); };
})();
