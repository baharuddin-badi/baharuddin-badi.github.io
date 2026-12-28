/* Baharuddin Science Hub — interaksi halaman */
(function () {
  const S = window.SITUS, K = window.KATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const lacak = (nama, data) => { try { window.gtag && gtag("event", nama, data || {}); } catch (e) {} };

  const JENIS = {
    buku:  { label: "Buku",  jamak: "Buku & Monograf", ket: "Buku ajar dan monograf dalam format PDF.", ar: "2/3",  kelas: "",
             ikon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M20 17v4H6.5A2.5 2.5 0 0 1 4 18.5"/></svg>' },
    komik: { label: "Komik", jamak: "Komik Edukasi", ket: "Konsep ilmiah lewat cerita bergambar berseri.", ar: "16/9", kelas: "wide",
             ikon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>' },
    video: { label: "Video", jamak: "Video Pembelajaran", ket: "Video singkat: satu konsep sekitar satu menit.", ar: "16/9", kelas: "wide",
             ikon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' },
    kursus:{ label: "Kursus", jamak: "Kursus Video", ket: "Seri video berurutan, ditonton seperti di kelas.", ar: "16/9", kelas: "wide",
             ikon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>' },
    aplikasi:{ label: "Aplikasi", jamak: "Aplikasi Riset", ket: "Perangkat lunak untuk analisis data penelitian.", ar: "2/3", kelas: "",
             ikon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="17" r="3"/><path d="M8.2 8.3l2.4 6M16.6 7.5l-3.3 7.1M8.5 7l7.5-.8"/></svg>' }
  };
  const label = p => p.seri || JENIS[p.jenis].label;
  const tonton = p => p.jenis === "video" || p.jenis === "kursus";
  const IKON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';

  /* ---------- identitas & kontak ---------- */
  $$('[data-situs="nama"]').forEach(e => e.textContent = S.nama);
  $$('[data-situs="inisial"]').forEach(e => e.textContent = S.inisial);
  $("#thn").textContent = new Date().getFullYear();
  if (S.profil) $("#profilBtn").href = S.profil; else $("#profilBtn").remove();

  const linkAkses = (judul) => {
    const pesan = `Halo, saya ingin meminta akses "${judul}" dari ${S.nama}.`;
    if (S.whatsapp) return { href: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(pesan)}`, via: "whatsapp" };
    if (S.email) return { href: `mailto:${S.email}?subject=${encodeURIComponent("Permintaan akses: " + judul)}&body=${encodeURIComponent(pesan)}`, via: "email" };
    return null;
  };
  const kb = $("#kontakBtns");
  const tab = a => a.via === "email" ? `data-toast="Kirim ke ${esc(S.email)}"` : 'target="_blank" rel="noopener"'; // aplikasi email tidak memerlukan tab baru
  const a1 = linkAkses("karya di " + S.nama);
  if (a1 && a1.via === "email") a1.href = `mailto:${S.email}?subject=${encodeURIComponent("Pesan dari " + S.nama)}`;
  kb.innerHTML = a1
    ? `<a class="btn" data-ev="kontak" href="${esc(a1.href)}" ${tab(a1)}>${a1.via === "email" ? "Kirim email" : "Hubungi Kami →"}</a>` +
      (S.email ? `<button class="btn" type="button" data-salin="${esc(S.email)}">Salin alamat</button><p class="alamat">${esc(S.email)}</p>` : "")
    : `<span class="btn" style="opacity:.7;cursor:default">Kontak segera tersedia</span>`;
  const sos = [["Instagram", S.instagram], ["YouTube", S.youtube], ["LinkedIn", S.linkedin]].filter(x => x[1]);
  $("#sosial").innerHTML = sos.length ? sos.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener" data-ev="sosial">${n}</a>`).join("<br>") : "Segera hadir";

  /* ---------- header, menu, progres ---------- */
  const hdr = $("#hdr"), prog = $("#progress");
  const onScroll = () => {
    hdr.classList.toggle("solid", scrollY > 60);
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("#burger").onclick = () => $("#menu").classList.toggle("open");
  $$("#menu a").forEach(a => a.addEventListener("click", () => $("#menu").classList.remove("open")));

  /* ---------- slideshow ---------- */
  const ung = K.filter(p => p.unggulan);
  $("#slides").innerHTML = ung.map(p => {
    const j = JENIS[p.jenis], s = p.slide || {};
    return `<div class="slide">
      <div class="bg im" style="background-image:url(${p.latar || p.sampul})"></div>
      <div class="inner">
        <div class="anim">
          <div class="tag">${esc(s.tag || label(p))}</div>
          <h1>${s.judul || esc(p.judul)}</h1>
          <p>${esc(s.teks || p.ringkas)}</p>
          <div class="cta"><button class="btn btn-acc" data-buka="${p.id}">${tonton(p) ? "▶ Tonton Sekarang" : "Lihat Detail →"}</button>
          ${tonton(p) ? `<a class="btn btn-ghost" href="#video">Semua Video</a>` : `<a class="btn btn-ghost" href="#katalog" data-go="${p.jenis}">Semua ${j.label}</a>`}</div>
        </div>
        <div class="cover3d"><div class="book ${p.rasio ? "" : j.kelas}" style="--ar:${p.rasio || j.ar}"><div class="im" style="background-image:url(${p.sampul})"></div></div></div>
      </div></div>`;
  }).join("");
  const slides = $$(".slide"), dots = $("#dots"), hero = $("#hero");
  let cur = 0, timer, sisa = 6000, mulai;
  slides.forEach((_, i) => { const d = document.createElement("button"); d.setAttribute("aria-label", "Slide " + (i + 1)); d.innerHTML = "<span></span>"; d.onclick = () => go(i); dots.appendChild(d); });
  function jadwal(ms) { clearTimeout(timer); mulai = Date.now(); sisa = ms; timer = setTimeout(() => go(cur + 1), ms); }
  function go(i) {
    if (!slides.length) return;
    slides[cur].classList.remove("on"); dots.children[cur].classList.remove("on");
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add("on");
    const d = dots.children[cur]; void d.offsetWidth; d.classList.add("on");
    jadwal(6000);
  }
  $("#next").onclick = () => go(cur + 1); $("#prev").onclick = () => go(cur - 1);
  hero.addEventListener("mouseenter", () => { clearTimeout(timer); sisa -= Date.now() - mulai; hero.classList.add("paused"); });
  hero.addEventListener("mouseleave", () => { hero.classList.remove("paused"); jadwal(Math.max(sisa, 400)); });
  let sx = 0;
  hero.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
  hero.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
  go(0);

  /* ---------- marquee ---------- */
  const kata = ["Buku Ajar", "Komik Edukasi", "Video Pembelajaran", "Statistik", "Biokimia", "Kedokteran", "Sains Populer"];
  $("#marquee").innerHTML = [...kata, ...kata].map(k => `<span>${k}</span>`).join("");

  /* ---------- kartu ---------- */
  const thumb = (p, besar, lebar) => `<div class="thumb${lebar ? " wide" : ""}"><div class="blur" style="background-image:url(${p.sampul})"></div>
      ${besar ? `<span class="badge">${JENIS[p.jenis].label}</span>` : ""}
      <div class="im ${lebar ? "" : "fit"}" style="background-image:url(${p.sampul})"></div>
      ${tonton(p) ? `<span class="play">${IKON_PLAY}</span>` : ""}</div>`;

  const terbaru = [K.find(p => p.jenis === "buku"), K.find(p => p.jenis === "komik"), K.find(p => p.jenis === "kursus") || K.find(p => p.jenis === "video")].filter(Boolean);
  $("#terbaruGrid").innerHTML = terbaru.map((p, i) => `
    <article class="card reveal tilt" style="transition-delay:${i * .1}s" data-buka="${p.id}" tabindex="0">
      ${thumb(p, true)}
      <h3>${esc(p.judul)}</h3>
      <div class="meta">${esc(p.jenis === "komik" ? p.seri : p.penulis + " · " + p.tahun)}</div>
      <div class="row"><span class="chip">${esc(p.format)}</span><span class="more">${tonton(p) ? "Tonton" : "Detail"} →</span></div>
    </article>`).join("");

  /* kategori */
  const hit = j => K.filter(p => p.jenis === j).length;
  $("#catGrid").innerHTML = Object.entries(JENIS).map(([k, j], i) => `
    <button class="cat reveal" style="transition-delay:${i * .08}s" data-go="${k}">
      <div class="ic">${j.ikon}</div><h3>${j.jamak}</h3><p>${j.ket}</p>
      <div class="n">${hit(k) ? hit(k) + " judul →" : "Segera hadir"}</div></button>`).join("");

  /* ---------- katalog + filter ---------- */
  const ada = Object.keys(JENIS).filter(hit);
  let filter = "all";
  $("#tabs").innerHTML = `<button class="on" data-f="all">Semua</button>` + ada.map(k => `<button data-f="${k}">${JENIS[k].label}</button>`).join("");
  const q = $("#q");
  function render() {
    const s = q.value.trim().toLowerCase();
    const hasil = K.filter(p => (filter === "all" || p.jenis === filter) &&
      [p.judul, p.seri, p.ringkas, p.sub].join(" ").toLowerCase().includes(s));
    $("#grid").innerHTML = hasil.length ? hasil.map((p, i) => `
      <div class="item" style="animation-delay:${i * 45}ms" data-buka="${p.id}" tabindex="0">
        ${thumb(p, filter === "all", filter === "video" || filter === "kursus")}
        <h4>${esc(p.judul)}</h4>
        <small>${esc(p.jenis === "video" ? p.seri.split(" · ").pop() + " · " + p.durasi : p.jenis === "komik" ? "Komik Ramadan · Edisi " + p.edisi + " · 30 hlm" : p.format)}</small></div>`).join("")
      : `<div class="empty">Tidak ada judul yang cocok dengan “${esc(q.value)}”.</div>`;
  }
  function setFilter(f) {
    filter = f; $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.f === f)); render();
  }
  $("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { setFilter(b.dataset.f); lacak("filter_katalog", { jenis: b.dataset.f }); } });
  let tq; q.addEventListener("input", () => { render(); clearTimeout(tq); tq = setTimeout(() => q.value && lacak("search", { search_term: q.value }), 900); });
  render();

  /* ---------- kursus video (beranda) ---------- */
  const kursus = K.filter(p => p.jenis === "kursus");
  if (kursus.length) {
    const kr = kursus[0], eps = kr.episode.map(id => K.find(x => x.id === id)).filter(Boolean);
    const total = eps.reduce((a, e) => { const [m, d] = e.durasi.split(":"); return a + +m * 60 + +d; }, 0);
    $("#vGrid").innerHTML = `
      <button class="vfeat reveal" data-buka="${kr.id}" aria-label="Putar kursus ${esc(kr.judul)}">
        <div class="vimg"><div class="im" style="background-image:url(${kr.sampul})"></div><span class="bigplay">${IKON_PLAY}</span></div>
        <div class="vcap"><small>${esc(kr.seri)}</small><h3>${esc(kr.judul)}</h3>
          <p>${eps.length} episode · ${Math.round(total / 60)} menit · ${esc(kr.ringkas.split(" — ")[0])}</p></div>
      </button>
      <div class="vlist reveal" style="transition-delay:.12s">
        ${eps.map(e => `<button class="vep" data-buka="${e.id}">
          <div class="vt"><div class="im" style="background-image:url(${e.sampul})"></div><i>${e.durasi}</i></div>
          <div><small>${esc(e.seri.split(" · ").pop())}</small><b>${esc(e.judul)}</b></div></button>`).join("")}
        <a class="vmore" href="https://www.youtube.com/playlist?list=${kr.playlist}" target="_blank" rel="noopener" data-ev="buka_playlist">Buka playlist di YouTube ↗</a>
      </div>`;
  } else $("#video").remove();

  /* ---------- angka ---------- */
  const halKomik = hit("komik") * 30;
  $("#stats").innerHTML = [
    [hit("buku"), "Buku ajar"], [hit("komik"), "Seri komik"], [halKomik, "Halaman komik"], [hit("video"), "Video pembelajaran"]
  ].map(([n, t]) => `<div class="st reveal"><b data-n="${n}">0</b><span>${t}</span></div>`).join("");

  /* ---------- penghitung pengunjung (layanan abacus, tanpa data pribadi) ---------- */
  (function () {
    const API = "https://abacus.jasoncameron.dev", NS = "baharuddin-science-hub";
    const tgl = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
    const kunci = { hari: "h-" + tgl, total: "total" };
    const sudah = (() => { try { return localStorage.getItem("bsh-hit") === tgl; } catch (e) { return false; } })();
    const el = k => $(`[data-live="${k}"]`);
    function animasi(node, ke) {
      const dari = +(node.dataset.v || 0); if (dari === ke) return;
      node.dataset.v = ke; node.classList.remove("bump"); void node.offsetWidth; node.classList.add("bump");
      const t0 = performance.now();
      (function f(now) { const p = Math.min((now - t0) / 1400, 1);
        node.textContent = Math.round(dari + (ke - dari) * (1 - Math.pow(1 - p, 3))).toLocaleString("id");
        if (p < 1) requestAnimationFrame(f); })(t0);
    }
    const ambil = (aksi, k) => fetch(`${API}/${aksi}/${NS}/${kunci[k]}`).then(r => r.ok ? r.json() : { value: 0 }).then(j => Math.max(0, +j.value || 0));
    function muat(pertama) {
      const lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // uji lokal tidak ikut dihitung
      const aksi = pertama && !sudah && !lokal ? "hit" : "get";
      Promise.all([ambil(aksi, "hari"), ambil(aksi, "total")]).then(([h, t]) => {
        if (pertama && !sudah) try { localStorage.setItem("bsh-hit", tgl); } catch (e) {}
        $("#live").hidden = false;
        const tampil = () => { animasi(el("hari"), h); animasi(el("total"), t); };
        if (pertama) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { tampil(); o.disconnect(); } }, { threshold: .3 }).observe($("#live"));
        else tampil();
      }).catch(() => {});
    }
    muat(true);
    setInterval(() => document.visibilityState === "visible" && muat(false), 45000);
  })();

  /* ---------- muncul saat digulir + hitung naik ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-n]").forEach(n => {
      const t = +n.dataset.n, s0 = performance.now();
      (function f(now) { const p = Math.min((now - s0) / 1600, 1); n.textContent = Math.round(t * (1 - Math.pow(1 - p, 3))).toLocaleString("id"); if (p < 1) requestAnimationFrame(f); })(s0);
    });
    io.unobserve(e.target);
  }), { threshold: .15 });
  $$(".reveal").forEach(el => io.observe(el));

  /* kartu miring 3D */
  $$(".tilt").forEach(c => {
    c.addEventListener("mousemove", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`; });
    c.addEventListener("mouseleave", () => c.style.transform = "");
  });

  /* ---------- modal detail ---------- */
  const modal = $("#modal");
  let aktif = null;
  function buka(id) {
    const p = K.find(x => x.id === id); if (!p) return;
    if (tonton(p)) return putar(p.id);
    aktif = p;
    $("#mBlur").style.backgroundImage = $("#mCover").style.backgroundImage = `url(${p.sampul})`;
    $("#mKicker").textContent = label(p);
    $("#mTitle").textContent = p.judul;
    $("#mSub").textContent = p.sub || (p.penulis + " · " + p.tahun);
    $("#mDesc").textContent = p.ringkas;
    const nh = window.BACA && BACA.karya[p.id];
    $("#mFacts").innerHTML = [["Jenis", JENIS[p.jenis].label], ["Format", p.format], ["Penulis", p.penulis], nh ? ["Akses", `${BACA.bebas} hlm gratis · ${nh.n} hlm dengan kode`] : p.akses ? ["Akses", p.akses] : ["Tahun", p.tahun]]
      .map(([a, b]) => `<div><small>${a}</small>${esc(b)}</div>`).join("");
    const bi = window.Pembaca && Pembaca.info(p.id);
    $("#mPv").innerHTML = bi ? `<h5>Baca ${BACA.bebas} halaman pertama gratis</h5><div class="pvrow">${[0, 1, 2].map(i =>
      `<button data-baca="${i}" aria-label="Baca halaman ${i + 1}"><div class="im" style="background-image:url(assets/baca/${p.id}/p0${i + 1}.${BACA.ext || "jpg"})"></div></button>`).join("")}</div>` : "";
    $("#mLock").innerHTML = p.terbuka
      ? `🔓 <span>${esc(p.terbuka)}</span>`
      : p.jenis === "aplikasi"
      ? `🔒 <span>Aplikasi masih pra-rilis. Repositorinya privat dan aplikasinya dikunci sandi; akses diberikan melalui permintaan.</span>`
      : bi
      ? `🔓 <span>Halaman 1–${BACA.bebas} terbuka untuk semua. Halaman ${BACA.bebas + 1}–${bi.n} memerlukan <b>kode akses</b>.</span>`
      : `🔒 <span>Yang tampil di sini hanya pratinjau. Versi lengkap diberikan melalui permintaan akses.</span>`;
    const akses = linkAkses(p.judul);
    $("#mActs").innerHTML =
      (bi ? `<button class="btn btn-acc" data-baca="0">📖 Mulai Membaca</button>` : "") +
      (p.tautan ? `<a class="btn btn-acc" data-ev="${p.jenis === "aplikasi" ? "buka_aplikasi" : "tonton"}" href="${esc(p.tautan)}" target="_blank" rel="noopener">${esc(p.tombol || "▶ Tonton")}</a>` : "") +
      (p.terbuka ? "" : akses ? `<a class="btn btn-dark" data-ev="minta_akses" href="${esc(akses.href)}" ${tab(akses)}>${bi ? "Minta Kode Akses" : "Minta Akses Lengkap"}</a>`
             : `<button class="btn btn-dark" data-ev="minta_akses" data-toast="Kontak permintaan akses segera tersedia.">${bi ? "Minta Kode Akses" : "Minta Akses Lengkap"}</button>`) +
      `<button class="btn" style="background:var(--bg2)" data-ev="bagikan" data-share>Bagikan</button>`;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", "#" + p.id);
    lacak("view_item", { item_id: p.id, item_name: p.judul, item_category: p.jenis });
  }
  function tutup() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = ""; aktif = null;
    history.replaceState(null, "", location.pathname + location.search);
  }

  /* ---------- pemutar video (YouTube) ---------- */
  const vp = document.createElement("div");
  vp.className = "vp"; vp.id = "vp"; vp.setAttribute("aria-hidden", "true");
  vp.innerHTML = `<div class="vp-shade" data-vclose></div>
    <div class="vp-box" role="dialog" aria-modal="true" aria-labelledby="vpJudul">
      <button class="vp-x" data-vclose aria-label="Tutup video">✕</button>
      <div class="vp-main">
        <div class="vp-frame" id="vpFrame"></div>
        <div class="vp-info"><small id="vpSeri"></small><h3 id="vpJudul"></h3><p id="vpDesc"></p>
          <div class="vp-bab" id="vpBab"></div><div class="vp-acts" id="vpActs"></div></div>
      </div>
      <aside class="vp-side"><h5 id="vpKursus"></h5><div class="vp-list" id="vpList"></div></aside>
    </div>`;
  document.body.appendChild(vp);
  let vAktif = null, vKursus = null;
  const detik = t => t.split(":").reduce((a, x) => a * 60 + +x, 0);
  const urlYT = (p, kr) => `https://www.youtube.com/watch?v=${p.yt}${kr && kr.playlist ? "&list=" + kr.playlist : ""}`;
  function putar(id, mulaiDari) {
    let p = K.find(x => x.id === id); if (!p) return;
    const kr = p.jenis === "kursus" ? p : K.find(x => x.id === p.kursus);
    if (p.jenis === "kursus") p = K.find(x => x.id === p.episode[0]);
    if (!p || !p.yt) return toast("Video segera tersedia.");
    const ganti = vAktif !== p;
    vAktif = p; vKursus = kr || null;
    const src = `https://www.youtube-nocookie.com/embed/${p.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1${mulaiDari ? "&start=" + mulaiDari : ""}`;
    $("#vpFrame").innerHTML = `<iframe src="${src}" title="${esc(p.judul)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    $("#vpSeri").textContent = p.seri; $("#vpJudul").textContent = p.judul; $("#vpDesc").textContent = p.ringkas;
    $("#vpBab").innerHTML = (p.bab || []).map(([t, n]) => `<button data-t="${detik(t)}"><b>${t}</b>${esc(n)}</button>`).join("");
    const eps = kr ? kr.episode.map(x => K.find(y => y.id === x)).filter(Boolean) : [];
    const idx = eps.indexOf(p), lanjut = eps[idx + 1];
    $("#vpActs").innerHTML =
      (lanjut ? `<button class="btn btn-acc" data-vke="${lanjut.id}">Episode berikutnya →</button>` : "") +
      `<a class="btn btn-line" href="${urlYT(p, kr)}" target="_blank" rel="noopener" data-ev="buka_youtube">Tonton di YouTube ↗</a>` +
      `<button class="btn btn-line" data-vshare>Bagikan</button>`;
    vp.querySelector(".vp-box").classList.toggle("solo", !eps.length);
    $("#vpKursus").textContent = kr ? `${kr.judul} · ${eps.length} episode` : "";
    $("#vpList").innerHTML = eps.map(e => `<button data-vke="${e.id}" class="${e === p ? "on" : ""}">
        <div class="vt"><div class="im" style="background-image:url(${e.sampul})"></div></div>
        <div><small>${esc(e.seri.split(" · ").pop())}</small><b>${esc(e.judul)}</b><i>${e.durasi}</i></div></button>`).join("");
    const list = $("#vpList"), on = $("#vpList .on");
    if (on && list.scrollHeight > list.clientHeight + 4) list.scrollTop = on.offsetTop - list.offsetTop - 8;   // gulir daftar saja (desktop)
    vp.querySelector(".vp-box").scrollTop = 0;                                                               // video selalu terlihat di atas
    vp.classList.add("open"); vp.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", "#" + p.id);
    if (ganti) lacak("tonton", { item_id: p.id, item_name: p.judul, item_category: "video" });
  }
  function tutupVideo() {
    if (!vAktif) return;
    vp.classList.remove("open"); vp.setAttribute("aria-hidden", "true");
    $("#vpFrame").innerHTML = "";               // hentikan suara
    document.body.style.overflow = ""; vAktif = null;
    history.replaceState(null, "", location.pathname + location.search);
  }
  vp.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("[data-vclose]")) return tutupVideo();
    const k = t.closest("[data-vke]"); if (k) return putar(k.dataset.vke);
    const b = t.closest("[data-t]"); if (b && vAktif) { lacak("loncat_bab", { item_id: vAktif.id, detik: +b.dataset.t }); return putar(vAktif.id, +b.dataset.t || 1); }
    if (t.closest("[data-vshare]") && vAktif) {
      const url = location.origin + location.pathname + "#" + vAktif.id;
      lacak("bagikan", { item_id: vAktif.id });
      if (navigator.share) navigator.share({ title: vAktif.judul, url }).catch(() => {});
      else navigator.clipboard.writeText(url).then(() => toast("Tautan disalin"));
    }
  });

  /* ---------- pembaca ---------- */
  function mintaAkses(p) {
    const a = linkAkses(p.judul);
    lacak("minta_akses", { item_id: p.id, dari: "pembaca" });
    if (a && a.via === "email") { location.href = a.href; toast("Kirim ke " + S.email); }
    else if (a) window.open(a.href, "_blank", "noopener"); else toast("Kontak permintaan kode segera tersedia.");
  }
  function baca(p, hal) { if (window.Pembaca) Pembaca.mulai(p, hal, mintaAkses); }

  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2600); }

  /* ---------- klik global ---------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const b = t.closest("[data-buka]"); if (b) { e.preventDefault(); return buka(b.dataset.buka); }
    if (t.closest("[data-close]")) return tutup();
    const bc = t.closest("[data-baca]"); if (bc && aktif) return baca(aktif, +bc.dataset.baca);
    const go = t.closest("[data-go]");
    if (go) { setFilter(go.dataset.go); if (go.tagName !== "A") $("#katalog").scrollIntoView(); lacak("pilih_kategori", { jenis: go.dataset.go }); }
    const ev = t.closest("[data-ev]");
    if (ev) lacak(ev.dataset.ev, { item_id: aktif ? aktif.id : "umum" });
    const sl = t.closest("[data-salin]");
    if (sl) navigator.clipboard.writeText(sl.dataset.salin).then(() => toast("Alamat email disalin"), () => toast(sl.dataset.salin));
    if (t.closest("[data-toast]")) toast(t.closest("[data-toast]").dataset.toast);
    if (t.closest("[data-share]") && aktif) {
      const url = location.origin + location.pathname + "#" + aktif.id;
      if (navigator.share) navigator.share({ title: aktif.judul, url }).catch(() => {});
      else navigator.clipboard.writeText(url).then(() => toast("Tautan disalin"));
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches("[data-buka]")) buka(e.target.dataset.buka);
    if (e.key === "Escape" && vAktif) tutupVideo();
    else if (e.key === "Escape" && aktif) tutup();
  });
  // buka langsung dari tautan bagikan (…/#komik-2)
  const h = location.hash.slice(1); if (h && K.some(p => p.id === h)) setTimeout(() => buka(h), 400);

  /* ---------- perlindungan aset (penghalang dasar) ---------- */
  document.addEventListener("contextmenu", e => { if (e.target.closest(".im,.thumb,.reader,.sheet .left,.pvrow")) { e.preventDefault(); toast("Konten dilindungi hak cipta"); } });
  document.addEventListener("dragstart", e => e.preventDefault());
  document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && (k === "s" || k === "p" || k === "u")) { e.preventDefault(); toast("Konten dilindungi hak cipta"); }
  });
})();
